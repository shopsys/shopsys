<?php

declare(strict_types=1);

namespace Tests\App\Functional\Controller\Front;

use App\DataFixtures\Demo\CustomerUserDataFixture;
use App\Model\Customer\User\CustomerUser;
use Override;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Model\Customer\User\CustomerUserRefreshTokenChainFacade;
use Shopsys\McpBundle\Model\OAuth\McpOAuthAuthorizationCodeFacade;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpSettingFacade;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpUrlProvider;
use Symfony\Component\HttpFoundation\Response;
use Tests\App\Test\ApplicationTestCase;

class StorefrontMcpOAuthTest extends ApplicationTestCase
{
    protected const string REDIRECT_URI = 'http://localhost:33418/callback';
    protected const string CODE_VERIFIER = 'dBjftJeZ4CVP-mJ92K9qpXkEUqRwgjbI3rG0JnjTFr8';
    protected const string S256_CODE_CHALLENGE = 'SkY9mWIqvOr4SC2zuezLd8bHktC7EH0WWqKCyBkiCVk';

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
    protected McpOAuthAuthorizationCodeFacade $mcpOauthAuthorizationCodeFacade;

    /**
     * @inject
     */
    protected CustomerUserRefreshTokenChainFacade $customerUserRefreshTokenChainFacade;

    #[Override]
    protected function setUp(): void
    {
        parent::setUp();

        $this->storefrontMcpSettingFacade->setEnabled(true, Domain::FIRST_DOMAIN_ID);
    }

    public function testCustomerExchangesAuthorizationCodeForTokensThatAuthenticateMcpRequests(): void
    {
        $this->assertSame(Response::HTTP_UNAUTHORIZED, $this->sendInitializeRequest(null));

        $tokens = $this->exchangeAuthorizationCode($this->createAuthorizationCode($this->getResourceUrl()));

        $this->assertSame(Response::HTTP_OK, $this->sendInitializeRequest($tokens['access_token']));
    }

    public function testRefreshTokenIsRotatedAndCanBeExchangedOnlyOnce(): void
    {
        $tokens = $this->exchangeAuthorizationCode($this->createAuthorizationCode($this->getResourceUrl()));

        $refreshedTokens = $this->requestToken([
            'grant_type' => 'refresh_token',
            'client_id' => $tokens['client_id'],
            'refresh_token' => $tokens['refresh_token'],
        ]);
        $reusedRefreshTokenResponse = $this->requestToken([
            'grant_type' => 'refresh_token',
            'client_id' => $tokens['client_id'],
            'refresh_token' => $tokens['refresh_token'],
        ]);

        $this->assertArrayHasKey('access_token', $refreshedTokens);
        $this->assertSame('invalid_grant', $reusedRefreshTokenResponse['error']);
        $this->assertSame(Response::HTTP_UNAUTHORIZED, $this->sendInitializeRequest($tokens['access_token']));
        $this->assertSame(Response::HTTP_OK, $this->sendInitializeRequest($refreshedTokens['access_token']));
    }

    public function testRefreshTokenCannotBeExchangedOnAnotherDomain(): void
    {
        $tokens = $this->exchangeAuthorizationCode($this->createAuthorizationCode($this->getResourceUrl()));
        $this->storefrontMcpSettingFacade->setEnabled(true, Domain::SECOND_DOMAIN_ID);
        $refreshTokenParameters = [
            'grant_type' => 'refresh_token',
            'client_id' => $tokens['client_id'],
            'refresh_token' => $tokens['refresh_token'],
        ];

        $this->domain->switchDomainById(Domain::SECOND_DOMAIN_ID);
        $anotherDomainResponse = $this->requestToken($refreshTokenParameters);
        $this->domain->switchDomainById(Domain::FIRST_DOMAIN_ID);
        $issuingDomainResponse = $this->requestToken($refreshTokenParameters);

        $this->assertSame('invalid_grant', $anotherDomainResponse['error']);
        $this->assertArrayHasKey('access_token', $issuingDomainResponse);
    }

    public function testAuthorizationCodeIssuedForAdministrationMcpIsRejected(): void
    {
        $tokenResponse = $this->requestTokenForAuthorizationCode(
            $this->createAuthorizationCode(McpOAuthAuthorizationCodeFacade::AUDIENCE_ADMINISTRATION),
        );

        $this->assertSame('invalid_grant', $tokenResponse['error']);
    }

