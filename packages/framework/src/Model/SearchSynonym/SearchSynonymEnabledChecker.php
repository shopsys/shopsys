<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SearchSynonym;

use Shopsys\FrameworkBundle\Component\Domain\Config\DomainConfig;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Symfony\Component\DependencyInjection\Attribute\AutowireIterator;

class SearchSynonymEnabledChecker
{
    /**
     * @param iterable<\Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymDisabledDomainIdsProviderInterface> $disabledDomainIdsProviders
     */
    public function __construct(
        protected readonly Domain $domain,
        #[AutowireIterator(SearchSynonymDisabledDomainIdsProviderInterface::TAG)]
        protected readonly iterable $disabledDomainIdsProviders,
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
     * @return int[]
     */
    protected function getDisabledDomainIds(): array
    {
        return array_merge(...array_map(
            static fn (SearchSynonymDisabledDomainIdsProviderInterface $provider) => $provider->getDisabledDomainIds(),
            [...$this->disabledDomainIdsProviders],
        ));
    }
}
