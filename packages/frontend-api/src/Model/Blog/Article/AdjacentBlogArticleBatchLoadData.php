<?php

declare(strict_types=1);

namespace Shopsys\FrontendApiBundle\Model\Blog\Article;

class AdjacentBlogArticleBatchLoadData
{
    public function __construct(
        public readonly string $uuid,
        public readonly string $publishDate,
        public readonly string $createdAt,
        public readonly string $mainBlogCategoryUuid,
        public readonly string $sortDirection,
    ) {
    }
}
