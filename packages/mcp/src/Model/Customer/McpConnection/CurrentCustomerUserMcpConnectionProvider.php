<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Customer\McpConnection;

use Shopsys\McpBundle\Component\Security\CustomerUserMcpTokenAuthenticator;
use Symfony\Component\HttpFoundation\RequestStack;
use Webmozart\Assert\Assert;

class CurrentCustomerUserMcpConnectionProvider
{
    public function __construct(
        protected readonly RequestStack $requestStack,
    ) {
    }

    public function getConnection(): CustomerUserMcpConnection
    {
        $customerUserMcpConnection = $this->requestStack->getCurrentRequest()?->attributes->get(CustomerUserMcpTokenAuthenticator::REQUEST_ATTRIBUTE_CUSTOMER_USER_MCP_CONNECTION);
        Assert::isInstanceOf($customerUserMcpConnection, CustomerUserMcpConnection::class, 'The current request is not authenticated by an MCP connection of a customer.');

        return $customerUserMcpConnection;
    }
}
