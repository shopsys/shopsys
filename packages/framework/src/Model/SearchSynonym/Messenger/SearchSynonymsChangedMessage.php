<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SearchSynonym\Messenger;

class SearchSynonymsChangedMessage
{
    public function __construct(
        public readonly int $domainId,
    ) {
    }
}
