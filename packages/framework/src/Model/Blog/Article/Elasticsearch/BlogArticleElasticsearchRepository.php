<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Blog\Article\Elasticsearch;

use DateTimeInterface;
use Shopsys\FrameworkBundle\Component\Elasticsearch\Exception\ElasticsearchNoResultException;
use Shopsys\FrameworkBundle\Component\Elasticsearch\MultipleSearchRepository;
use Shopsys\FrameworkBundle\Component\String\TransformStringHelper;
use Shopsys\FrameworkBundle\Model\Blog\Article\BlogArticleStatusEnum;
use Shopsys\FrameworkBundle\Model\Blog\Article\Exception\BlogArticleNotFoundException;
use Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory;
use Symfony\Component\Clock\DatePoint;

class BlogArticleElasticsearchRepository
{
    public function __construct(
        protected readonly FilterQueryFactory $filterQueryFactory,
        protected readonly BlogArticleElasticsearchDataFetcher $blogArticleElasticsearchDataFetcher,
        protected readonly TransformStringHelper $transformStringHelper,
        protected readonly MultipleSearchRepository $multipleSearchRepository,
    ) {
    }

    public function getByUuid(string $uuid): array
    {
        $filterQuery = $this->filterQueryFactory->createFilteredByUuid($uuid)
            ->excludePublishedWithFutureDate();

        try {
            return $this->blogArticleElasticsearchDataFetcher->getSingleResult($filterQuery);
        } catch (ElasticsearchNoResultException $exception) {
            throw new BlogArticleNotFoundException(sprintf('Blog article not found by UUID "%s"', $uuid));
        }
    }

    public function getAllBlogArticlesTotalCount(bool $onlyVisibleOnHomepage = false): int
    {
        $filterQuery = $this->filterQueryFactory
            ->create()
            ->filterByStatus(BlogArticleStatusEnum::STATUS_PUBLISHED)
            ->filterByPublishDateUpToNow()
            ->onlyVisibleOnHomepage($onlyVisibleOnHomepage);

        return $this->blogArticleElasticsearchDataFetcher->getTotalCount($filterQuery);
    }

    public function getAllBlogArticles(int $offset, int $limit, bool $onlyVisibleOnHomepage = false): array
    {
        $filterQuery = $this->filterQueryFactory
            ->create($offset, $limit)
            ->filterByStatus(BlogArticleStatusEnum::STATUS_PUBLISHED)
            ->filterByPublishDateUpToNow()
            ->onlyVisibleOnHomepage($onlyVisibleOnHomepage);

        return $this->blogArticleElasticsearchDataFetcher->getAllResults($filterQuery);
    }

    public function getBySlug(string $slug): array
    {
        $blogArticle = $this->findBySlug($slug);

        if ($blogArticle === null) {
            $blogArticle = $this->findBySlug($this->transformStringHelper->addOrRemoveTrailingSlashFromString($slug));
        }

        if ($blogArticle === null) {
            throw new BlogArticleNotFoundException(sprintf('Blog article not found by slug "%s"', $slug));
        }

        return $blogArticle;
    }

    protected function findBySlug(string $slug): ?array
    {
        $filterQuery = $this->filterQueryFactory->createFilteredBySlug($slug)
            ->excludePublishedWithFutureDate();

        try {
            return $this->blogArticleElasticsearchDataFetcher->getSingleResult($filterQuery);
        } catch (ElasticsearchNoResultException $exception) {
            return null;
        }
    }

    public function getByBlogCategoryTotalCount(BlogCategory $blogCategory, bool $onlyVisibleOnHomepage = false): int
    {
        $filterQuery = $this->filterQueryFactory->createPublishedByBlogCategory(
            $blogCategory,
            onlyVisibleOnHomepage: $onlyVisibleOnHomepage,
        );

        return $this->blogArticleElasticsearchDataFetcher->getTotalCount($filterQuery);
    }

    /**
     * Returns published blog articles with the publish date closest to the given one, sorted from the newest.
     * The blog categories are searched in the given order, each next one only fills the places that are left.
     *
     * @param \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory[] $blogCategories
     * @return array<int, array<string, mixed>>
     */
    public function getPublishedClosestByPublishDate(
        DateTimeInterface $publishDate,
        array $blogCategories,
        string $excludedBlogArticleUuid,
        int $limit,
    ): array {
        $filterQueries = [];

        // the closest articles are the newest of the older ones and the oldest of the newer ones
        foreach ($blogCategories as $blogCategory) {
            $publishedInBlogCategoryFilterQuery = $this->filterQueryFactory
                ->createPublishedByBlogCategory($blogCategory, 0, $limit)
                ->excludeUuid($excludedBlogArticleUuid);

            $filterQueries[] = $publishedInBlogCategoryFilterQuery->filterByPublishDateUpTo($publishDate);
            $filterQueries[] = $publishedInBlogCategoryFilterQuery->filterByPublishDateAfter($publishDate)->sortFromOldest();
        }

        $responses = $this->multipleSearchRepository->searchIndexedByKey(array_map(
            static fn (FilterQuery $filterQuery): array => $filterQuery->getQuery(),
            $filterQueries,
        ));
        $closestBlogArticlesIndexedByUuid = [];

        // each blog category has a pair of responses, the older articles and the newer ones
        foreach (array_chunk($responses, 2) as [$olderBlogArticlesResponse, $newerBlogArticlesResponse]) {
            $blogArticlesInBlogCategory = [
                ...$this->blogArticleElasticsearchDataFetcher->extractHits($olderBlogArticlesResponse),
                ...$this->blogArticleElasticsearchDataFetcher->extractHits($newerBlogArticlesResponse),
            ];

            foreach ($this->sortByPublishDateDistance($blogArticlesInBlogCategory, $publishDate) as $blogArticle) {
                if (count($closestBlogArticlesIndexedByUuid) === $limit) {
                    break 2;
                }

                $closestBlogArticlesIndexedByUuid[$blogArticle['uuid']] ??= $blogArticle;
            }
        }

        $closestBlogArticles = array_values($closestBlogArticlesIndexedByUuid);
        usort(
            $closestBlogArticles,
            static fn (array $first, array $second): int => $second['publishDate'] <=> $first['publishDate'],
        );

        return $closestBlogArticles;
    }

    /**
     * @param array<int, array<string, mixed>> $blogArticles
     * @return array<int, array<string, mixed>>
     */
    protected function sortByPublishDateDistance(array $blogArticles, DateTimeInterface $publishDate): array
    {
        $getPublishDateDistance = static fn (array $blogArticle): int => abs(
            (new DatePoint($blogArticle['publishDate']))->getTimestamp() - $publishDate->getTimestamp(),
        );

        usort(
            $blogArticles,
            static fn (array $first, array $second): int => $getPublishDateDistance($first) <=> $getPublishDateDistance($second),
        );

        return $blogArticles;
    }
}
