<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Model\Blog\Article\Elasticsearch;

use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Component\Elasticsearch\Exception\ElasticsearchNoResultException;
use Shopsys\FrameworkBundle\Component\Elasticsearch\MultipleSearchRepository;
use Shopsys\FrameworkBundle\Component\String\TransformStringHelper;
use Shopsys\FrameworkBundle\Model\Blog\Article\Elasticsearch\BlogArticleElasticsearchDataFetcher;
use Shopsys\FrameworkBundle\Model\Blog\Article\Elasticsearch\BlogArticleElasticsearchRepository;
use Shopsys\FrameworkBundle\Model\Blog\Article\Elasticsearch\FilterQuery;
use Shopsys\FrameworkBundle\Model\Blog\Article\Elasticsearch\FilterQueryFactory;
use Shopsys\FrameworkBundle\Model\Blog\Article\Exception\BlogArticleNotFoundException;
use Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory;
use Symfony\Component\Clock\DatePoint;
use Symfony\Component\Clock\MockClock;

class BlogArticleElasticsearchRepositoryTest extends TestCase
{
    private const string PUBLISH_DATE = '2025-01-15 00:00:00';

    public function testGetByWrongUuidThrowsException(): void
    {
        $this->expectException(BlogArticleNotFoundException::class);

        $this->createRepositoryWithoutResults()->getByUuid('123e4567-e89b-12d3-a456-426614174000');
    }

    public function testGetByWrongSlugThrowsException(): void
    {
        $this->expectException(BlogArticleNotFoundException::class);

        $this->createRepositoryWithoutResults()->getBySlug('wrong-slug');
    }

    public function testClosestBlogArticlesAreTakenFromBothSidesAndSortedFromNewest(): void
    {
        $repository = $this->createRepositoryWithSearchResponses([
            [$this->createBlogArticleData('older-far', '2025-01-05'), $this->createBlogArticleData('older-near', '2025-01-12')],
            [$this->createBlogArticleData('newer-near', '2025-01-16'), $this->createBlogArticleData('newer-far', '2025-01-20')],
        ]);

        $closestBlogArticles = $repository->getPublishedClosestByPublishDate(
            new DatePoint(self::PUBLISH_DATE),
            [$this->createStub(BlogCategory::class)],
            'current',
            2,
        );

        $this->assertSame(['newer-near', 'older-near'], array_column($closestBlogArticles, 'uuid'));
    }

    public function testNextBlogCategoryFillsOnlyPlacesThatAreLeftWithoutDuplicates(): void
    {
        $repository = $this->createRepositoryWithSearchResponses([
            [$this->createBlogArticleData('in-both', '2025-01-01')],
            [],
            [$this->createBlogArticleData('in-both', '2025-01-01'), $this->createBlogArticleData('only-in-next-far', '2024-12-01')],
            [$this->createBlogArticleData('only-in-next-near', '2025-01-16')],
        ]);

        $closestBlogArticles = $repository->getPublishedClosestByPublishDate(
            new DatePoint(self::PUBLISH_DATE),
            [$this->createStub(BlogCategory::class), $this->createStub(BlogCategory::class)],
            'current',
            2,
        );

        $this->assertSame(['only-in-next-near', 'in-both'], array_column($closestBlogArticles, 'uuid'));
    }

    private function createRepositoryWithoutResults(): BlogArticleElasticsearchRepository
    {
        $blogArticleElasticsearchDataFetcherStub = $this->createStub(BlogArticleElasticsearchDataFetcher::class);
        $blogArticleElasticsearchDataFetcherStub
            ->method('getSingleResult')->willThrowException(new ElasticsearchNoResultException());

        return new BlogArticleElasticsearchRepository(
            $this->createStub(FilterQueryFactory::class),
            $blogArticleElasticsearchDataFetcherStub,
            new TransformStringHelper(),
            $this->createStub(MultipleSearchRepository::class),
        );
    }

    /**
     * @param array<int, array<int, array<string, mixed>>> $blogArticlesBySearchResponse
     */
    private function createRepositoryWithSearchResponses(
        array $blogArticlesBySearchResponse,
    ): BlogArticleElasticsearchRepository {
        $filterQueryFactoryStub = $this->createStub(FilterQueryFactory::class);
        $filterQueryFactoryStub
            ->method('createPublishedByBlogCategory')->willReturn(new FilterQuery('blog_article', new MockClock()));

        $multipleSearchRepositoryStub = $this->createStub(MultipleSearchRepository::class);
        $multipleSearchRepositoryStub
            ->method('searchIndexedByKey')->willReturn($blogArticlesBySearchResponse);

        $blogArticleElasticsearchDataFetcherStub = $this->createStub(BlogArticleElasticsearchDataFetcher::class);
        $blogArticleElasticsearchDataFetcherStub
            ->method('extractHits')->willReturnArgument(0);

        return new BlogArticleElasticsearchRepository(
            $filterQueryFactoryStub,
            $blogArticleElasticsearchDataFetcherStub,
            new TransformStringHelper(),
            $multipleSearchRepositoryStub,
        );
    }

    /**
     * @return array<string, string>
     */
    private function createBlogArticleData(string $uuid, string $publishDate): array
    {
        return [
            'uuid' => $uuid,
            'publishDate' => $publishDate . ' 00:00:00',
        ];
    }
}
