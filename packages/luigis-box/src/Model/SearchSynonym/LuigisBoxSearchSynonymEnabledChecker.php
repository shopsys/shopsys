<?php

declare(strict_types=1);

namespace Shopsys\LuigisBoxBundle\Model\SearchSynonym;

use Override;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymEnabledChecker;

class LuigisBoxSearchSynonymEnabledChecker extends SearchSynonymEnabledChecker
{
    public function __construct(
        Domain $domain,
        protected readonly string $luigisBoxEnabledDomainIds,
    ) {
        parent::__construct($domain);
    }

    /**
     * Luigi's Box has its own synonyms management, synonyms of the native search are not used on its domains
     *
     * {@inheritdoc}
     */
    #[Override]
    protected function getDisabledDomainIds(): array
    {
        return $this->luigisBoxEnabledDomainIds
            |> (static fn (string $value) => explode(',', $value))
            |> (static fn (array $values) => array_filter($values, static fn (string $value) => trim($value) !== ''))
            |> (static fn (array $values) => array_map(static fn (string $value) => (int)$value, $values))
            |> array_values(...);
    }
}
