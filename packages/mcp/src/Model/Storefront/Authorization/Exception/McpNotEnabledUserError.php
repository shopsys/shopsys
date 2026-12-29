<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Authorization\Exception;

use GraphQL\Error\UserError;
use Override;
use Shopsys\FrontendApiBundle\Model\Error\UserErrorWithCodeInterface;

class McpNotEnabledUserError extends UserError implements UserErrorWithCodeInterface
{
    protected const string CODE = 'mcp-not-enabled';

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getUserErrorCode(): string
    {
        return static::CODE;
    }
}
