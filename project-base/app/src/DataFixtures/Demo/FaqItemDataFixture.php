<?php

declare(strict_types=1);

namespace App\DataFixtures\Demo;

use Doctrine\Persistence\ObjectManager;
use Override;
use Shopsys\FrameworkBundle\Component\DataFixture\AbstractReferenceFixture;
use Shopsys\FrameworkBundle\Component\Translation\Translator;
use Shopsys\FrameworkBundle\Model\Faq\FaqItemDataFactory;
use Shopsys\FrameworkBundle\Model\Faq\FaqItemFacade;

class FaqItemDataFixture extends AbstractReferenceFixture
{
    public function __construct(
        private readonly FaqItemFacade $faqItemFacade,
        private readonly FaqItemDataFactory $faqItemDataFactory,
    ) {
    }

    #[Override]
    public function load(ObjectManager $manager): void
    {
        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domainConfig) {
            $faqItemData = $this->faqItemDataFactory->create();

            $faqItemData->domainId = $domainConfig->getId();
            $faqItemData->question = t('How can I contact customer care?', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domainConfig->getLocale());
            $faqItemData->answer = t('If the answer is not listed, contact customer care with your order number so the team can help without unnecessary delay.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domainConfig->getLocale());
            $this->faqItemFacade->create($faqItemData);
        }
    }
}
