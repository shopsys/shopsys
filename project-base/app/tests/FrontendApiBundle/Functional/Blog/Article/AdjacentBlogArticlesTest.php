<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\Blog\Article;

use App\DataFixtures\Demo\BlogArticleDataFixture;
use Shopsys\FrameworkBundle\Model\Blog\Article\BlogArticle;
use Tests\FrontendApiBundle\Test\GraphQlTestCase;

final class AdjacentBlogArticlesTest extends GraphQlTestCase
{
    private const string ADJACENT_BLOG_ARTICLES_QUERY_PATH = __DIR__ . '/graphql/AdjacentBlogArticlesQuery.graphql';

    private const int LAPTOP_BUYING_GUIDE_ARTICLE_NUMBER = 10;
    private const int COFFEE_MACHINE_BUYING_GUIDE_ARTICLE_NUMBER = 11;

    public function testAdjacentBlogArticlesAreTheClosestByPublishDateWithSameMainBlogCategory(): void
    {
        $newestPublishedBlogArticle = $this->getReference(BlogArticleDataFixture::FIRST_DEMO_BLOG_ARTICLE, BlogArticle::class);

        // the headphones buying guide published in between has a different main blog category
        $blogArticleData = $this->getAdjacentBlogArticlesData(
            BlogArticleDataFixture::getDemoBlogArticleUuid(self::LAPTOP_BUYING_GUIDE_ARTICLE_NUMBER),
        );

        $this->assertSame(
            BlogArticleDataFixture::getDemoBlogArticleUuid(self::COFFEE_MACHINE_BUYING_GUIDE_ARTICLE_NUMBER),
            $blogArticleData['previousBlogArticle']['uuid'],
        );
        $this->assertSame($newestPublishedBlogArticle->getUuid(), $blogArticleData['nextBlogArticle']['uuid']);
    }

    public function testBlogArticleWithFuturePublishDateIsNotOfferedAsNextOne(): void
    {
        $newestPublishedBlogArticle = $this->getReference(BlogArticleDataFixture::FIRST_DEMO_BLOG_ARTICLE, BlogArticle::class);

        $blogArticleData = $this->getAdjacentBlogArticlesData($newestPublishedBlogArticle->getUuid());

        $this->assertSame(
            BlogArticleDataFixture::getDemoBlogArticleUuid(self::LAPTOP_BUYING_GUIDE_ARTICLE_NUMBER),
            $blogArticleData['previousBlogArticle']['uuid'],
        );
        $this->assertNull($blogArticleData['nextBlogArticle']);
    }

    public function testBlogArticleWithoutPublishDateHasNoAdjacentBlogArticles(): void
    {
        $previewBlogArticle = $this->getReference(BlogArticleDataFixture::BLOG_ARTICLE_PREVIEW, BlogArticle::class);

        $blogArticleData = $this->getAdjacentBlogArticlesData($previewBlogArticle->getUuid());

        $this->assertNull($blogArticleData['previousBlogArticle']);
        $this->assertNull($blogArticleData['nextBlogArticle']);
    }

    /**
     * @return array<string, array{uuid: string}|null>
     */
    private function getAdjacentBlogArticlesData(string $blogArticleUuid): array
    {
        $response = $this->getResponseContentForGql(self::ADJACENT_BLOG_ARTICLES_QUERY_PATH, [
            'uuid' => $blogArticleUuid,
        ]);

        return $this->getResponseDataForGraphQlType($response, 'blogArticle');
    }
}
