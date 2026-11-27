<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Connection;

use Overblog\GraphQLBundle\Definition\Argument;
use Shopsys\FrameworkBundle\Model\Customer\User\CurrentCustomerUser;
use Shopsys\FrontendApiBundle\Model\Mutation\AbstractMutation;
use Shopsys\McpBundle\Model\Customer\McpConnection\CustomerUserMcpConnectionFacade;
use Shopsys\McpBundle\Model\Storefront\Connection\Exception\McpConnectionNotFoundUserError;

class RevokeMcpConnectionMutation extends AbstractMutation
{
    public function __construct(
        protected readonly CurrentCustomerUser $currentCustomerUser,
        protected readonly CustomerUserMcpConnectionFacade $customerUserMcpConnectionFacade,
    ) {
    }

    public function revokeMcpConnectionMutation(Argument $argument): bool
    {
        $connectionUuid = $argument['input']['uuid'];
        $isRemoved = $this->customerUserMcpConnectionFacade->removeConnection(
            $this->currentCustomerUser->getCurrentCustomerUser(),
            $connectionUuid,
        );

        if (!$isRemoved) {
            throw new McpConnectionNotFoundUserError(sprintf('Connection of an AI agent with UUID "%s" not found.', $connectionUuid));
        }

        return true;
    }
}
