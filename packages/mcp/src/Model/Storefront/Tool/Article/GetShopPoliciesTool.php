<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Article;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class GetShopPoliciesTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'get_shop_policies';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns URL slugs of the terms and conditions, the privacy policy, the user consent policy and the product review policy. Call get_article with the slug to read the text.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/GetShopPolicies.graphql';
    }
}
