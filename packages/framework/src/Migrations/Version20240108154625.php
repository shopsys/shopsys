<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Override;
use Shopsys\FrameworkBundle\Model\Seo\Page\SeoPage;
use Shopsys\FrameworkBundle\Model\Seo\Page\SeoPageNameEnum;
use Shopsys\MigrationBundle\Component\Doctrine\Migrations\AbstractMigration;

final class Version20240108154625 extends AbstractMigration implements DomainAwareInterface
{
    use MultidomainMigrationTrait;

    private const PREDEFINED_SEO_PAGES = [
        SeoPageNameEnum::HOMEPAGE => [
            'cs' => SeoPage::SEO_PAGE_HOMEPAGE_SLUG,
            'en' => SeoPage::SEO_PAGE_HOMEPAGE_SLUG,
        ],
        SeoPageNameEnum::CART => [
            'cs' => 'kosik',
            'en' => 'cart',
        ],
        SeoPageNameEnum::CONTACT_FORM => [
            'cs' => 'kontakt',
            'en' => 'contact',
        ],
        SeoPageNameEnum::RESET_PASSWORD => [
            'cs' => 'zapomenute-heslo',
            'en' => 'forgot-password',
        ],
        SeoPageNameEnum::REGISTRATION => [
            'cs' => 'registrace',
            'en' => 'registration',
        ],
        SeoPageNameEnum::STORES => [
            'cs' => 'obchodni-domy',
            'en' => 'stores',
        ],
        SeoPageNameEnum::BRANDS => [
            'cs' => 'prehled-znacek',
            'en' => 'brands',
        ],
        SeoPageNameEnum::LOGIN => [
            'cs' => 'prihlaseni',
            'en' => 'login',
        ],
        SeoPageNameEnum::USER_CONSENT => [
            'cs' => 'souhlas-se-soubory-cookies',
            'en' => 'cookie-consent',
        ],
    ];

    #[Override]
    public function up(Schema $schema): void
    {
        if (!$this->isAppMigrationNotInstalledRemoveIfExists('Version20230207100358')) {
            return;
        }

        $this->sql('CREATE TABLE seo_pages (id SERIAL NOT NULL, page_name TEXT NOT NULL, default_page BOOLEAN NOT NULL, PRIMARY KEY(id))');
        $this->sql('
            CREATE TABLE seo_page_domains (
                id SERIAL NOT NULL,
                seo_page_id INT NOT NULL,
                domain_id INT NOT NULL,
                seo_title TEXT DEFAULT NULL,
                seo_meta_description TEXT DEFAULT NULL,
                canonical_url TEXT DEFAULT NULL,
                seo_og_title TEXT DEFAULT NULL,
                seo_og_description TEXT DEFAULT NULL,
                PRIMARY KEY(id)
            )');
        $this->sql('CREATE INDEX IDX_92D1FC2AA57F59AF ON seo_page_domains (seo_page_id)');
        $this->sql('CREATE UNIQUE INDEX seo_page_domain ON seo_page_domains (seo_page_id, domain_id)');
        $this->sql('
            ALTER TABLE
                seo_page_domains
            ADD
                CONSTRAINT FK_92D1FC2AA57F59AF FOREIGN KEY (seo_page_id) REFERENCES seo_pages (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE');

        $this->createSeoPages();
    }

    private function createSeoPages(): void
    {
        foreach (self::PREDEFINED_SEO_PAGES as $pageName => $pageSlugsIndexedByLocale) {
            $this->sql('INSERT INTO seo_pages (page_name, default_page) VALUES (:pageName, true)', [
                'pageName' => $pageName,
            ]);
            $seoPageId = $this->connection->lastInsertId();

            $this->createSeoPageDomainsForSeoPage($seoPageId, $pageSlugsIndexedByLocale);
        }
    }

    private function createSeoPageDomainsForSeoPage(int|string $seoPageId, array $pageSlugsIndexedByLocale): void
    {
        foreach ($this->getAllDomainIds() as $domainId) {
            $locale = $this->getDomainLocale($domainId);
            $this->sql('
                    INSERT INTO seo_page_domains (
                        seo_page_id,
                        domain_id,
                        seo_title,
                        seo_meta_description,
                        canonical_url,
                        seo_og_title,
                        seo_og_description
                    )
                    VALUES (:seoPageId, :domainId, null, null, null, null, null)
                ', [
                'seoPageId' => $seoPageId,
                'domainId' => $domainId,
            ]);

            $this->sql('
                    INSERT INTO friendly_urls (
                        domain_id,
                        slug,
                        route_name,
                        entity_id,
                        main,
                        redirect_to,
                        redirect_code,
                        last_modification
                    )
                    VALUES (:domainId, :pageSlug, :routeName, :entityId, true, null, null, null)
                ', [
                'domainId' => $domainId,
                'pageSlug' => $pageSlugsIndexedByLocale[$locale] ?? $pageSlugsIndexedByLocale['cs'],
                'routeName' => 'front_page_seo',
                'entityId' => $seoPageId,
            ]);
        }
    }
}
