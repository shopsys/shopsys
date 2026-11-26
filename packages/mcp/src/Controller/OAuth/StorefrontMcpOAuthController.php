<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Controller\OAuth;

use InvalidArgumentException;
use JsonException;
use Shopsys\FrameworkBundle\Component\ArrayUtils\ArrayHelper;
use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;
use Shopsys\FrameworkBundle\Component\Domain\Config\DomainConfig;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Model\Customer\User\CustomerUserFacade;
use Shopsys\McpBundle\Component\Routing\McpRouteName;
use Shopsys\McpBundle\Model\Customer\McpConnection\CustomerUserMcpConnectionFacade;
use Shopsys\McpBundle\Model\Customer\McpConnection\CustomerUserMcpIssuedTokens;
use Shopsys\McpBundle\Model\OAuth\McpOAuthAuthorizationCodeFacade;
use Shopsys\McpBundle\Model\OAuth\McpOAuthClientRegistrationFacade;
use Shopsys\McpBundle\Model\OAuth\McpOAuthPkceValidator;
use Shopsys\McpBundle\Model\OAuth\McpOAuthProtocol;
use Shopsys\McpBundle\Model\Storefront\OAuth\StorefrontMcpOAuthTokenRateLimiter;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpSettingFacade;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpUrlProvider;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\RateLimiter\RateLimit;
use Symfony\Component\Routing\Attribute\Route;

class StorefrontMcpOAuthController
{
    public function __construct(
        protected readonly Domain $domain,
        protected readonly StorefrontMcpUrlProvider $storefrontMcpUrlProvider,
        protected readonly StorefrontMcpSettingFacade $storefrontMcpSettingFacade,
        protected readonly McpOAuthClientRegistrationFacade $mcpOauthClientRegistrationFacade,
        protected readonly McpOAuthAuthorizationCodeFacade $mcpOauthAuthorizationCodeFacade,
        protected readonly McpOAuthPkceValidator $mcpOauthPkceValidator,
        protected readonly CustomerUserMcpConnectionFacade $customerUserMcpConnectionFacade,
        protected readonly CustomerUserFacade $customerUserFacade,
        protected readonly StorefrontMcpOAuthTokenRateLimiter $storefrontMcpOAuthTokenRateLimiter,
    ) {
    }

