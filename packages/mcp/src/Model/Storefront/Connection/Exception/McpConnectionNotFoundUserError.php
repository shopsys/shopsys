<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Connection\Exception;

use GraphQL\Error\UserError;
use Override;
use Shopsys\FrontendApiBundle\Model\Error\UserErrorWithCodeInterface;

class McpConnectionNotFoundUserError extends UserError implements UserErrorWithCodeInterface
{
    protected const string CODE = 'mcp-connection-not-found';

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getUserErrorCode(): string
    {
        return static::CODE;
    }
}
