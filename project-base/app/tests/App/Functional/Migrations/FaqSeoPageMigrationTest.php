<?php

declare(strict_types=1);

namespace Tests\App\Functional\Migrations;

use Doctrine\Migrations\DependencyFactory;
use Doctrine\Migrations\Metadata\MigrationPlan;
use Doctrine\Migrations\Metadata\MigrationPlanList;
use Doctrine\Migrations\MigratorConfiguration;
use Doctrine\Migrations\Version\Direction;
use Doctrine\Migrations\Version\Version;
use RuntimeException;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Router\DomainRouterFactory;
use Shopsys\FrameworkBundle\Migrations\Version20261211120000;
use Shopsys\FrameworkBundle\Model\Seo\Page\SeoPageNameEnum;
use Symfony\Component\Routing\Generator\UrlGenerator;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;
use Symfony\Component\Routing\Route;
use Symfony\Component\Routing\RouteCollection;
use Tests\App\Test\TransactionFunctionalTestCase;

final class FaqSeoPageMigrationTest extends TransactionFunctionalTestCase
{
    /**
     * @inject
     */
    private DomainRouterFactory $domainRouterFactory;

    /**
     * @inject doctrine.migrations.dependency_factory
     */
    private DependencyFactory $dependencyFactory;

    public function testUsesCustomFaqRouteForItsDomain(): void
    {
        $connection = $this->em->getConnection();
        $connection->executeStatement('DELETE FROM seo_pages WHERE page_name = ?', [SeoPageNameEnum::FAQ]);
        $router = $this->domainRouterFactory->getRouter(Domain::SECOND_DOMAIN_ID);
        $routes = new RouteCollection();
        $routes->add('front_faq', new Route('/help/common-questions'));
        $router->add(new UrlGenerator($routes, $router->getContext()), 100);

        $this->runMigration();

        self::assertSame('help/common-questions', $connection->fetchOne(
            'SELECT d.page_slug FROM seo_page_domains d JOIN seo_pages p ON d.seo_page_id = p.id WHERE p.page_name = ? AND d.domain_id = ?',
            [SeoPageNameEnum::FAQ, Domain::SECOND_DOMAIN_ID],
        ));
    }

    public function testAdoptsMatchingPageWithoutChangingItsIdOrMetadata(): void
    {
        $connection = $this->em->getConnection();
        $pageId = $connection->fetchOne(
            'UPDATE seo_pages SET page_name = ?, default_page = false WHERE page_name = ? RETURNING id',
            ['Customer support', SeoPageNameEnum::FAQ],
        );
        self::assertNotFalse($pageId);
        $connection->executeStatement('UPDATE seo_page_domains SET seo_title = ? WHERE seo_page_id = ?', ['Custom FAQ title', $pageId]);
        $domainRowsQuery = 'SELECT * FROM seo_page_domains WHERE seo_page_id = ? ORDER BY domain_id';
        $originalDomains = $connection->fetchAllAssociative($domainRowsQuery, [$pageId]);
        self::assertCount(count($this->domain->getAllIds()), $originalDomains);

        $this->runMigration();

        self::assertSame('Customer support', $connection->fetchOne(
            'SELECT page_name FROM seo_pages WHERE id = ? AND default_page = true',
            [$pageId],
        ));
        self::assertSame($originalDomains, $connection->fetchAllAssociative($domainRowsQuery, [$pageId]));
    }

    public function testAddsMissingDomainToAdoptedPage(): void
    {
        $connection = $this->em->getConnection();
        $pageId = $connection->fetchOne(
            'UPDATE seo_pages SET default_page = false WHERE page_name = ? RETURNING id',
            [SeoPageNameEnum::FAQ],
        );
        self::assertNotFalse($pageId);
        $domainId = Domain::SECOND_DOMAIN_ID;
        $missingSlug = $connection->fetchOne(
            'DELETE FROM seo_page_domains WHERE seo_page_id = ? AND domain_id = ? RETURNING page_slug',
            [$pageId, $domainId],
        );
        self::assertIsString($missingSlug);

        $this->runMigration();

        self::assertSame($missingSlug, $connection->fetchOne(
            'SELECT d.page_slug FROM seo_page_domains d JOIN seo_pages p ON d.seo_page_id = p.id
             WHERE p.id = ? AND p.default_page = true AND d.domain_id = ?',
            [$pageId, $domainId],
        ));
    }

