<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Override;
use RuntimeException;
use Shopsys\FrameworkBundle\Model\Seo\Page\SeoPageNameEnum;
use Shopsys\MigrationBundle\Component\Doctrine\Migrations\AbstractMigration;

final class Version20261211120001 extends AbstractMigration implements DomainAwareInterface
{
    use MultidomainMigrationTrait;

    #[Override]
    public function up(Schema $schema): void
    {
        $seoPageId = false;
        $missingSlugs = [];

        foreach ($this->getAllDomainIds() as $domainId) {
            $slug = match ($this->getDomainLocale($domainId)) {
                'cs' => 'otazky-a-odpovedi',
                'sk' => 'otazky-a-odpovede',
                default => 'questions-and-answers',
            };
            $parameters = ['domain' => $domainId, 'slug' => $slug];
            $friendlyUrl = $this->sqlQuery(
                'SELECT route_name, entity_id FROM friendly_urls WHERE domain_id = :domain AND slug = :slug',
                $parameters,
            )->fetchAssociative();

            if ($friendlyUrl !== false) {
                throw new RuntimeException(sprintf(
                    'FAQ slug "%s" on domain %d is already used by friendly URL %s (entity %d). See the FAQ upgrade notes.',
                    $slug,
                    $domainId,
                    $friendlyUrl['route_name'],
                    $friendlyUrl['entity_id'],
                ));
            }

            $ownerId = $this->sqlQuery(
                'SELECT seo_page_id FROM seo_page_domains WHERE domain_id = :domain AND page_slug = :slug',
                $parameters,
            )->fetchOne();

            if ($ownerId === false) {
                $missingSlugs[$domainId] = $slug;

                continue;
            }

            if ($seoPageId !== false && $ownerId !== $seoPageId) {
                throw new RuntimeException(sprintf(
                    'FAQ slugs belong to different SEO pages. Slug "%s" on domain %d belongs to SEO page %d, while another FAQ slug belongs to SEO page %d. See the FAQ upgrade notes.',
                    $slug,
                    $domainId,
                    $ownerId,
                    $seoPageId,
                ));
            }

            $seoPageId = $ownerId;
        }

        if ($seoPageId !== false) {
            $this->sql('UPDATE seo_pages SET default_page = true WHERE id = :id', ['id' => $seoPageId]);
        } elseif ($missingSlugs !== []) {
            $this->sql('INSERT INTO seo_pages (page_name, default_page) VALUES (:name, true)', ['name' => SeoPageNameEnum::FAQ]);
            $seoPageId = $this->connection->lastInsertId();
        }

        foreach ($missingSlugs as $domainId => $slug) {
            $inserted = $this->sql(
                'INSERT INTO seo_page_domains (seo_page_id, domain_id, page_slug) VALUES (:page, :domain, :slug)
                 ON CONFLICT (seo_page_id, domain_id) DO NOTHING',
                ['page' => $seoPageId, 'domain' => $domainId, 'slug' => $slug],
            );

            if ($inserted === 0) {
                throw new RuntimeException(sprintf(
                    'Cannot add FAQ slug "%s" on domain %d. SEO page %d already has a different slug there. See the FAQ upgrade notes.',
                    $slug,
                    $domainId,
                    $seoPageId,
                ));
            }
        }
    }
}
