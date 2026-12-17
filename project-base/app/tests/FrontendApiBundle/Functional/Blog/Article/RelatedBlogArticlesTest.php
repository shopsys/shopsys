<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\Blog\Article;

use App\DataFixtures\Demo\BlogArticleDataFixture;
use Shopsys\FrameworkBundle\Model\Blog\Article\BlogArticle;
use Tests\FrontendApiBundle\Test\GraphQlTestCase;

final class RelatedBlogArticlesTest extends GraphQlTestCase
{
    private const string RELATED_BLOG_ARTICLES_QUERY_PATH = __DIR__ . '/graphql/RelatedBlogArticlesQuery.graphql';

    private const int HEADPHONES_BUYING_GUIDE_ARTICLE_NUMBER = 9;
    private const int LAPTOP_BUYING_GUIDE_ARTICLE_NUMBER = 10;
    private const int COFFEE_MACHINE_BUYING_GUIDE_ARTICLE_NUMBER = 11;
    private const int SCREEN_TECHNOLOGIES_ARTICLE_NUMBER = 27;

    public function testRelatedBlogArticlesAreClosestByPublishDateOnBothSides(): void
    {
        $relatedBlogArticleUuids = $this->getRelatedBlogArticleUuids(
            BlogArticleDataFixture::getDemoBlogArticleUuid(self::LAPTOP_BUYING_GUIDE_ARTICLE_NUMBER),
        );

        $this->assertSame([
            BlogArticleDataFixture::getDemoBlogArticleUuid(self::HEADPHONES_BUYING_GUIDE_ARTICLE_NUMBER),
            BlogArticleDataFixture::getDemoBlogArticleUuid(self::COFFEE_MACHINE_BUYING_GUIDE_ARTICLE_NUMBER),
        ], $relatedBlogArticleUuids);
    }

    public function testRelatedBlogArticlesAreFilledUpFromParentBlogCategory(): void
    {
        $relatedBlogArticleUuids = $this->getRelatedBlogArticleUuids(
            BlogArticleDataFixture::getDemoBlogArticleUuid(self::HEADPHONES_BUYING_GUIDE_ARTICLE_NUMBER),
        );

        $this->assertSame([
            BlogArticleDataFixture::getDemoBlogArticleUuid(self::LAPTOP_BUYING_GUIDE_ARTICLE_NUMBER),
            BlogArticleDataFixture::getDemoBlogArticleUuid(self::COFFEE_MACHINE_BUYING_GUIDE_ARTICLE_NUMBER),
        ], $relatedBlogArticleUuids);
    }

    public function testRelatedBlogArticlesAreFilledUpFromFurtherAncestorWhenParentHasNoArticles(): void
    {
        $relatedBlogArticleUuids = $this->getRelatedBlogArticleUuids(
            BlogArticleDataFixture::getDemoBlogArticleUuid(self::SCREEN_TECHNOLOGIES_ARTICLE_NUMBER),
        );

        $this->assertSame([
            BlogArticleDataFixture::getDemoBlogArticleUuid(self::LAPTOP_BUYING_GUIDE_ARTICLE_NUMBER),
            BlogArticleDataFixture::getDemoBlogArticleUuid(self::COFFEE_MACHINE_BUYING_GUIDE_ARTICLE_NUMBER),
        ], $relatedBlogArticleUuids);
    }

    public function testBlogArticleWithoutPublishDateHasNoRelatedBlogArticles(): void
    {
        $previewBlogArticle = $this->getReference(BlogArticleDataFixture::BLOG_ARTICLE_PREVIEW, BlogArticle::class);

        $this->assertSame([], $this->getRelatedBlogArticleUuids($previewBlogArticle->getUuid()));
    }

    /**
     * @return string[]
     */
    private function getRelatedBlogArticleUuids(string $blogArticleUuid): array
    {
        $response = $this->getResponseContentForGql(self::RELATED_BLOG_ARTICLES_QUERY_PATH, [
            'uuid' => $blogArticleUuid,
        ]);
        $responseData = $this->getResponseDataForGraphQlType($response, 'blogArticle');

        return array_column($responseData['relatedBlogArticles'], 'uuid');
    }
}
