<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Veverka;

use Psr\Log\LoggerInterface;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Contracts\HttpClient\Exception\TransportExceptionInterface;
use Symfony\Contracts\HttpClient\HttpClientInterface;

/**
 * Sends data to the API of Veverka, the Shopsys analytics application.
 * Callers send data only when Veverka is enabled, see VeverkaConfig::isEnabled().
 */
class VeverkaClient
{
    protected const int MAX_EVENTS_PER_REQUEST = 100;
    protected const float MAX_REQUEST_DURATION_SECONDS = 0.5;

    public function __construct(
        protected readonly HttpClientInterface $httpClient,
        protected readonly LoggerInterface $logger,
        protected readonly VeverkaConfig $veverkaConfig,
    ) {
    }

    /**
     * @param \Shopsys\FrameworkBundle\Component\Veverka\SearchEvent[] $searchEvents
     */
    public function sendSearchEvents(array $searchEvents): void
    {
        $payloadEvents = array_map(static fn (SearchEvent $searchEvent) => $searchEvent->toArray(), $searchEvents);

        $responses = [];

        // all requests are started before any response is read, so they run concurrently within the maximal duration
        foreach (array_chunk($payloadEvents, static::MAX_EVENTS_PER_REQUEST) as $payloadEventsChunk) {
            $responses[] = $this->httpClient->request('POST', rtrim($this->veverkaConfig->getUrl(), '/') . '/api/v1/search-events', [
                'auth_bearer' => $this->veverkaConfig->getApiToken(),
                'json' => ['events' => $payloadEventsChunk],
                'max_duration' => static::MAX_REQUEST_DURATION_SECONDS,
            ]);
        }

        foreach ($responses as $response) {
            try {
                $statusCode = $response->getStatusCode();

                if ($statusCode !== Response::HTTP_ACCEPTED) {
                    $this->logger->error('Veverka did not accept the search events.', ['statusCode' => $statusCode]);
                }
            } catch (TransportExceptionInterface $exception) {
                $this->logger->error('Sending search events to Veverka failed.', ['exception' => $exception]);
            }
        }
    }
}
