<?php

declare(strict_types=1);

namespace Shopsys\FrontendApiBundle\Model\Resolver\Faq;

use GraphQL\Executor\Promise\Promise;
use Overblog\GraphQLBundle\Definition\Argument;
use Overblog\GraphQLBundle\Relay\Connection\Output\Connection;
use Overblog\GraphQLBundle\Relay\Connection\Paginator;
use Shopsys\FrameworkBundle\Model\Faq\FaqItemFacade;
use Shopsys\FrontendApiBundle\Model\Resolver\AbstractQuery;

class FaqItemsQuery extends AbstractQuery
{
    public function __construct(protected readonly FaqItemFacade $faqItemFacade)
    {
    }

    public function faqItemsQuery(Argument $argument): Connection|Promise
    {
        $this->pageSizeValidator->checkMaxPageSize($argument);
        $this->setDefaultFirstOffsetIfNecessary($argument);

        $paginator = new Paginator(fn (int $offset, int $limit) => $limit === 0
            ? []
            : $this->faqItemFacade->getVisibleOnCurrentDomain($offset, $limit));

        return $paginator->auto($argument, $this->faqItemFacade->getVisibleCountOnCurrentDomain());
    }
}
