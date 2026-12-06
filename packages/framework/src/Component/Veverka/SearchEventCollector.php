<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Veverka;

use Override;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpKernel\KernelEvents;

/**
 * Collects search events during the request and sends them to Veverka after the response is sent to the user.
 */
class SearchEventCollector implements EventSubscriberInterface
{
    /**
     * Limits the events one request can produce (e.g. via aliased GraphQL fields), so it is sent to Veverka in one API call
     */
    protected const int MAX_EVENTS_PER_REQUEST = 100;

    /**
     * @var \Shopsys\FrameworkBundle\Component\Veverka\SearchEvent[]
     */
    protected array $searchEvents = [];

    public function __construct(
        protected readonly VeverkaClient $veverkaClient,
    ) {
    }

    public function add(SearchEvent $searchEvent): void
    {
        if (count($this->searchEvents) >= static::MAX_EVENTS_PER_REQUEST) {
            return;
        }

        $this->searchEvents[] = $searchEvent;
    }

    public function onKernelTerminate(): void
    {
        if ($this->searchEvents === []) {
            return;
        }

        $searchEvents = $this->searchEvents;
        $this->searchEvents = [];

        $this->veverkaClient->sendSearchEvents($searchEvents);
    }

    /**
     * @return array<string, string>
     */
    #[Override]
    public static function getSubscribedEvents(): array
    {
        return [
            KernelEvents::TERMINATE => 'onKernelTerminate',
        ];
    }
}
