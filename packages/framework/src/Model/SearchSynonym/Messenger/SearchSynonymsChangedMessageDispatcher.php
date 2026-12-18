<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SearchSynonym\Messenger;

use Shopsys\FrameworkBundle\Component\Messenger\AbstractMessageDispatcher;

class SearchSynonymsChangedMessageDispatcher extends AbstractMessageDispatcher
{
    public function dispatchSearchSynonymsChangedMessage(int $domainId): void
    {
        $this->messageBus->dispatch(new SearchSynonymsChangedMessage($domainId));
    }
}
