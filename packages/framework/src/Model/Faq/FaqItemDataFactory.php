<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Faq;

class FaqItemDataFactory
{
    public function create(): FaqItemData
    {
        return $this->createInstance();
    }

    protected function createInstance(): FaqItemData
    {
        return new FaqItemData();
    }

    public function createFromFaqItem(FaqItem $faqItem): FaqItemData
    {
        $faqItemData = $this->create();
        $this->fillFromFaqItem($faqItemData, $faqItem);

        return $faqItemData;
    }

    protected function fillFromFaqItem(FaqItemData $faqItemData, FaqItem $faqItem): void
    {
        $faqItemData->question = $faqItem->getQuestion();
        $faqItemData->answer = $faqItem->getAnswer();
        $faqItemData->visible = $faqItem->isVisible();
        $faqItemData->domainId = $faqItem->getDomainId();
    }
}
