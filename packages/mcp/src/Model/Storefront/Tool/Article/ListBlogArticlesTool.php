<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Article;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class ListBlogArticlesTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'list_blog_articles';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns blog articles of the e-shop, the newest first. Call get_blog_article to read the text.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/ListBlogArticles.graphql';
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return $this->getPaginationVariableDescriptions();
    }
}
