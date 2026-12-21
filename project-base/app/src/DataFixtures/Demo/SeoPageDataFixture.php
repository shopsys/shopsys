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
use Shopsys\FrameworkBundle\Model\Seo\Page\SeoPageNameEnum;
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
     * A page added by a project keeps its name
     */
    private function translatePageName(string $pageName, string $locale): string
    {
        $translatedPageNames = [
            'First Demo Seo Page' => t('First demo SEO page', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::HOMEPAGE => t('Homepage', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::CART => t('Cart', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::CONTACT_FORM => t('Contact us', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::RESET_PASSWORD => t('Forgotten password', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::REGISTRATION => t('Registration', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::STORES => t('Stores', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::FAQ => t('Frequently Asked Questions FAQ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::BRANDS => t('Brands', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::LOGIN => t('Login', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::USER_CONSENT => t('Cookie consent', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::CATALOG => t('Catalog', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::SEARCH => t('Search', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::NEW_PASSWORD => t('New password', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::WISHLIST => t('Wishlist', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::PRODUCT_COMPARISON => t('Product comparison', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::PERSONAL_DATA_EXPORT => t('Personal data export', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::PERSONAL_DATA_OVERVIEW => t('Personal data overview', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::ORDER_TRANSPORT_AND_PAYMENT => t('Order - transport and payment', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::ORDER_CONTACT_INFORMATION => t('Order - contact information', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::ORDER_CONFIRMATION => t('Order confirmation', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::CUSTOMER_ORDERS => t('Customer - orders', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::CUSTOMER_ORDER_DETAIL => t('Customer - order detail', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::CUSTOMER_COMPLAINTS => t('Customer - complaints', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::CUSTOMER_COMPLAINT_DETAIL => t('Customer - complaint detail', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::CUSTOMER_NEW_COMPLAINT => t('Customer - new complaint', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::CUSTOMER_EDIT_PROFILE => t('Customer - edit profile', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::CUSTOMER_CHANGE_PASSWORD => t('Customer - change password', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            SeoPageNameEnum::CUSTOMER_USERS => t('Customer - users', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
        ];

        return $translatedPageNames[$pageName] ?? $pageName;
    }
}
