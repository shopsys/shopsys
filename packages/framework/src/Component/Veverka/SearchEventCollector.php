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
     * Veverka accepts at most 100 events in one API call; the limit also stops one request from producing more events (e.g. via aliased GraphQL fields)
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