    #[Route(
        path: '/.well-known/oauth-protected-resource/{domainPostfix}customer-mcp',
        name: McpRouteName::STOREFRONT_MCP_OAUTH_PROTECTED_RESOURCE_METADATA,
        requirements: ['domainPostfix' => '([^/]+/)?'],
        defaults: ['domainPostfix' => ''],
        methods: [Request::METHOD_GET],
    )]
    public function protectedResourceMetadataAction(Request $request, string $domainPostfix): JsonResponse
    {
        $domainConfig = $this->getEnabledDomainConfigByWellKnownRequest($request, $domainPostfix);

        return new JsonResponse([
            'resource' => $this->storefrontMcpUrlProvider->getResourceUrl($domainConfig),
            'authorization_servers' => [$this->storefrontMcpUrlProvider->getResourceUrl($domainConfig)],
            'bearer_methods_supported' => ['header'],
            'resource_name' => $domainConfig->getName(),
        ]);
    }

    #[Route(
        path: '/.well-known/oauth-authorization-server/{domainPostfix}customer-mcp',
        name: McpRouteName::STOREFRONT_MCP_OAUTH_AUTHORIZATION_SERVER_METADATA,
        requirements: ['domainPostfix' => '([^/]+/)?'],
        defaults: ['domainPostfix' => ''],
        methods: [Request::METHOD_GET],
    )]
    public function authorizationServerMetadataAction(Request $request, string $domainPostfix): JsonResponse
    {
        $domainConfig = $this->getEnabledDomainConfigByWellKnownRequest($request, $domainPostfix);

        return new JsonResponse([
            'issuer' => $this->storefrontMcpUrlProvider->getResourceUrl($domainConfig),
            'authorization_endpoint' => $this->storefrontMcpUrlProvider->getAuthorizationUrl($domainConfig),
            'token_endpoint' => $this->storefrontMcpUrlProvider->getTokenUrl($domainConfig),
            'registration_endpoint' => $this->storefrontMcpUrlProvider->getRegistrationUrl($domainConfig),
            'response_types_supported' => [McpOAuthProtocol::RESPONSE_TYPE_CODE],
            'grant_types_supported' => [McpOAuthProtocol::GRANT_TYPE_AUTHORIZATION_CODE, McpOAuthProtocol::GRANT_TYPE_REFRESH_TOKEN],
            'token_endpoint_auth_methods_supported' => [McpOAuthProtocol::TOKEN_ENDPOINT_AUTH_METHOD_NONE],
            'code_challenge_methods_supported' => [McpOAuthProtocol::CODE_CHALLENGE_METHOD_S256],
        ]);
    }

    #[Route(path: '/customer-mcp/register', name: McpRouteName::STOREFRONT_MCP_OAUTH_REGISTER, methods: [Request::METHOD_POST])]
    public function registerAction(Request $request): JsonResponse
    {
        try {
            $payload = $request->toArray();
            $registration = $this->mcpOauthClientRegistrationFacade->registerClient(
                ExtendedClassNameResolver::resolve(ArrayHelper::class)::getArrayOrEmpty($payload, 'redirect_uris'),
                ExtendedClassNameResolver::resolve(ArrayHelper::class)::getStringOrNull($payload, 'client_name'),
            );
        } catch (JsonException|InvalidArgumentException $exception) {
            return $this->createErrorResponse('invalid_client_metadata', $exception->getMessage());
        }

        return new JsonResponse([
            'client_id' => $registration->clientId,
            'client_name' => $registration->clientName,
            'redirect_uris' => $registration->redirectUris,
            'grant_types' => [McpOAuthProtocol::GRANT_TYPE_AUTHORIZATION_CODE, McpOAuthProtocol::GRANT_TYPE_REFRESH_TOKEN],
            'response_types' => [McpOAuthProtocol::RESPONSE_TYPE_CODE],
            'token_endpoint_auth_method' => McpOAuthProtocol::TOKEN_ENDPOINT_AUTH_METHOD_NONE,
        ], Response::HTTP_CREATED);
    }

    #[Route(path: '/customer-mcp/token', name: McpRouteName::STOREFRONT_MCP_OAUTH_TOKEN, methods: [Request::METHOD_POST])]
    public function tokenAction(Request $request): JsonResponse
    {
        return match ($request->request->get('grant_type')) {
            McpOAuthProtocol::GRANT_TYPE_AUTHORIZATION_CODE => $this->exchangeAuthorizationCode($request),
            McpOAuthProtocol::GRANT_TYPE_REFRESH_TOKEN => $this->exchangeRefreshToken($request),
            default => $this->createErrorResponse('unsupported_grant_type', 'Only authorization_code and refresh_token grants are supported.'),
        };
    }

    protected function exchangeAuthorizationCode(Request $request): JsonResponse
    {
        $clientId = $request->request->getString('client_id');
        $redirectUri = $request->request->getString('redirect_uri');
        $clientRegistration = $this->mcpOauthClientRegistrationFacade->findClientRegistrationByClientIdAndRedirectUri($clientId, $redirectUri);

        if ($clientRegistration === null) {
            return $this->createErrorResponse('invalid_client', 'Unknown client_id or redirect_uri.');
        }

        $authorizationCodeData = $this->mcpOauthAuthorizationCodeFacade->consumeAuthorizationCode($request->request->getString('code'));

        if (
            $authorizationCodeData === null
            || $authorizationCodeData['audience'] !== $this->storefrontMcpUrlProvider->getResourceUrl($this->domain->getCurrentDomainConfig())
            || $authorizationCodeData['client_id'] !== $clientId
            || !$this->mcpOauthClientRegistrationFacade->isMatchingRedirectUri($authorizationCodeData['redirect_uri'], $redirectUri)
            || !$this->mcpOauthPkceValidator->isValidCodeVerifier($request->request->getString('code_verifier'), $authorizationCodeData['code_challenge'])
        ) {
            return $this->createErrorResponse('invalid_grant', 'The authorization code is invalid or expired.');
        }

        $customerUser = $this->customerUserFacade->getCustomerUserById($authorizationCodeData['user_id']);
        $exceededRateLimit = $this->storefrontMcpOAuthTokenRateLimiter->findExceededRateLimit($customerUser);

        if ($exceededRateLimit !== null) {
            return $this->createTooManyRequestsResponse($exceededRateLimit);
        }

        $issuedTokens = $this->customerUserMcpConnectionFacade->createConnection($customerUser, $clientId, $clientRegistration->clientName);

        return $this->createTokenResponse($issuedTokens);
    }

    protected function exchangeRefreshToken(Request $request): JsonResponse
    {
        $connection = $this->customerUserMcpConnectionFacade->findConnectionByRefreshToken(
            $request->request->getString('refresh_token'),
            $request->request->getString('client_id'),
        );

        if ($connection === null || $connection->getCustomerUser()->getDomainId() !== $this->domain->getId()) {
            return $this->createErrorResponse('invalid_grant', 'The refresh token is invalid or expired.');
        }

        $exceededRateLimit = $this->storefrontMcpOAuthTokenRateLimiter->findExceededRateLimit($connection->getCustomerUser());

        if ($exceededRateLimit !== null) {
            return $this->createTooManyRequestsResponse($exceededRateLimit);
        }

        return $this->createTokenResponse($this->customerUserMcpConnectionFacade->rotateTokens($connection));
    }

    protected function getEnabledDomainConfigByWellKnownRequest(Request $request, string $domainPostfix): DomainConfig
    {
        $domainConfig = $this->storefrontMcpUrlProvider->findDomainConfigByWellKnownRequest($request, $domainPostfix);

        if ($domainConfig === null || !$this->storefrontMcpSettingFacade->isEnabled($domainConfig->getId())) {
            throw new NotFoundHttpException('MCP server is not enabled on this domain.');
        }

        return $domainConfig;
    }

    protected function createTokenResponse(CustomerUserMcpIssuedTokens $issuedTokens): JsonResponse
    {
        return new JsonResponse([
            'access_token' => $issuedTokens->accessToken,
            'token_type' => McpOAuthProtocol::TOKEN_TYPE_BEARER,
            'expires_in' => $issuedTokens->accessTokenExpiresInSeconds,
            'refresh_token' => $issuedTokens->refreshToken,
        ], Response::HTTP_OK, ['Cache-Control' => 'no-store']);
    }

    protected function createTooManyRequestsResponse(RateLimit $rateLimit): JsonResponse
    {
        $retryAfterSeconds = max(1, $rateLimit->getRetryAfter()->getTimestamp() - time());

        return new JsonResponse([
            'error' => 'too_many_requests',
            'error_description' => sprintf('Too many token requests of the customer. Retry after %d seconds.', $retryAfterSeconds),
        ], Response::HTTP_TOO_MANY_REQUESTS, ['Retry-After' => (string)$retryAfterSeconds]);
    }

    protected function createErrorResponse(string $error, string $errorDescription): JsonResponse
    {
        return new JsonResponse([
            'error' => $error,
            'error_description' => $errorDescription,
        ], Response::HTTP_BAD_REQUEST);
    }
}
