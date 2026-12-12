<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Veverka;

use Monolog\Attribute\WithMonologChannel;
use Psr\Log\LoggerInterface;
use Shopsys\FrameworkBundle\Component\Veverka\Exception\VeverkaReadException;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Contracts\HttpClient\Exception\ExceptionInterface;
use Symfony\Contracts\HttpClient\HttpClientInterface;
use Throwable;

/**
 * Communicates with the API of Veverka, the Shopsys analytics application.
 * Callers send data only when writing is enabled, see VeverkaConfig::isWritingEnabled().
 * Read queries are only passed to Veverka, which validates and limits them itself.
 * Failures that need an action of a developer, including an overloaded or unavailable Veverka, are logged to the "veverka" channel, so they can be deduplicated before they are sent to Sentry.
 * An invalid read query is not logged there, it is a mistake of the caller (the MCP server logs it as a rejected tool call), not a failure of the integration.
 * Only the messages of exceptions are logged, their traces keep the arguments of the calls, including the request options with the token, and Sentry would send them.
 */
#[WithMonologChannel('veverka')]
class VeverkaClient
{
    protected const float MAX_WRITE_DURATION_SECONDS = 0.5;

    /**
     * Veverka stops a query after its timeout (10 seconds by default), so a query at the limit gets the error from Veverka and not a timeout of the client
     */
    protected const float MAX_READ_DURATION_SECONDS = 15.0;

    protected const string UNAVAILABLE_MESSAGE = 'Veverka is not available now, try it again later.';

    public function __construct(
        protected readonly HttpClientInterface $httpClient,
        protected readonly LoggerInterface $logger,
        protected readonly VeverkaConfig $veverkaConfig,
    ) {
    }

    /**
     * @param \Shopsys\FrameworkBundle\Component\Veverka\SearchEvent[] $searchEvents at most 100 events, Veverka does not accept more in one request
     */
    public function sendSearchEvents(array $searchEvents): void
    {
        // sending the events must never break the request it is sent from, e.g. a malformed URL throws already when the request is created
        try {
            $response = $this->httpClient->request('POST', $this->getApiUrl('/api/v1/search-events'), [
                'auth_bearer' => $this->veverkaConfig->getApiWriteToken(),
                'json' => [
                    'events' => array_map(static fn (SearchEvent $searchEvent) => $searchEvent->toArray(), $searchEvents),
                ],
                'max_duration' => static::MAX_WRITE_DURATION_SECONDS,
            ]);

            $statusCode = $response->getStatusCode();

            if ($statusCode !== Response::HTTP_ACCEPTED) {
                $this->logger->error('Veverka did not accept the search events.', ['statusCode' => $statusCode]);
            }
        } catch (Throwable $exception) {
            $this->logger->error('Sending search events to Veverka failed.', ['error' => $exception->getMessage()]);
        }
    }

    /**
     * @return array<string, mixed> the description of the tables, columns and limits of the analytics data of the stage
     */
    public function getSchema(): array
    {
        return $this->read('GET', '/api/v1/schema', []);
    }

    /**
     * @param string $sql one read-only PostgreSQL query
     * @return array{columns: string[], rows: array<int, array<int, mixed>>, row_count: int, truncated: bool, duration_ms: float}
     */
    public function query(string $sql): array
    {
        /** @var array{columns: string[], rows: array<int, array<int, mixed>>, row_count: int, truncated: bool, duration_ms: float} $result the contract of the read API of Veverka */
        $result = $this->read('POST', '/api/v1/query', ['json' => ['sql' => $sql]]);

        return $result;
    }

    /**
     * @param array<string, mixed> $options
     * @return array<string, mixed>
     */
    protected function read(string $method, string $path, array $options): array
    {
        if (!$this->veverkaConfig->isReadingEnabled()) {
            throw new VeverkaReadException('Reading from Veverka is not configured on this stage.');
        }

        try {
            $response = $this->httpClient->request($method, $this->getApiUrl($path), [
                ...$options,
                'auth_bearer' => $this->veverkaConfig->getApiReadToken(),
                'max_duration' => static::MAX_READ_DURATION_SECONDS,
            ]);

            $statusCode = $response->getStatusCode();
            $content = $response->toArray(false);
            $retryAfter = $response->getHeaders(false)['retry-after'][0] ?? null;
        } catch (ExceptionInterface $exception) {
            $this->logger->error('Reading from Veverka failed.', ['error' => $exception->getMessage()]);

            throw new VeverkaReadException(static::UNAVAILABLE_MESSAGE);
        }

        if ($statusCode === Response::HTTP_OK) {
            return $content;
        }

        if ($statusCode === Response::HTTP_BAD_REQUEST) {
            throw new VeverkaReadException($content['error'] ?? 'Veverka rejected the request.');
        }

        if ($statusCode === Response::HTTP_SERVICE_UNAVAILABLE) {
            // Veverka returns 503 both when it is overloaded and when its data database is unavailable, its message tells them apart
            $this->logger->error('Veverka is overloaded or unavailable.', [
                'statusCode' => $statusCode,
                'retryAfter' => $retryAfter,
                'error' => $content['error'] ?? null,
            ]);

            throw new VeverkaReadException(sprintf(
                'Veverka is overloaded or its data database is unavailable, try it again in %s.',
                is_numeric($retryAfter) ? $retryAfter . ' seconds' : 'a while',
            ));
        }

        if ($statusCode === Response::HTTP_UNAUTHORIZED) {
            $this->logger->error('Veverka rejected the read token.');

            throw new VeverkaReadException('The access to Veverka is not valid, the read token of the stage must be fixed in the configuration.');
        }

        $this->logger->error('Veverka returned an unexpected response.', [
            'statusCode' => $statusCode,
            'error' => $content['error'] ?? null,
        ]);

        throw new VeverkaReadException(static::UNAVAILABLE_MESSAGE);
    }

    protected function getApiUrl(string $path): string
    {
        return rtrim($this->veverkaConfig->getUrl(), '/') . $path;
    }
}
