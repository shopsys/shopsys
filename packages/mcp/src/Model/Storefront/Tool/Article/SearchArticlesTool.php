<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Article;

use Override;
use Shopsys\FrameworkBundle\Model\Customer\User\CurrentCustomerUser;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpGraphqlExecutor;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpToolInputSchemaFactory;

class SearchArticlesTool extends AbstractGraphqlStorefrontMcpTool
{
    public function __construct(
        StorefrontMcpGraphqlExecutor $storefrontMcpGraphqlExecutor,
        StorefrontMcpToolInputSchemaFactory $storefrontMcpToolInputSchemaFactory,
        protected readonly CurrentCustomerUser $currentCustomerUser,
    ) {
        parent::__construct($storefrontMcpGraphqlExecutor, $storefrontMcpToolInputSchemaFactory);
    }

    #[Override]
    public function getName(): string
    {
        return 'search_articles';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Searches articles and blog articles of the e-shop by a phrase. Call get_article for an ArticleSite and get_blog_article for a BlogArticle to read the text.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/SearchArticles.graphql';
    }

    #[Override]
    protected function getFixedVariables(): array
    {
        // search analytics identify the customer the same way as a browser of the customer
        return [
            'userIdentifier' => $this->currentCustomerUser->getCurrentCustomerUser()->getUuid(),
        ];
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            'search' => 'Searched phrase',
        ];
    }
}
