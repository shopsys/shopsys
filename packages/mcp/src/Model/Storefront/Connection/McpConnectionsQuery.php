<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Connection;

use Shopsys\FrameworkBundle\Model\Customer\User\CurrentCustomerUser;
use Shopsys\FrontendApiBundle\Model\Resolver\AbstractQuery;
use Shopsys\McpBundle\Model\Customer\McpConnection\CustomerUserMcpConnectionFacade;

class McpConnectionsQuery extends AbstractQuery
{
    public function __construct(
        protected readonly CurrentCustomerUser $currentCustomerUser,
        protected readonly CustomerUserMcpConnectionFacade $customerUserMcpConnectionFacade,
    ) {
    }

    /**
     * @return \Shopsys\McpBundle\Model\Customer\McpConnection\CustomerUserMcpConnection[]
     */
    public function mcpConnectionsQuery(): array
    {
        return $this->customerUserMcpConnectionFacade->getActiveConnectionsByCustomerUser(
            $this->currentCustomerUser->getCurrentCustomerUser(),
        );
    }
}
