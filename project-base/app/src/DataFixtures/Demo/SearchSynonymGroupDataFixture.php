<?php

declare(strict_types=1);

namespace App\DataFixtures\Demo;

use Doctrine\Persistence\ObjectManager;
use Override;
use Shopsys\FrameworkBundle\Component\DataFixture\AbstractReferenceFixture;
use Shopsys\FrameworkBundle\Component\Translation\Translator;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymEnabledChecker;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupDataFactory;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupFacade;

class SearchSynonymGroupDataFixture extends AbstractReferenceFixture
{
    public function __construct(
        private readonly SearchSynonymGroupFacade $searchSynonymGroupFacade,
        private readonly SearchSynonymGroupDataFactory $searchSynonymGroupDataFactory,
        private readonly SearchSynonymEnabledChecker $searchSynonymEnabledChecker,
    ) {
    }

    #[Override]
    public function load(ObjectManager $manager): void
    {
        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domainConfig) {
            if (!$this->searchSynonymEnabledChecker->isEnabledForDomain($domainConfig->getId())) {
                continue;
            }

            foreach ($this->getPhraseGroups($domainConfig->getLocale()) as $phrases) {
                $searchSynonymGroupData = $this->searchSynonymGroupDataFactory->create();
                $searchSynonymGroupData->domainId = $domainConfig->getId();
                $searchSynonymGroupData->phrases = $phrases;
                $this->searchSynonymGroupFacade->create($searchSynonymGroupData);
            }
        }
    }

    /**
     * @return string[][]
     */
    private function getPhraseGroups(string $locale): array
    {
        return [
            // common misspellings of brand and product names are the same in every language
            ['philips', 'phillips'],
            ['kitty', 'kity'],
            [
                t('television', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                t('tv set', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                'tv',
            ],
            [
                t('mobile phone', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                t('smart phone', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                'smartphone',
            ],
            [
                t('camera', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                t('digital camera', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            ],
        ];
    }
}
