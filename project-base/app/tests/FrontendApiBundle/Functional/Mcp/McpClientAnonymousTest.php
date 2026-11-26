<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\Mcp;

use Override;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\McpBundle\Model\OAuth\McpOAuthClientRegistrationFacade;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpSettingFacade;
use Tests\FrontendApiBundle\Test\GraphQlTestCase;

class McpClientAnonymousTest extends GraphQlTestCase
{
    protected const string REDIRECT_URI = 'http://localhost:33418/callback';

    /**
     * @inject
     */
    protected StorefrontMcpSettingFacade $storefrontMcpSettingFacade;

    /**
     * @inject
     */
    protected McpOAuthClientRegistrationFacade $mcpOauthClientRegistrationFacade;

    #[Override]
    protected function setUp(): void
    {
        parent::setUp();

        $this->storefrontMcpSettingFacade->setEnabled(true, Domain::FIRST_DOMAIN_ID);
    }

    public function testAnonymousUserCannotReadMcpClient(): void
    {
        $clientId = $this->mcpOauthClientRegistrationFacade->registerClient([self::REDIRECT_URI], 'Test agent')->clientId;

        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/McpClientQuery.graphql', [
            'clientId' => $clientId,
            'redirectUri' => self::REDIRECT_URI,
        ]);

        $this->assertNull($response['data']['mcpClient']);
        $this->assertResponseContainsArrayOfWarnings($response);
        $this->assertSame('access-denied', $this->getWarningsFromResponse($response)[0]['extensions']['userCode']);
    }
}
