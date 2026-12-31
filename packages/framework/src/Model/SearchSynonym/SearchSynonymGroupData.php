<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SearchSynonym;

class SearchSynonymGroupData
{
    /**
     * @var int|null
     */
    public $domainId;

    /**
     * @var string[]
     */
    public $phrases = [];
}
