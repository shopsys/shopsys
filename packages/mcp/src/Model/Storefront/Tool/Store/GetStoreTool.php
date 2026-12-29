<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Store;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class GetStoreTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'get_store';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns details of a brick-and-mortar store of the e-shop including directions and opening hours for the whole week.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/GetStore.graphql';
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            'uuid' => 'UUID of the store, e.g. from list_stores',
        ];
    }
}
