<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Blog\Article\Elasticsearch;

use Psr\Clock\ClockInterface;
use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Elasticsearch\IndexDefinitionLoader;
use Shopsys\FrameworkBundle\Model\Blog\Article\BlogArticleStatusEnum;
use Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory;

/**
 * Heavily inspired by @see \Shopsys\FrameworkBundle\Model\Product\Search\FilterQueryFactory
 *
 * @see https://github.com/shopsys/shopsys/issues/2362
 */
class FilterQueryFactory
{
    public function __construct(
        protected readonly Domain $domain,
        protected readonly IndexDefinitionLoader $indexDefinitionLoader,
        protected readonly ClockInterface $clock,
    ) {
    }

    public function create(?int $offset = null, ?int $limit = null): FilterQuery
    {
        $filterQuery = new FilterQuery($this->getIndexName(), $this->clock);

        /** @var \Shopsys\FrameworkBundle\Model\Blog\Article\Elasticsearch\FilterQuery $filterQueryIncludingOffsetAndLimit */
        $filterQueryIncludingOffsetAndLimit = $filterQuery->setFrom($offset)->setLimit($limit);

        return $filterQueryIncludingOffsetAndLimit;
    }

    public function createFilteredByUuid(string $uuid): FilterQuery
    {
        return $this->create()->filterByUuid($uuid);
    }

    public function createFilteredByBlogCategory(
        BlogCategory $blogCategory,
        ?int $offset = null,
        ?int $limit = null,
    ): FilterQuery {
        return $this->create($offset, $limit)->filterByCategory($blogCategory);
    }

    public function createPublishedByBlogCategory(
        BlogCategory $blogCategory,
        ?int $offset = null,
        ?int $limit = null,
        bool $onlyVisibleOnHomepage = false,
    ): FilterQuery {
        return $this->createFilteredByBlogCategory($blogCategory, $offset, $limit)
            ->filterByStatus(BlogArticleStatusEnum::STATUS_PUBLISHED)
            ->filterByPublishDateUpToNow()
            ->onlyVisibleOnHomepage($onlyVisibleOnHomepage);
    }

    /**
     * The published blog article with the same main blog category right before the given one ("desc" sort direction,
     * the older one) or right after it ("asc" sort direction, the newer one) in the order of the blog category listing
     */
    public function createPublishedAdjacentWithSameMainBlogCategory(
        string $mainBlogCategoryUuid,
        string $publishDate,
        string $createdAt,
        string $uuid,
        string $sortDirection,
    ): FilterQuery {
        return $this->create(0, 1)
            ->filterByMainCategoryUuid($mainBlogCategoryUuid)
            ->filterByStatus(BlogArticleStatusEnum::STATUS_PUBLISHED)
            ->filterByPublishDateUpToNow()
            ->searchAfterBlogArticle($publishDate, $createdAt, $uuid, $sortDirection);
    }

    public function createFilteredBySlug(string $urlSlug): FilterQuery
    {
        return $this->create()->filterBySlug($urlSlug);
    }

    protected function getIndexName(): string
    {
        return $this->indexDefinitionLoader->getIndexDefinition(ExtendedClassNameResolver::resolve(BlogArticleIndex::class)::getName(), $this->domain->getId())->getIndexAlias();
    }
}
