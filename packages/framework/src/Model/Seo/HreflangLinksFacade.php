<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Seo;

use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Router\FriendlyUrl\FriendlyUrlFacade;
use Shopsys\FrameworkBundle\Component\Router\FriendlyUrl\FriendlyUrlRouteNameEnum;
use Shopsys\FrameworkBundle\Model\Blog\Article\BlogArticle;
use Shopsys\FrameworkBundle\Model\Category\Category;
use Shopsys\FrameworkBundle\Model\Pricing\Group\PricingGroupSettingFacade;
use Shopsys\FrameworkBundle\Model\Product\Brand\Brand;
use Shopsys\FrameworkBundle\Model\Product\Flag\Flag;
use Shopsys\FrameworkBundle\Model\Product\Product;
use Shopsys\FrameworkBundle\Model\Product\ProductVisibilityFacade;
use Shopsys\FrameworkBundle\Model\Seo\Page\SeoPage;

class HreflangLinksFacade
{
    protected const string ROUTE_PRODUCT_DETAIL = FriendlyUrlRouteNameEnum::FRONT_PRODUCT_DETAIL;
    protected const string ROUTE_PRODUCT_LIST = FriendlyUrlRouteNameEnum::FRONT_PRODUCT_LIST;
    protected const string ROUTE_BRAND_DETAIL = FriendlyUrlRouteNameEnum::FRONT_BRAND_DETAIL;
    protected const string ROUTE_FLAG_DETAIL = FriendlyUrlRouteNameEnum::FRONT_FLAG_DETAIL;
    protected const string ROUTE_BLOG_ARTICLE_DETAIL = FriendlyUrlRouteNameEnum::FRONT_BLOGARTICLE_DETAIL;

    public function __construct(
        protected readonly SeoSettingFacade $seoSettingFacade,
        protected readonly Domain $domain,
        protected readonly FriendlyUrlFacade $friendlyUrlFacade,
        protected readonly ProductVisibilityFacade $productVisibilityFacade,
        protected readonly PricingGroupSettingFacade $pricingGroupSettingFacade,
    ) {
    }

