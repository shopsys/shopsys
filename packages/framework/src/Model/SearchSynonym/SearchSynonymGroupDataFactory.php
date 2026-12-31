<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SearchSynonym;

class SearchSynonymGroupDataFactory
{
    protected function createInstance(): SearchSynonymGroupData
    {
        return new SearchSynonymGroupData();
    }

    public function create(): SearchSynonymGroupData
    {
        return $this->createInstance();
    }

    public function createFromSearchSynonymGroup(SearchSynonymGroup $searchSynonymGroup): SearchSynonymGroupData
    {
        $searchSynonymGroupData = $this->createInstance();

        $searchSynonymGroupData->domainId = $searchSynonymGroup->getDomainId();
        $searchSynonymGroupData->phrases = $searchSynonymGroup->getPhraseValues();

        return $searchSynonymGroupData;
    }
}
