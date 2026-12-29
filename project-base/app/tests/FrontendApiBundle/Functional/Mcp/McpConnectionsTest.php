<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\Mcp;

use App\DataFixtures\Demo\CustomerUserDataFixture;
use App\Model\Customer\User\CustomerUser;
use Override;
use Shopsys\McpBundle\Model\Customer\McpConnection\CustomerUserMcpConnectionFacade;
use Tests\FrontendApiBundle\Test\GraphQlWithLoginTestCase;

class McpConnectionsTest extends GraphQlWithLoginTestCase
{
    /**
     * @inject
     */
    protected CustomerUserMcpConnectionFacade $customerUserMcpConnectionFacade;

    protected CustomerUser $customerUser;

    #[Override]
    protected function setUp(): void
    {
        parent::setUp();

        $this->customerUser = $this->getReference(CustomerUserDataFixture::CUSTOMER_PREFIX . '1', CustomerUser::class);
    }

    public function testRevokedAgentLosesAccessAndDisappearsFromConnectedAgents(): void
    {
        $accessToken = $this->customerUserMcpConnectionFacade->createConnection($this->customerUser, 'test-client', 'Test agent')->accessToken;
        $connectedAgents = $this->getConnectedAgents();
        $this->assertSame('Test agent', $connectedAgents[0]['clientName']);

        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/RevokeMcpConnectionMutation.graphql', [
            'uuid' => $connectedAgents[0]['uuid'],
        ]);

        $this->assertTrue($response['data']['RevokeMcpConnection']);
        $this->assertNotContains($connectedAgents[0]['uuid'], array_column($this->getConnectedAgents(), 'uuid'));
        $this->assertNull($this->customerUserMcpConnectionFacade->findConnectionByAccessToken($accessToken));
    }

    public function testAgentOfAnotherCustomerCannotBeRevoked(): void
    {
        $anotherCustomerUser = $this->getReference(CustomerUserDataFixture::CUSTOMER_PREFIX . '2', CustomerUser::class);
        $accessToken = $this->customerUserMcpConnectionFacade->createConnection($anotherCustomerUser, 'test-client', 'Test agent')->accessToken;
        $connectionUuid = $this->customerUserMcpConnectionFacade->findConnectionByAccessToken($accessToken)?->getUuid();

        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/RevokeMcpConnectionMutation.graphql', [
            'uuid' => $connectionUuid,
        ]);

        $this->assertSame('mcp-connection-not-found', $this->getErrorsFromResponse($response)[0]['extensions']['userCode']);
        $this->assertNotNull($this->customerUserMcpConnectionFacade->findConnectionByAccessToken($accessToken));
    }

    /**
     * @return array<int, array{uuid: string, clientName: string, createdAt: string}>
     */
    protected function getConnectedAgents(): array
    {
        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/McpConnectionsQuery.graphql');

        return $this->getResponseDataForGraphQlType($response, 'mcpConnections');
    }
}
