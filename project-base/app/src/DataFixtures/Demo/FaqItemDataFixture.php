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
    public const string FAQ_PREFIX = 'faq_';

    public function __construct(
        private readonly FaqItemFacade $faqItemFacade,
        private readonly FaqItemDataFactory $faqItemDataFactory,
    ) {
    }

    #[Override]
    public function load(ObjectManager $manager): void
    {
        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domainConfig) {
            foreach ($this->getQuestionsAndAnswers($domainConfig->getLocale()) as $index => [$question, $answer, $visible]) {
                $faqItemData = $this->faqItemDataFactory->create();
                $faqItemData->domainId = $domainConfig->getId();
                $faqItemData->question = $question;
                $faqItemData->answer = $answer;
                $faqItemData->visible = $visible;
                $item = $this->faqItemFacade->create($faqItemData);
                $this->addReferenceForDomain(self::FAQ_PREFIX . $index, $item, $domainConfig->getId());
            }
        }
    }

    /**
     * @return list<array{string, string, bool}>
     */
    private function getQuestionsAndAnswers(string $locale): array
    {
        return [
            [
                t('Where can I find my order number?', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                t('<p>You can find your order number in your confirmation email and, after signing in, in your order history.</p>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                true,
            ],
            [
                t('How can I track my parcel?', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                t('<p>Once we hand your order over to the carrier, we will email you a tracking link.</p><ol><li>Open your shipping confirmation email.</li><li>Follow the tracking link. The carrier’s website shows the latest update and the estimated delivery date.</li></ol><p>If tracking information is not available yet, the carrier may still be receiving the parcel. If you have a question, write to us and include your <strong>order number</strong>.</p>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                true,
            ],
            [
                t('Can I change my delivery address after placing an order?', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                t('<p>Send us your order number and the new address as soon as possible. We will check whether we can still change it.</p>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                true,
            ],
            [
                t('How do I return an item?', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                t('<p>You can find return instructions in your order details. If you checked out as a guest, contact our customer service team.</p>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                true,
            ],
            [
                t('Where can I find my invoice?', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                t('<p>You can find your invoice in the email for your order.</p>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                false,
            ],
            [
                t('What should I do if my parcel arrives damaged?', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                t('<p>Take photos of the parcel and its packaging and send them to us with your order number. We will agree on the next steps with you.</p>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                true,
            ],
            [
                t('How can I contact customer care?', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                t('If the answer is not listed, contact customer care with your order number so the team can help without unnecessary delay.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                true,
            ],
        ];
    }
}
