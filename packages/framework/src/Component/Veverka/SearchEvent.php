<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Veverka;

use DateTimeImmutable;

class SearchEvent
{
    public const string TYPE_SEARCH = 'search';
    public const string TYPE_AUTOCOMPLETE = 'autocomplete';

    public function __construct(
        protected readonly string $type,
        protected readonly string $query,
        protected readonly int $resultsCount,
        protected readonly DateTimeImmutable $occurredAt,
        protected readonly int $domainId,
        protected readonly string $domainUrl,
        protected readonly ?string $sessionId,
    ) {
    }

    /**
     * @return array<string, int|string|null>
     */
    public function toArray(): array
    {
        return [
            'type' => $this->type,
            'query' => $this->query,
            'results_count' => $this->resultsCount,
            'occurred_at' => $this->occurredAt->format('Y-m-d\TH:i:s.vP'),
            'domain_id' => $this->domainId,
            'domain_url' => $this->domainUrl,
            'session_id' => $this->sessionId,
        ];
    }
}