    public function testPageWithSameNameAndDifferentSlugKeepsItsMetadata(): void
    {
        $connection = $this->em->getConnection();
        $connection->executeStatement('DELETE FROM seo_pages WHERE page_name = ?', [SeoPageNameEnum::FAQ]);
        $customPageId = $connection->fetchOne(
            'INSERT INTO seo_pages (page_name, default_page) VALUES (?, false) RETURNING id',
            [SeoPageNameEnum::FAQ],
        );

        foreach ($this->domain->getAllIds() as $domainId) {
            $connection->insert('seo_page_domains', [
                'seo_page_id' => $customPageId,
                'domain_id' => $domainId,
                'page_slug' => 'poradna',
                'seo_title' => 'Poradna',
            ]);
        }

        $this->runMigration();

        foreach ($this->domain->getAll() as $domain) {
            $domainId = $domain->getId();
            $faqSlug = $connection->fetchOne(
                'SELECT d.page_slug FROM seo_page_domains d JOIN seo_pages p ON p.id = d.seo_page_id
                 WHERE d.domain_id = ? AND p.page_name = ? AND p.default_page = true AND p.id != ?',
                [$domainId, SeoPageNameEnum::FAQ, $customPageId],
            );
            self::assertNotFalse($faqSlug);
            self::assertSame(
                $this->domainRouterFactory->getRouter($domainId)->generate('front_faq', [], UrlGeneratorInterface::ABSOLUTE_URL),
                rtrim($domain->getUrl(), '/') . '/' . $faqSlug,
            );
            self::assertSame('Poradna', $connection->fetchOne(
                'SELECT seo_title FROM seo_page_domains WHERE seo_page_id = ? AND domain_id = ? AND page_slug = ?',
                [$customPageId, $domainId, 'poradna'],
            ));
        }
    }

    public function testReportsExistingPageWithFaqSlugOnOnlySomeDomains(): void
    {
        $connection = $this->em->getConnection();
        $updated = $connection->executeStatement(
            'UPDATE seo_page_domains SET page_slug = ? WHERE domain_id = ?
             AND seo_page_id IN (SELECT id FROM seo_pages WHERE page_name = ?)',
            ['poradna', Domain::SECOND_DOMAIN_ID, SeoPageNameEnum::FAQ],
        );
        self::assertSame(1, $updated);

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('on domain ' . Domain::SECOND_DOMAIN_ID . '. SEO page');
        $this->runMigration();
    }

    public function testReportsFriendlyUrlAtFaqSlug(): void
    {
        $connection = $this->em->getConnection();
        $domainId = Domain::FIRST_DOMAIN_ID;
        $slug = $connection->fetchOne(
            'SELECT d.page_slug FROM seo_page_domains d JOIN seo_pages p ON p.id = d.seo_page_id WHERE d.domain_id = ? AND p.page_name = ?',
            [$domainId, SeoPageNameEnum::FAQ],
        );
        self::assertIsString($slug);
        $entityId = $connection->fetchOne('SELECT id FROM articles WHERE domain_id = ? ORDER BY id LIMIT 1', [$domainId]);
        self::assertNotFalse($entityId);
        $connection->executeStatement(
            'INSERT INTO friendly_urls (domain_id, slug, route_name, entity_id, main) VALUES (?, ?, ?, ?, false)',
            [$domainId, $slug, 'front_article_detail', $entityId],
        );

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage(sprintf('FAQ slug "%s" on domain %d is already used by friendly URL front_article_detail (entity %d)', $slug, $domainId, $entityId));
        $this->runMigration();
    }

    public function testReportsFaqSlugsOwnedByDifferentSeoPages(): void
    {
        $connection = $this->em->getConnection();
        $otherPageId = $connection->fetchOne(
            'INSERT INTO seo_pages (page_name, default_page) VALUES (?, false) RETURNING id',
            ['Other SEO page'],
        );
        $updated = $connection->executeStatement(
            'UPDATE seo_page_domains SET seo_page_id = ? WHERE domain_id = ?
             AND seo_page_id IN (SELECT id FROM seo_pages WHERE page_name = ?)',
            [$otherPageId, Domain::SECOND_DOMAIN_ID, SeoPageNameEnum::FAQ],
        );
        self::assertSame(1, $updated);

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('FAQ slugs belong to different SEO pages');
        $this->runMigration();
    }

    private function runMigration(): void
    {
        $connection = $this->em->getConnection();
        $connection->executeStatement('ALTER TABLE faq_items RENAME TO faq_items_after_migration');
        $migration = $this->dependencyFactory->getMigrationFactory()->createVersion(Version20261211120000::class);
        $connection->delete('migrations', ['version' => Version20261211120000::class]);
        $plan = new MigrationPlan(new Version(Version20261211120000::class), $migration, Direction::UP);
        $this->dependencyFactory->getMigrator()->migrate(new MigrationPlanList([$plan], Direction::UP), new MigratorConfiguration());
    }
}
