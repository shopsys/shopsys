<?php

declare(strict_types=1);

namespace Tests\App\Functional\Model\Sitemap;

use App\DataFixtures\Demo\CategoryDataFixture;
use App\DataFixtures\Demo\ProductDataFixture;
use App\Model\Category\Category;
use App\Model\Product\Product;
use Presta\SitemapBundle\Event\SitemapPopulateEvent;
use Presta\SitemapBundle\Service\AbstractGenerator;
use Presta\SitemapBundle\Sitemap\Url\Url;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Router\DomainRouterFactory;
use Shopsys\FrameworkBundle\Component\Router\FriendlyUrl\FriendlyUrlFacade;
use Shopsys\FrameworkBundle\Model\Seo\SeoSettingFacade;
use Shopsys\FrameworkBundle\Model\Sitemap\SitemapFacade;
use Shopsys\FrameworkBundle\Model\Sitemap\SitemapItem;
use Shopsys\FrameworkBundle\Model\Sitemap\SitemapListener;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;
use Tests\App\Test\TransactionFunctionalTestCase;

class SitemapTest extends TransactionFunctionalTestCase
{
    /**
     * @inject
     */
    private SitemapFacade $sitemapFacade;

    /**
     * @inject
     */
    private FriendlyUrlFacade $friendlyUrlFacade;

    /**
     * @inject
     */
    private SitemapListener $sitemapListener;

    /**
     * @inject
     */
    private DomainRouterFactory $domainRouterFactory;

    public function testFaqIncludesAlternateDomainsEvenWithoutPublishedQuestions(): void
    {
        $first = Domain::FIRST_DOMAIN_ID;
        $second = Domain::SECOND_DOMAIN_ID;
        $this->setting->set(SeoSettingFacade::SEO_ALTERNATIVE_DOMAINS, json_encode([[$first, $second]], JSON_THROW_ON_ERROR));
        $connection = $this->em->getConnection();
        $connection->executeStatement('UPDATE faq_items SET visible = false');

        $firstUrl = $this->getLocalizedPathOnFirstDomainByRouteName('front_faq');
        $secondUrl = $this->domainRouterFactory->getRouter($second)->generate('front_faq', [], UrlGeneratorInterface::ABSOLUTE_URL);
        $xml = $this->getFaqSitemapXml();
        self::assertStringContainsString($firstUrl, $xml);
        self::assertStringContainsString($secondUrl, $xml);
    }

    private function getFaqSitemapXml(): string
    {
        $xml = '';
        $generator = $this->createStub(AbstractGenerator::class);
        $generator->method('addUrl')->willReturnCallback(static function (Url $url, string $section) use (&$xml): void {
            if ($section === 'faq') {
                $xml .= $url->toXml();
            }
        });
        $router = $this->domainRouterFactory->getRouter(Domain::FIRST_DOMAIN_ID);
        $this->sitemapListener->populateSitemap(new SitemapPopulateEvent($generator, $router, (string)Domain::FIRST_DOMAIN_ID));

        return $xml;
    }

    public function testProductWithCanonicalUrlIsNotInSitemap(): void
    {
        $productWithCanonicalUrl = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . 58, Product::class);
        $productWithoutSeoRestrictions = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . 1, Product::class);

        $slugs = $this->getSlugs($this->sitemapFacade->getSitemapItemsForListableProducts($this->domain->getCurrentDomainConfig()));

        $this->assertContains($this->getMainSlug('front_product_detail', $productWithoutSeoRestrictions->getId()), $slugs);
        $this->assertNotContains($this->getMainSlug('front_product_detail', $productWithCanonicalUrl->getId()), $slugs);
    }

    public function testCategoryWithNoindexRobotsIsNotInSitemap(): void
    {
        $noindexCategory = $this->getReference(CategoryDataFixture::CATEGORY_PRINTER_SUPPLIES, Category::class);
        $indexedCategory = $this->getReference(CategoryDataFixture::CATEGORY_ELECTRONICS, Category::class);

        $slugs = $this->getSlugs($this->sitemapFacade->getSitemapItemsForVisibleCategories($this->domain->getCurrentDomainConfig()));

        $this->assertContains($this->getMainSlug('front_product_list', $indexedCategory->getId()), $slugs);
        $this->assertNotContains($this->getMainSlug('front_product_list', $noindexCategory->getId()), $slugs);
    }

    private function getMainSlug(string $routeName, int $entityId): string
    {
        return $this->friendlyUrlFacade->getMainFriendlyUrlSlug($this->domain->getId(), $routeName, $entityId);
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\Sitemap\SitemapItem[] $sitemapItems
     * @return string[]
     */
    private function getSlugs(array $sitemapItems): array
    {
        return array_map(static fn (SitemapItem $sitemapItem): string => $sitemapItem->slug, $sitemapItems);
    }
}
