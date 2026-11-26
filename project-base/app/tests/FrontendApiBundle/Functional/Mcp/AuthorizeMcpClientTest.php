<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\Mcp;

use Override;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\McpBundle\Model\OAuth\McpOAuthClientRegistrationFacade;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpSettingFacade;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpUrlProvider;
use Tests\FrontendApiBundle\Test\GraphQlWithLoginTestCase;

class AuthorizeMcpClientTest extends GraphQlWithLoginTestCase
{
    protected const string REDIRECT_URI = 'http://localhost:33418/callback';
    protected const string CODE_VERIFIER = 'dBjftJeZ4CVP-mJ92K9qpXkEUqRwgjbI3rG0JnjTFr8';
    protected const string S256_CODE_CHALLENGE = 'SkY9mWIqvOr4SC2zuezLd8bHktC7EH0WWqKCyBkiCVk';
    protected const string STATE = 'client-state-123';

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
    protected McpOAuthClientRegistrationFacade $mcpOauthClientRegistrationFacade;

    protected string $clientId;

    #[Override]
    protected function setUp(): void
    {
        parent::setUp();

        $this->storefrontMcpSettingFacade->setEnabled(true, Domain::FIRST_DOMAIN_ID);
        $this->clientId = $this->mcpOauthClientRegistrationFacade->registerClient([self::REDIRECT_URI], 'Test agent')->clientId;
    }

    public function testMcpClientShowsNameOfRegisteredClient(): void
    {
        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/McpClientQuery.graphql', [
            'clientId' => $this->clientId,
            'redirectUri' => self::REDIRECT_URI,
        ]);

        $this->assertSame(
            ['name' => 'Test agent', 'redirectUri' => self::REDIRECT_URI],
            $this->getResponseDataForGraphQlType($response, 'mcpClient'),
        );
    }

    public function testMcpClientIsNullForUnregisteredRedirectUri(): void
    {
        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/McpClientQuery.graphql', [
            'clientId' => $this->clientId,
            'redirectUri' => 'https://attacker.example.com/callback',
        ]);

        $this->assertNull($response['data']['mcpClient']);
    }

    public function testAuthorizedClientExchangesReturnedCodeForTokens(): void
    {
        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/AuthorizeMcpClientMutation.graphql', [
            'clientId' => $this->clientId,
            'redirectUri' => self::REDIRECT_URI,
            'codeChallenge' => self::S256_CODE_CHALLENGE,
            'codeChallengeMethod' => 'S256',
            'state' => self::STATE,
        ]);
        $redirectUri = $response['data']['AuthorizeMcpClient'];
        parse_str((string)parse_url($redirectUri, PHP_URL_QUERY), $redirectQuery);

        self::$client->request(
            'POST',
            $this->storefrontMcpUrlProvider->getTokenUrl($this->domain->getCurrentDomainConfig()),
            [
                'grant_type' => 'authorization_code',
                'client_id' => $this->clientId,
                'redirect_uri' => self::REDIRECT_URI,
                'code' => $redirectQuery['code'],
                'code_verifier' => self::CODE_VERIFIER,
            ],
            [],
            ['CONTENT_TYPE' => 'application/x-www-form-urlencoded'],
        );

        $this->assertStringStartsWith(self::REDIRECT_URI . '?', $redirectUri);
        $this->assertSame(self::STATE, $redirectQuery['state']);
        $this->assertArrayHasKey('access_token', self::$client->getResponseData());
    }

    public function testAuthorizationWithoutStateRedirectsWithCodeOnly(): void
    {
        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/AuthorizeMcpClientMutation.graphql', [
            'clientId' => $this->clientId,
            'redirectUri' => self::REDIRECT_URI,
            'codeChallenge' => self::S256_CODE_CHALLENGE,
            'codeChallengeMethod' => 'S256',
        ]);
        parse_str((string)parse_url($response['data']['AuthorizeMcpClient'], PHP_URL_QUERY), $redirectQuery);

        $this->assertSame(['code'], array_keys($redirectQuery));
    }

    public function testAuthorizationWithPlainCodeChallengeIsRejected(): void
    {
        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/AuthorizeMcpClientMutation.graphql', [
            'clientId' => $this->clientId,
            'redirectUri' => self::REDIRECT_URI,
            'codeChallenge' => self::CODE_VERIFIER,
            'codeChallengeMethod' => 'plain',
        ]);

        $this->assertUserError($response, 'invalid-mcp-authorization-request');
    }

    public function testAuthorizationIsRejectedOnDomainWithMcpDisabled(): void
    {
        $this->storefrontMcpSettingFacade->setEnabled(false, Domain::FIRST_DOMAIN_ID);

        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/AuthorizeMcpClientMutation.graphql', [
            'clientId' => $this->clientId,
            'redirectUri' => self::REDIRECT_URI,
            'codeChallenge' => self::S256_CODE_CHALLENGE,
            'codeChallengeMethod' => 'S256',
        ]);

        $this->assertUserError($response, 'mcp-not-enabled');
    }
}
