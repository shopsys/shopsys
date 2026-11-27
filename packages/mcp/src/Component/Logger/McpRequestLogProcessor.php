<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Component\Logger;

use Monolog\LogRecord;
use Shopsys\McpBundle\Component\Security\CustomerUserMcpTokenAuthenticator;
use Shopsys\McpBundle\Component\Security\McpTokenAuthenticator;
use Shopsys\McpBundle\Model\Administrator\McpToken\AdministratorMcpToken;
use Shopsys\McpBundle\Model\Customer\McpConnection\CustomerUserMcpConnection;
use Symfony\Component\HttpFoundation\RequestStack;

class McpRequestLogProcessor
{
    public function __construct(protected readonly RequestStack $requestStack)
    {
    }

    public function __invoke(LogRecord $record): LogRecord
    {
        $request = $this->requestStack->getCurrentRequest();

        if ($request === null) {
            return $record;
        }

        $extra = $record->extra;
        $extra['client_ip'] = $request->getClientIp();

        $customerUserMcpConnection = $request->attributes->get(CustomerUserMcpTokenAuthenticator::REQUEST_ATTRIBUTE_CUSTOMER_USER_MCP_CONNECTION);

        if ($customerUserMcpConnection instanceof CustomerUserMcpConnection) {
            $extra['customer_user_uuid'] = $customerUserMcpConnection->getCustomerUser()->getUuid();
            $extra['domain_id'] = $customerUserMcpConnection->getCustomerUser()->getDomainId();
            $extra['mcp_connection_uuid'] = $customerUserMcpConnection->getUuid();
            $extra['mcp_client_id'] = $customerUserMcpConnection->getClientId();
            $extra['mcp_client_name'] = $customerUserMcpConnection->getClientName();

            return $record->with(extra: $extra);
        }

        $administratorMcpToken = $request->attributes->get(McpTokenAuthenticator::REQUEST_ATTRIBUTE_ADMINISTRATOR_MCP_TOKEN);

        if (!$administratorMcpToken instanceof AdministratorMcpToken) {
            return $record->with(extra: $extra);
        }

        $extra['administrator_id'] = $administratorMcpToken->getAdministrator()->getId();
        $extra['administrator_username'] = $administratorMcpToken->getAdministrator()->getUsername();

        return $record->with(extra: $extra);
    }
}
