<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Override;
use Shopsys\FrameworkBundle\Migrations\DomainAwareInterface;
use Shopsys\FrameworkBundle\Migrations\MultidomainMigrationTrait;
use Shopsys\FrameworkBundle\Model\Seo\SeoMetaRobotsEnum;
use Shopsys\MigrationBundle\Component\Doctrine\Migrations\AbstractMigration;

/**
 * Seeds SEO pages of the static storefront pages of MCP, the slugs mirror project-base/storefront/config/routes.ts
 */
final class Version20261127131825 extends AbstractMigration implements DomainAwareInterface
{
    use MultidomainMigrationTrait;

    private const string FALLBACK_LOCALE = 'en';

    private const array SEO_PAGES = [
        'Zákazník - AI asistenti' => [
            'en' => 'customer/ai-agents',
            'cs' => 'zakaznik/ai-asistenti',
            'sk' => 'zakaznik/ai-asistenti',
        ],
        'Připojení AI asistenta' => [
            'en' => 'customer-mcp/authorize',
        ],
    ];

    #[Override]
    public function up(Schema $schema): void
    {
        foreach (self::SEO_PAGES as $pageName => $slugsByLocale) {
            $freePageSlugsByDomainId = $this->getFreePageSlugsByDomainId($slugsByLocale);

            if ($freePageSlugsByDomainId === []) {
                continue;
            }

            $this->sql('INSERT INTO seo_pages (page_name, default_page) VALUES (:pageName, true)', ['pageName' => $pageName]);
            $seoPageId = (int)$this->connection->lastInsertId();

            foreach ($freePageSlugsByDomainId as $domainId => $pageSlug) {
                $this->sql(
                    'INSERT INTO seo_page_domains (seo_page_id, domain_id, page_slug, seo_meta_robots) VALUES (:seoPageId, :domainId, :pageSlug, :metaRobots)',
                    [
                        'seoPageId' => $seoPageId,
                        'domainId' => $domainId,
                        'pageSlug' => $pageSlug,
                        'metaRobots' => SeoMetaRobotsEnum::NOINDEX,
                    ],
                );
            }
        }
    }

    /**
     * A slug already used on the domain (e.g. by a page created in the administration) is left to that page
     *
     * @param array<string, string> $slugsByLocale
     * @return array<int, string>
     */
    private function getFreePageSlugsByDomainId(array $slugsByLocale): array
    {
        $freePageSlugsByDomainId = [];

        foreach ($this->getAllDomainIds() as $domainId) {
            $pageSlug = $slugsByLocale[$this->getDomainLocale($domainId)] ?? $slugsByLocale[self::FALLBACK_LOCALE];
            $isPageSlugUsed = $this->sqlQuery(
                'SELECT 1 FROM seo_page_domains WHERE domain_id = :domainId AND page_slug = :pageSlug',
                ['domainId' => $domainId, 'pageSlug' => $pageSlug],
            )->fetchOne() !== false;

            if (!$isPageSlugUsed) {
                $freePageSlugsByDomainId[$domainId] = $pageSlug;
            }
        }

        return $freePageSlugsByDomainId;
    }
}
