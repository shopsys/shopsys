<?php

declare(strict_types=1);

namespace Tests\App\Test;

use App\Model\Customer\User\CustomerUser;
use Shopsys\McpBundle\Model\Customer\McpConnection\CustomerUserMcpConnectionFacade;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpSettingFacade;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpUrlProvider;

abstract class StorefrontMcpTestCase extends ApplicationTestCase
{
    /**
     * @inject
     */
    protected StorefrontMcpSettingFacade $storefrontMcpSettingFacade;

    /**
     * @inject
     */
    protected StorefrontMcpUrlProvider $storefrontMcpUrlProvider;

    /**
     * @inject
     */
    protected CustomerUserMcpConnectionFacade $customerUserMcpConnectionFacade;

    protected string $accessToken;

    protected ?string $sessionId = null;

    /**
     * Enables MCP on the current domain and connects an agent to the account of the customer
     */
    protected function connectAgent(CustomerUser $customerUser): void
    {
        $this->storefrontMcpSettingFacade->setEnabled(true, $this->domain->getId());
        $this->accessToken = $this->customerUserMcpConnectionFacade->createConnection($customerUser, 'test-client', 'Test agent')->accessToken;
    }

    /**
     * @param array<string, mixed> $arguments
     * @return array<string, mixed>
     */
    protected function callTool(string $name, array $arguments): array
    {
        $response = $this->callMcp('tools/call', [
            'name' => $name,
            'arguments' => (object)$arguments,
        ]);
        $this->assertArrayHasKey('result', $response, json_encode($response, JSON_THROW_ON_ERROR));

        return $response['result'];
    }

    /**
     * @param array<string, mixed> $result
     * @return array<string, mixed>
     */
    protected function getToolResultContent(array $result): array
    {
        return json_decode($result['content'][0]['text'], true, flags: JSON_THROW_ON_ERROR);
    }

    /**
     * @param array<string, mixed> $params
     * @return array<string, mixed>
     */
    protected function callMcp(string $method, array $params = []): array
    {
        if ($this->sessionId === null) {
            $this->sendMcpRequest('initialize', [
                'protocolVersion' => '2025-06-18',
                'capabilities' => (object)[],
                'clientInfo' => ['name' => 'test', 'version' => '1'],
            ]);
            $this->sessionId = self::$client->getResponse()->headers->get('Mcp-Session-Id');
        }

        return $this->sendMcpRequest($method, $params);
    }

    /**
     * @param array<string, mixed> $params
     * @return array<string, mixed>
     */
    protected function sendMcpRequest(string $method, array $params): array
    {
        $headers = [
            'HTTP_ACCEPT' => 'application/json, text/event-stream',
            'HTTP_AUTHORIZATION' => 'Bearer ' . $this->accessToken,
        ];

        if ($this->sessionId !== null) {
            $headers['HTTP_MCP_SESSION_ID'] = $this->sessionId;
        }

        self::$client->post($this->storefrontMcpUrlProvider->getResourceUrl($this->domain->getCurrentDomainConfig()), [
            'jsonrpc' => '2.0',
            'id' => 1,
            'method' => $method,
            'params' => (object)$params,
        ], $headers);

        return self::$client->getResponseData();
    }
}
