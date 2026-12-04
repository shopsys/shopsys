<?php

declare(strict_types=1);

namespace App\DataFixtures\Demo;

use Doctrine\Persistence\ObjectManager;
use Override;
use Shopsys\FrameworkBundle\Component\DataFixture\AbstractReferenceFixture;
use Shopsys\FrameworkBundle\Component\Domain\Config\DomainConfig;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Router\FriendlyUrl\FriendlyUrlFacade;
use Shopsys\FrameworkBundle\Component\Translation\Translator;
use Shopsys\FrameworkBundle\Model\Seo\Page\SeoPage;
use Shopsys\FrameworkBundle\Model\Seo\Page\SeoPageData;
use Shopsys\FrameworkBundle\Model\Seo\Page\SeoPageDataFactory;
use Shopsys\FrameworkBundle\Model\Seo\Page\SeoPageFacade;
use Shopsys\FrameworkBundle\Model\Seo\Page\SeoPageRepository;
use Shopsys\FrameworkBundle\Model\Seo\Page\SeoPageSlugTransformer;
use Shopsys\FrameworkBundle\Model\Seo\SeoMetaRobotsEnum;

class SeoPageDataFixture extends AbstractReferenceFixture
{
    public const string FIRST_DEMO_SEO_PAGE = 'first_demo_seo_page';

    /**
     * @var array<string, string>
     */
    private static array $demoSeoPages = [
        self::FIRST_DEMO_SEO_PAGE => 'First Demo Seo Page',
    ];

    public function __construct(
        private readonly Domain $domain,
        private readonly SeoPageRepository $seoPageRepository,
        private readonly SeoPageFacade $seoPageFacade,
        private readonly SeoPageDataFactory $seoPageDataFactory,
        private readonly SeoPageSlugTransformer $seoPageSlugTransformer,
        private readonly FriendlyUrlFacade $friendlyUrlFacade,
    ) {
    }

    #[Override]
    public function load(ObjectManager $manager): void
    {
        $this->editPredefinedSeoPages();
        $this->createDemoSeoPages();
    }

    private function createDemoSeoPages(): void
    {
        foreach (self::$demoSeoPages as $pageSlug => $pageName) {
            $seoPageData = $this->seoPageDataFactory->create();
            $seoPageData->pageName = $pageName;

            foreach ($this->domain->getAll() as $domainConfig) {
                $domainId = $domainConfig->getId();

                $seoPageData->pageSlugsIndexedByDomainId[$domainId] = $pageSlug;

                $this->fillSeoPageData($seoPageData, $domainConfig);
            }

            $seoPage = $this->seoPageFacade->create($seoPageData);

            $this->addReference($pageSlug, $seoPage);
        }
    }

    /**
     * Predefined seo pages are created in database migration.
     *
     * @see \Shopsys\FrameworkBundle\Migrations\Version20240108154625
     */
    private function editPredefinedSeoPages(): void
    {
        $seoPages = $this->seoPageRepository->getAll();

        foreach ($seoPages as $seoPage) {
            $seoPageData = $this->seoPageDataFactory->createFromSeoPage($seoPage);

            foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domainConfig) {
                $this->fillSeoPageData($seoPageData, $domainConfig);
            }

            $this->seoPageFacade->edit($seoPage->getId(), $seoPageData);
        }
    }

    private function fillSeoPageData(SeoPageData $seoPageData, DomainConfig $domainConfig): void
    {
        $domainId = $domainConfig->getId();
        $locale = $domainConfig->getLocale();
        $pageName = $seoPageData->pageName;
        $pageSlug = $seoPageData->pageSlugsIndexedByDomainId[$domainId];
        $isDemoSeoPage = in_array($pageName, self::$demoSeoPages, true);

        $seoPageSlug = $this->seoPageSlugTransformer->transformFriendlyUrlToSeoPageSlug($pageSlug);

        if ($seoPageSlug === SeoPage::SEO_PAGE_HOMEPAGE_SLUG || $isDemoSeoPage) {
            $canonicalUrl = $domainConfig->getUrl();
        } else {
            $canonicalUrl = $this->friendlyUrlFacade->getAbsoluteUrlByMainFriendlyUrlSlug($domainId, $seoPageSlug);
        }
        $canonicalUrl = $this->forceHttps($canonicalUrl);

        $translatedPageName = $this->translatePageName($pageName, $locale);
        $pageNameParameters = ['%pageName%' => $translatedPageName];

        $seoPageData->seo[$domainId]->title = $translatedPageName;
        $seoPageData->seo[$domainId]->metaDescription = t('%pageName% (meta description)', $pageNameParameters, Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        $seoPageData->seo[$domainId]->canonicalUrl = $canonicalUrl;

        // predefined pages keep the robots seeded by migrations
        if ($isDemoSeoPage) {
            $seoPageData->seo[$domainId]->metaRobots = SeoMetaRobotsEnum::NOINDEX_NOFOLLOW;
        }
        $seoPageData->seoOgTitlesIndexedByDomainId[$domainId] = t('%pageName% (og title)', $pageNameParameters, Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        $seoPageData->seoOgDescriptionsIndexedByDomainId[$domainId] = t('%pageName% (og description)', $pageNameParameters, Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
    }

    /**
     * Canonical URL has to be https even when the domain runs on http
     */
    private function forceHttps(string $url): string
    {
        return preg_replace('~^http://~', 'https://', $url);
    }

    /**
     * Page names of the predefined SEO pages come from database migrations, a page added by a project keeps its name
     *
     * @see \Shopsys\FrameworkBundle\Migrations\Version20240108154625
     * @see \Shopsys\FrameworkBundle\Migrations\Version20260909110000
     */
    private function translatePageName(string $pageName, string $locale): string
    {
        return match ($pageName) {
            'First Demo Seo Page' => t('First demo SEO page', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Homepage' => t('Homepage', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Nákupní košík' => t('Cart', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Napište nám' => t('Contact us', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Zapomenuté heslo' => t('Forgotten password', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Registrace' => t('Registration', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Prodejny' => t('Stores', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Značky' => t('Brands', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Přihlášení' => t('Login', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Souhlas se soubory cookies' => t('Cookie consent', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Katalog' => t('Catalog', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Vyhledávání' => t('Search', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Nové heslo' => t('New password', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Oblíbené produkty' => t('Wishlist', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Porovnání produktů' => t('Product comparison', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Export osobních údajů' => t('Personal data export', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Přehled osobních údajů' => t('Personal data overview', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Objednávka - doprava a platba' => t('Order - transport and payment', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Objednávka - kontaktní údaje' => t('Order - contact information', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Potvrzení objednávky' => t('Order confirmation', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Zákazník - objednávky' => t('Customer - orders', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Zákazník - detail objednávky' => t('Customer - order detail', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Zákazník - reklamace' => t('Customer - complaints', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Zákazník - detail reklamace' => t('Customer - complaint detail', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Zákazník - nová reklamace' => t('Customer - new complaint', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Zákazník - úprava údajů' => t('Customer - edit profile', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Zákazník - změna hesla' => t('Customer - change password', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            'Zákazník - uživatelé' => t('Customer - users', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            default => $pageName,
        };
    }
}