    public function testSecurityChangeOfCustomerDisconnectsAgent(): void
    {
        $tokens = $this->exchangeAuthorizationCode($this->createAuthorizationCode($this->getResourceUrl()));
        $this->assertSame(Response::HTTP_OK, $this->sendInitializeRequest($tokens['access_token']));

        $this->customerUserRefreshTokenChainFacade->removeAllCustomerUserRefreshTokenChains($this->getCustomerUser());
        // the times are stored in whole seconds, clearing the entity manager compares them as they are compared in a new request
        $this->em->clear();

        $this->assertSame(Response::HTTP_UNAUTHORIZED, $this->sendInitializeRequest($tokens['access_token']));
    }

    public function testMcpIsNotAvailableOnDomainWhereItIsDisabled(): void
    {
        $tokens = $this->exchangeAuthorizationCode($this->createAuthorizationCode($this->getResourceUrl()));

        $this->storefrontMcpSettingFacade->setEnabled(false, Domain::FIRST_DOMAIN_ID);

        $this->assertSame(Response::HTTP_NOT_FOUND, $this->sendInitializeRequest($tokens['access_token']));
    }

    /**
     * @return array{client_id: string, authorization_code: string}
     */
    protected function createAuthorizationCode(string $audience): array
    {
        self::$client->post($this->storefrontMcpUrlProvider->getRegistrationUrl($this->domain->getCurrentDomainConfig()), [
            'redirect_uris' => [self::REDIRECT_URI],
            'client_name' => 'Test agent',
        ]);
        $clientId = self::$client->getResponseData()['client_id'];

        return [
            'client_id' => $clientId,
            'authorization_code' => $this->mcpOauthAuthorizationCodeFacade->createAuthorizationCode(
                $this->getCustomerUser()->getId(),
                $clientId,
                self::REDIRECT_URI,
                self::S256_CODE_CHALLENGE,
                $audience,
            ),
        ];
    }

    /**
     * @param array{client_id: string, authorization_code: string} $authorizationCode
     * @return array{client_id: string, access_token: string, refresh_token: string}
     */
    protected function exchangeAuthorizationCode(array $authorizationCode): array
    {
        $tokenResponse = $this->requestTokenForAuthorizationCode($authorizationCode);
        $this->assertArrayHasKey('access_token', $tokenResponse, json_encode($tokenResponse, JSON_THROW_ON_ERROR));

        return [
            'client_id' => $authorizationCode['client_id'],
            'access_token' => $tokenResponse['access_token'],
            'refresh_token' => $tokenResponse['refresh_token'],
        ];
    }

    /**
     * @param array{client_id: string, authorization_code: string} $authorizationCode
     * @return array<string, mixed>
     */
    protected function requestTokenForAuthorizationCode(array $authorizationCode): array
    {
        return $this->requestToken([
            'grant_type' => 'authorization_code',
            'client_id' => $authorizationCode['client_id'],
            'redirect_uri' => self::REDIRECT_URI,
            'code' => $authorizationCode['authorization_code'],
            'code_verifier' => self::CODE_VERIFIER,
        ]);
    }

    /**
     * @param array<string, string> $parameters
     * @return array<string, mixed>
     */
    protected function requestToken(array $parameters): array
    {
        self::$client->request(
            'POST',
            $this->storefrontMcpUrlProvider->getTokenUrl($this->domain->getCurrentDomainConfig()),
            $parameters,
            [],
            ['CONTENT_TYPE' => 'application/x-www-form-urlencoded'],
        );

        return self::$client->getResponseData();
    }

    protected function sendInitializeRequest(?string $accessToken): int
    {
        $headers = ['HTTP_ACCEPT' => 'application/json, text/event-stream'];

        if ($accessToken !== null) {
            $headers['HTTP_AUTHORIZATION'] = 'Bearer ' . $accessToken;
        }

        self::$client->post($this->getResourceUrl(), [
            'jsonrpc' => '2.0',
            'id' => 1,
            'method' => 'initialize',
            'params' => [
                'protocolVersion' => '2025-06-18',
                'capabilities' => [],
                'clientInfo' => ['name' => 'test', 'version' => '1'],
            ],
        ], $headers);

        return self::$client->getResponse()->getStatusCode();
    }

    protected function getResourceUrl(): string
    {
        return $this->storefrontMcpUrlProvider->getResourceUrl($this->domain->getCurrentDomainConfig());
    }

    protected function getCustomerUser(): CustomerUser
    {
        return $this->getReference(CustomerUserDataFixture::CUSTOMER_PREFIX . '1', CustomerUser::class);
    }
}
