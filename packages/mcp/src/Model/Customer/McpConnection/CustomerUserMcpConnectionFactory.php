<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Customer\McpConnection;

use DateTimeImmutable;
use Shopsys\FrameworkBundle\Component\EntityExtension\EntityNameResolver;
use Shopsys\FrameworkBundle\Model\Customer\User\CustomerUser;

class CustomerUserMcpConnectionFactory
{
    public function __construct(
        protected readonly EntityNameResolver $entityNameResolver,
    ) {
    }

    public function create(
        CustomerUser $customerUser,
        string $clientId,
        string $clientName,
        DateTimeImmutable $createdAt,
        CustomerUserMcpConnectionTokens $tokens,
    ): CustomerUserMcpConnection {
        $entityClassName = $this->entityNameResolver->resolve(CustomerUserMcpConnection::class);

        return new $entityClassName($customerUser, $clientId, $clientName, $createdAt, $tokens);
    }
}
