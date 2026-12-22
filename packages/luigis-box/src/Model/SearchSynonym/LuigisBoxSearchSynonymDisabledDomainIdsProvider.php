<?php

declare(strict_types=1);

namespace Shopsys\LuigisBoxBundle\Model\SearchSynonym;

use Override;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymDisabledDomainIdsProviderInterface;

class LuigisBoxSearchSynonymDisabledDomainIdsProvider implements SearchSynonymDisabledDomainIdsProviderInterface
{
    public function __construct(
        protected readonly string $luigisBoxEnabledDomainIds,
    ) {
    }

    /**
     * Luigi's Box has its own synonyms management, synonyms of the native search are not used on its domains
     *
     * {@inheritdoc}
     */
    #[Override]
    public function getDisabledDomainIds(): array
    {
        return $this->luigisBoxEnabledDomainIds
            |> (static fn (string $value) => explode(',', $value))
            |> (static fn (array $values) => array_filter($values, static fn (string $value) => trim($value) !== ''))
            |> (static fn (array $values) => array_map(static fn (string $value) => (int)$value, $values))
            |> array_values(...);
    }
}
