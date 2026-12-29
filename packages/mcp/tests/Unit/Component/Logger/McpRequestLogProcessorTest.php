<?php

declare(strict_types=1);

namespace Tests\McpBundle\Unit\Component\Logger;

use DateTimeImmutable;
use Monolog\Level;
use Monolog\LogRecord;
use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Model\Administrator\Administrator;
use Shopsys\FrameworkBundle\Model\Customer\User\CustomerUser;
use Shopsys\McpBundle\Component\Logger\McpRequestLogProcessor;
use Shopsys\McpBundle\Component\Security\CustomerUserMcpTokenAuthenticator;
use Shopsys\McpBundle\Component\Security\McpTokenAuthenticator;
use Shopsys\McpBundle\Model\Administrator\McpToken\AdministratorMcpToken;
use Shopsys\McpBundle\Model\Customer\McpConnection\CustomerUserMcpConnection;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;

class McpRequestLogProcessorTest extends TestCase
{
    private const int ADMINISTRATOR_ID = 1;
    private const string ADMINISTRATOR_USERNAME = 'admin';
    private const string CLIENT_IP = '127.0.0.1';
    private const string MCP_PATH = '/_mcp';
    private const string CUSTOMER_USER_UUID = '0b6a5d3e-62f4-4f4c-9d8f-3c1d5a2b7e10';
    private const int DOMAIN_ID = 1;
    private const string CONNECTION_UUID = '5d2c0f4e-7b1a-4c8e-9f3d-2a6b8c1e4f70';
    private const string CLIENT_ID = 'client-id';
    private const string CLIENT_NAME = 'Claude';

    public function testInvokeAddsMcpRequestContextToExtra(): void
    {
        $requestStack = $this->createRequestStackWithMcpToken();
        $mcpRequestLogProcessor = new McpRequestLogProcessor($requestStack);

        $record = $mcpRequestLogProcessor(new LogRecord(
            datetime: new DateTimeImmutable(),
            channel: 'mcp',
            level: Level::Info,
            message: 'test',
        ));

        $this->assertSame(self::CLIENT_IP, $record->extra['client_ip']);
        $this->assertSame(self::ADMINISTRATOR_ID, $record->extra['administrator_id']);
        $this->assertSame(self::ADMINISTRATOR_USERNAME, $record->extra['administrator_username']);
    }

    public function testInvokeAddsCustomerAndAgentOfStorefrontMcpRequestToExtra(): void
    {
        $customerUserStub = $this->createStub(CustomerUser::class);
        $customerUserStub->method('getUuid')->willReturn(self::CUSTOMER_USER_UUID);
        $customerUserStub->method('getDomainId')->willReturn(self::DOMAIN_ID);

        $connectionStub = $this->createStub(CustomerUserMcpConnection::class);
        $connectionStub->method('getCustomerUser')->willReturn($customerUserStub);
        $connectionStub->method('getUuid')->willReturn(self::CONNECTION_UUID);
        $connectionStub->method('getClientId')->willReturn(self::CLIENT_ID);
        $connectionStub->method('getClientName')->willReturn(self::CLIENT_NAME);

        $request = Request::create('/customer-mcp', 'POST', server: ['REMOTE_ADDR' => self::CLIENT_IP]);
        $request->attributes->set(CustomerUserMcpTokenAuthenticator::REQUEST_ATTRIBUTE_CUSTOMER_USER_MCP_CONNECTION, $connectionStub);
        $requestStack = new RequestStack();
        $requestStack->push($request);

        $record = (new McpRequestLogProcessor($requestStack))(new LogRecord(
            datetime: new DateTimeImmutable(),
            channel: 'mcp',
            level: Level::Info,
            message: 'test',
        ));

        $this->assertSame([
            'client_ip' => self::CLIENT_IP,
            'customer_user_uuid' => self::CUSTOMER_USER_UUID,
            'domain_id' => self::DOMAIN_ID,
            'mcp_connection_uuid' => self::CONNECTION_UUID,
            'mcp_client_id' => self::CLIENT_ID,
            'mcp_client_name' => self::CLIENT_NAME,
        ], $record->extra);
    }

    private function createRequestStackWithMcpToken(): RequestStack
    {
        $administratorStub = $this->createStub(Administrator::class);
        $administratorStub
            ->method('getId')
            ->willReturn(self::ADMINISTRATOR_ID);
        $administratorStub
            ->method('getUsername')
            ->willReturn(self::ADMINISTRATOR_USERNAME);

        $administratorMcpTokenStub = $this->createStub(AdministratorMcpToken::class);
        $administratorMcpTokenStub
            ->method('getAdministrator')
            ->willReturn($administratorStub);

        $request = Request::create(self::MCP_PATH, 'POST', server: ['REMOTE_ADDR' => self::CLIENT_IP]);
        $request->attributes->set(McpTokenAuthenticator::REQUEST_ATTRIBUTE_ADMINISTRATOR_MCP_TOKEN, $administratorMcpTokenStub);

        $requestStack = new RequestStack();
        $requestStack->push($request);

        return $requestStack;
    }
}
