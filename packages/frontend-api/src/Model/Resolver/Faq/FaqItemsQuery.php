<?php

declare(strict_types=1);

namespace Shopsys\FrontendApiBundle\Model\Resolver\Faq;

use Shopsys\FrameworkBundle\Model\Faq\FaqItemFacade;
use Shopsys\FrontendApiBundle\Model\Resolver\AbstractQuery;

class FaqItemsQuery extends AbstractQuery
{
    public function __construct(protected readonly FaqItemFacade $faqItemFacade)
    {
    }

    public function hasVisibleFaqItemsQuery(): bool
    {
        return $this->faqItemFacade->hasVisibleItemsOnCurrentDomain();
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Faq\FaqItem[]
     */
    public function faqItemsQuery(): array
    {
        return $this->faqItemFacade->getAllVisibleOnCurrentDomain();
    }
}
