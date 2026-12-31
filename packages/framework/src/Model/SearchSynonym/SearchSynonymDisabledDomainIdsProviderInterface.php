<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SearchSynonym;

use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;

#[AutoconfigureTag(self::TAG)]
interface SearchSynonymDisabledDomainIdsProviderInterface
{
    public const string TAG = 'shopsys.search_synonym.disabled_domain_ids_provider';

    /**
     * Domains whose search is not served by the native Elasticsearch search, so the synonyms would have no effect there
     *
     * @return int[]
     */
    public function getDisabledDomainIds(): array;
}
