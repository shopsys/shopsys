<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SearchSynonym;

use Shopsys\FrameworkBundle\Component\EntityExtension\EntityNameResolver;

class SearchSynonymPhraseFactory
{
    public function __construct(
        protected readonly EntityNameResolver $entityNameResolver,
    ) {
    }

    public function create(SearchSynonymGroup $searchSynonymGroup, string $phrase): SearchSynonymPhrase
    {
        $entityClassName = $this->entityNameResolver->resolve(SearchSynonymPhrase::class);

        return new $entityClassName($searchSynonymGroup, $phrase);
    }
}
