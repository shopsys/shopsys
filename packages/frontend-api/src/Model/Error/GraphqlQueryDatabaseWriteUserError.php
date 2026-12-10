<?php

declare(strict_types=1);

namespace Shopsys\FrontendApiBundle\Model\Error;

use GraphQL\Error\UserError;
use Override;

class GraphqlQueryDatabaseWriteUserError extends UserError implements UserErrorWithCodeInterface
{
    protected const CODE = 'graphql-query-database-write';

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getUserErrorCode(): string
    {
        return static::CODE;
    }
}
