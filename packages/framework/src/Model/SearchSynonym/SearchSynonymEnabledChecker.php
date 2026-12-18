<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SearchSynonym;

use Shopsys\FrameworkBundle\Component\Domain\Config\DomainConfig;
use Shopsys\FrameworkBundle\Component\Domain\Domain;

class SearchSynonymEnabledChecker
{
    public function __construct(
        protected readonly Domain $domain,
    ) {
    }

    public function isEnabledForDomain(int $domainId): bool
    {
        return in_array($domainId, $this->getEnabledDomainIds(), true);
    }

    /**
     * Domain IDs are taken from the domain configuration, so the check does not need the database
     * (it runs also while the administration routes are built)
     *
     * @return int[]
     */
    public function getEnabledDomainIds(): array
    {
        $domainIds = array_map(
            static fn (DomainConfig $domainConfig) => $domainConfig->getId(),
            $this->domain->getAllIncludingDomainConfigsWithoutDataCreated(),
        );

        return array_values(array_diff($domainIds, $this->getDisabledDomainIds()));
    }

    public function isEnabledOnAnyDomain(): bool
    {
        return $this->getEnabledDomainIds() !== [];
    }

    /**
     * Domains whose search is not served by the native Elasticsearch search, so the synonyms would have no effect there
     *
     * @return int[]
     */
    protected function getDisabledDomainIds(): array
    {
        return [];
    }
}
