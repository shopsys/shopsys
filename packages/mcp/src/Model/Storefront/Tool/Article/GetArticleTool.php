<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Article;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpGraphqlExecutor;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpToolInputSchemaFactory;

class GetArticleTool extends AbstractGraphqlStorefrontMcpTool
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
        return 'get_article';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns the text of an article of the e-shop, e.g. terms and conditions. Either uuid or urlSlug is required.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/GetArticle.graphql';
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            'uuid' => 'UUID of the article, e.g. from search_articles',
            'urlSlug' => 'URL slug of the article, e.g. from get_shop_policies',
        ];
    }

    #[Override]
    protected function transformData(array $data): array
    {
        if (isset($data['article']['text'])) {
            $data['article']['text'] = $this->articleTextNormalizer->normalize($data['article']['text']);
        }

        return $data;
    }
}
