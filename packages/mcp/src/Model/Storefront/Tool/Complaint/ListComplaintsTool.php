<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Complaint;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class ListComplaintsTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'list_complaints';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns complaints of the logged-in customer with their items and status, the newest first.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/ListComplaints.graphql';
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            ...$this->getPaginationVariableDescriptions(),
            'search' => 'Searched phrase, e.g. a complaint number or a product name',
        ];
    }
}
