<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SearchSynonym;

use Shopsys\FrameworkBundle\Component\EntityExtension\EntityNameResolver;

class SearchSynonymGroupFactory
{
    public function __construct(
        protected readonly EntityNameResolver $entityNameResolver,
    ) {
    }

    public function create(SearchSynonymGroupData $searchSynonymGroupData): SearchSynonymGroup
    {
        $entityClassName = $this->entityNameResolver->resolve(SearchSynonymGroup::class);

        return new $entityClassName($searchSynonymGroupData);
    }
}