    public function createHreflangLink(
        int $domainId,
        string $routeName,
        int $entityId,
        bool $absoluteUrl = true,
    ): HreflangLink {
        if ($absoluteUrl === true) {
            $href = $this->friendlyUrlFacade->getAbsoluteUrlByRouteNameAndEntityId(
                $domainId,
                $routeName,
                $entityId,
            );
        } else {
            $href = $this->friendlyUrlFacade->getMainFriendlyUrlSlug(
                $domainId,
                $routeName,
                $entityId,
            );
        }

        return new HreflangLink(
            $this->domain->getDomainConfigById($domainId)->getLocale(),
            $href,
            $domainId,
        );
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Seo\HreflangLink[]
     */
    public function getForProduct(Product $product, int $currentDomainId, bool $absoluteUrl = true): array
    {
        $isVisibleCallable = function (Product $product, int $domainId): bool {
            $productVisibility = $this->productVisibilityFacade->getProductVisibility(
                $product,
                $this->pricingGroupSettingFacade->getDefaultPricingGroupByDomainId($domainId),
                $domainId,
            );

            return $productVisibility->isVisible();
        };

        return $this->doGetHrefLinks(
            $product,
            $currentDomainId,
            static::ROUTE_PRODUCT_DETAIL,
            $absoluteUrl,
            $isVisibleCallable,
        );
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Seo\HreflangLink[]
     */
    public function getForCategory(Category $category, int $currentDomainId, bool $absoluteUrl = true): array
    {
        $isVisibleCallable = static function (Category $category, int $domainId): bool {
            return $category->isVisible($domainId);
        };

        return $this->doGetHrefLinks(
            $category,
            $currentDomainId,
            static::ROUTE_PRODUCT_LIST,
            $absoluteUrl,
            $isVisibleCallable,
        );
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Seo\HreflangLink[]
     */
    public function getForBrand(Brand $brand, int $currentDomainId, bool $absoluteUrl = true): array
    {
        return $this->doGetHrefLinks($brand, $currentDomainId, static::ROUTE_BRAND_DETAIL, $absoluteUrl);
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Seo\HreflangLink[]
     */
    public function getForBlogArticle(BlogArticle $blogArticle, int $currentDomainId, bool $absoluteUrl = true): array
    {
        $isVisibleCallable = static function (BlogArticle $blogArticle, int $domainId): bool {
            return $blogArticle->isVisible($domainId);
        };

        return $this->doGetHrefLinks(
            $blogArticle,
            $currentDomainId,
            static::ROUTE_BLOG_ARTICLE_DETAIL,
            $absoluteUrl,
            $isVisibleCallable,
        );
    }

    /**
     * Main friendly URL slugs of all the flags are loaded by a single query per domain
     *
     * @param \Shopsys\FrameworkBundle\Model\Product\Flag\Flag[] $flags
     * @return \Shopsys\FrameworkBundle\Model\Seo\HreflangLink[][] hreflang links of each flag, in the order of the flags
     */
    public function getForFlags(array $flags, int $currentDomainId, bool $absoluteUrl = true): array
    {
        $flagIds = array_map(static fn (Flag $flag): int => $flag->getId(), $flags);
        $hreflangLinksIndexedByFlagId = array_fill_keys($flagIds, []);

        foreach ($this->getRelevantDomainIds($currentDomainId) as $domainId) {
            $locale = $this->domain->getDomainConfigById($domainId)->getLocale();
            $slugsIndexedByFlagId = $this->friendlyUrlFacade->getMainFriendlyUrlSlugsIndexedByEntityId(
                $domainId,
                static::ROUTE_FLAG_DETAIL,
                $flagIds,
            );

            foreach ($flagIds as $flagId) {
                $slug = $slugsIndexedByFlagId[$flagId];
                $href = $absoluteUrl === true ? $this->friendlyUrlFacade->getAbsoluteUrlByMainFriendlyUrlSlug($domainId, $slug) : $slug;
                $hreflangLinksIndexedByFlagId[$flagId][] = new HreflangLink($locale, $href, $domainId);
            }
        }

        return array_map(
            static fn (Flag $flag): array => $hreflangLinksIndexedByFlagId[$flag->getId()],
            $flags,
        );
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Seo\HreflangLink[]
     */
    public function getForSeoPage(SeoPage $seoPage, int $currentDomainId, bool $absoluteUrl = true): array
    {
        return $this->doGetHrefLinks($seoPage, $currentDomainId, '', $absoluteUrl);
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Seo\HreflangLink[]
     */
    protected function doGetHrefLinks(
        BlogArticle|Brand|Category|Product|SeoPage $entity,
        int $currentDomainId,
        string $routeName,
        bool $absoluteUrl,
        ?callable $isVisibleCallable = null,
    ): array {
        $domainIds = $this->getRelevantDomainIds($currentDomainId);

        $result = [];

        foreach ($domainIds as $domainId) {
            if ($isVisibleCallable !== null && $isVisibleCallable($entity, $domainId) === false) {
                continue;
            }

            if ($entity instanceof SeoPage) {
                $result[] = $this->createHreflangLinkForSeoPage($domainId, $entity, $absoluteUrl);
            } else {
                $result[] = $this->createHreflangLink($domainId, $routeName, $entity->getId(), $absoluteUrl);
            }
        }

        return $result;
    }

    /**
     * @return int[]
     */
    public function getRelevantDomainIds(int $currentDomainId): array
    {
        $alternativeDomainIds = $this->seoSettingFacade->getAlternativeDomainsForDomain($currentDomainId);

        return [$currentDomainId, ...$alternativeDomainIds];
    }

    /**
     * @throws \Shopsys\FrameworkBundle\Component\Domain\Exception\InvalidDomainIdException
     */
    protected function createHreflangLinkForSeoPage(int $domainId, SeoPage $seoPage, bool $absoluteUrl): HreflangLink
    {
        $domainConfig = $this->domain->getDomainConfigById($domainId);
        $href = ($absoluteUrl === true ? $domainConfig->getUrl() : '') . '/';
        $pageSlug = $seoPage->getPageSlug($domainId);

        if ($pageSlug !== SeoPage::SEO_PAGE_HOMEPAGE_SLUG) {
            $href .= $pageSlug;
        } elseif ($absoluteUrl && $domainConfig->getPostfix() !== null) {
            $href = rtrim($href, '/');
        }

        return new HreflangLink(
            $domainConfig->getLocale(),
            $href,
            $domainId,
        );
    }

    /**
     * @param array<array{hreflang: string, href: string, domainId: int}> $hreflangLinks
     * @return array<array{hreflang: string, href: string, domainId: int}>
     */
    public function getHreflangLinksWithIncludedDomainUrl(array $hreflangLinks): array
    {
        foreach ($hreflangLinks as $key => $hreflangLink) {
            if (str_starts_with($hreflangLink['href'], 'http')) {
                continue;
            }

            // @deprecated - fallback for not yet exported data to Elasticsearch
            $domainId = array_key_exists('domainId', $hreflangLink) ? $hreflangLink['domainId'] : $this->getRelevantDomainIds($this->domain->getId())[$key];

            $hreflangLinks[$key]['href'] = $this->friendlyUrlFacade->getAbsoluteUrlByMainFriendlyUrlSlug($domainId, $hreflangLink['href']);
        }

        return $hreflangLinks;
    }
}
