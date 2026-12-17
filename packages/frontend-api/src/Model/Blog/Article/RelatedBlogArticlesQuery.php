<?php

declare(strict_types=1);

namespace Shopsys\FrontendApiBundle\Model\Blog\Article;

use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Model\Blog\Article\Elasticsearch\BlogArticleElasticsearchFacade;
use Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory;
use Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategoryFacade;
use Shopsys\FrameworkBundle\Model\Blog\Category\Exception\BlogCategoryNotFoundException;
use Shopsys\FrontendApiBundle\Model\Resolver\AbstractQuery;
use Symfony\Component\Clock\DatePoint;

class RelatedBlogArticlesQuery extends AbstractQuery
{
    protected const int RELATED_BLOG_ARTICLES_LIMIT = 2;

    public function __construct(
        protected readonly Domain $domain,
        protected readonly BlogCategoryFacade $blogCategoryFacade,
        protected readonly BlogArticleElasticsearchFacade $blogArticleElasticsearchFacade,
    ) {
    }

    /**
     * @param array<string, mixed> $blogArticleData
     * @return array<int, array<string, mixed>>
     */
    public function relatedBlogArticlesQuery(array $blogArticleData): array
    {
        if ($blogArticleData['publishDate'] === null) {
            return [];
        }

        try {
            $mainBlogCategory = $this->blogCategoryFacade->getVisibleByUuid(
                $this->domain->getId(),
                $blogArticleData['mainBlogCategoryUuid'],
            );
        } catch (BlogCategoryNotFoundException) {
            return [];
        }

        return $this->blogArticleElasticsearchFacade->getPublishedClosestByPublishDate(
            new DatePoint($blogArticleData['publishDate']),
            $this->getBlogCategoriesToSearch($mainBlogCategory),
            $blogArticleData['uuid'],
            static::RELATED_BLOG_ARTICLES_LIMIT,
        );
    }

    /**
     * The ancestors of the main blog category, from the closest one, fill the places the main one cannot.
     * The root blog category usually holds all the articles, so it is searched only when it is the main one itself.
     *
     * @return \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory[]
     */
    protected function getBlogCategoriesToSearch(BlogCategory $mainBlogCategory): array
    {
        if ($mainBlogCategory->getParent() === null) {
            return [$mainBlogCategory];
        }

        $blogCategoriesInPathFromRoot = $this->blogCategoryFacade->getVisibleBlogCategoriesInPathFromRootOnDomain(
            $mainBlogCategory,
            $this->domain->getId(),
        );
        $blogCategoriesBelowRoot = array_filter(
            $blogCategoriesInPathFromRoot,
            static fn (BlogCategory $blogCategory): bool => $blogCategory->getParent() !== null,
        );

        return array_reverse($blogCategoriesBelowRoot);
    }
}
