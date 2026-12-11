<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Article;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpGraphqlExecutor;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpToolInputSchemaFactory;

class GetBlogArticleTool extends AbstractGraphqlStorefrontMcpTool
{
    public function __construct(
        StorefrontMcpGraphqlExecutor $storefrontMcpGraphqlExecutor,
        StorefrontMcpToolInputSchemaFactory $storefrontMcpToolInputSchemaFactory,
        protected readonly ArticleTextNormalizer $articleTextNormalizer,
    ) {
        parent::__construct($storefrontMcpGraphqlExecutor, $storefrontMcpToolInputSchemaFactory);
    }

    #[Override]
    public function getName(): string
    {
        return 'get_blog_article';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns the text of a blog article of the e-shop.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/GetBlogArticle.graphql';
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            'uuid' => 'UUID of the blog article, e.g. from list_blog_articles or search_articles',
        ];
    }

    #[Override]
    protected function transformData(array $data): array
    {
        if (isset($data['blogArticle']['text'])) {
            $data['blogArticle']['text'] = $this->articleTextNormalizer->normalize($data['blogArticle']['text']);
        }

        return $data;
    }
}
