<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Veverka;

use Monolog\Attribute\WithMonologChannel;
use Psr\Log\LoggerInterface;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Contracts\HttpClient\HttpClientInterface;
use Throwable;

/**
 * Sends data to the API of Veverka, the Shopsys analytics application.
 * Callers send data only when writing is enabled, see VeverkaConfig::isWritingEnabled().
 * Failures are logged to the "veverka" channel, so they can be deduplicated before they are sent to Sentry.
 */
#[WithMonologChannel('veverka')]
class VeverkaClient
{
    protected const float MAX_REQUEST_DURATION_SECONDS = 0.5;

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
            $response = $this->httpClient->request('POST', rtrim($this->veverkaConfig->getUrl(), '/') . '/api/v1/search-events', [
                'auth_bearer' => $this->veverkaConfig->getApiWriteToken(),
                'json' => [
                    'events' => array_map(static fn (SearchEvent $searchEvent) => $searchEvent->toArray(), $searchEvents),
                ],
                'max_duration' => static::MAX_REQUEST_DURATION_SECONDS,
            ]);

            $statusCode = $response->getStatusCode();

            if ($statusCode !== Response::HTTP_ACCEPTED) {
                $this->logger->error('Veverka did not accept the search events.', ['statusCode' => $statusCode]);
            }
        } catch (Throwable $exception) {
            $this->logger->error('Sending search events to Veverka failed.', ['exception' => $exception]);
        }
    }
}
