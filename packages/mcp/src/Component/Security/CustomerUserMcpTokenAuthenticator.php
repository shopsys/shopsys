<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Component\Security;

use Override;
use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrontendApiBundle\Model\User\FrontendApiUserFactory;
use Shopsys\McpBundle\Component\Routing\McpRouteName;
use Shopsys\McpBundle\Model\Customer\McpConnection\CustomerUserMcpConnectionFacade;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpUrlProvider;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Security\Core\Authentication\Token\TokenInterface;
use Symfony\Component\Security\Core\Exception\AuthenticationException;
use Symfony\Component\Security\Core\Exception\CustomUserMessageAuthenticationException;
use Symfony\Component\Security\Http\Authenticator\AbstractAuthenticator;
use Symfony\Component\Security\Http\Authenticator\Passport\Badge\UserBadge;
use Symfony\Component\Security\Http\Authenticator\Passport\Passport;
use Symfony\Component\Security\Http\Authenticator\Passport\SelfValidatingPassport;
use Symfony\Component\Security\Http\EntryPoint\AuthenticationEntryPointInterface;

class CustomerUserMcpTokenAuthenticator extends AbstractAuthenticator implements AuthenticationEntryPointInterface
{
    public const string REQUEST_ATTRIBUTE_CUSTOMER_USER_MCP_CONNECTION = '_customer_user_mcp_connection';

    public function __construct(
        protected readonly CustomerUserMcpConnectionFacade $customerUserMcpConnectionFacade,
        protected readonly FrontendApiUserFactory $frontendApiUserFactory,
        protected readonly Domain $domain,
        protected readonly StorefrontMcpUrlProvider $storefrontMcpUrlProvider,
    ) {
    }

    #[Override]
    public function supports(Request $request): ?bool
    {
        return $request->attributes->get('_route') === McpRouteName::STOREFRONT_MCP_ENDPOINT;
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function authenticate(Request $request): Passport
    {
        $authorizationHeader = $request->headers->get(McpBearerToken::HEADER_AUTHORIZATION);
        $bearerTokenClassName = ExtendedClassNameResolver::resolve(McpBearerToken::class);

        if ($authorizationHeader === null || !$bearerTokenClassName::hasBearerScheme($authorizationHeader)) {
            throw new CustomUserMessageAuthenticationException('Authorization: Bearer token is required.');
        }

        $connection = $this->customerUserMcpConnectionFacade->findConnectionByAccessToken(
            $bearerTokenClassName::extractTokenString($authorizationHeader),
        );

        if ($connection === null || $connection->getCustomerUser()->getDomainId() !== $this->domain->getId()) {
            throw new CustomUserMessageAuthenticationException('Invalid or expired access token.');
        }

        $request->attributes->set(self::REQUEST_ATTRIBUTE_CUSTOMER_USER_MCP_CONNECTION, $connection);

        return new SelfValidatingPassport(
            new UserBadge(
                $connection->getCustomerUser()->getEmail(),
                fn () => $this->frontendApiUserFactory->createFromCustomerUser($connection->getCustomerUser(), $connection->getUuid()),
            ),
        );
    }

    #[Override]
    public function onAuthenticationSuccess(Request $request, TokenInterface $token, string $firewallName): ?Response
    {
        return null;
    }

    #[Override]
    public function onAuthenticationFailure(Request $request, AuthenticationException $exception): Response
    {
        return $this->createUnauthorizedResponse($exception->getMessageKey());
    }

    #[Override]
    public function start(Request $request, ?AuthenticationException $authException = null): Response
    {
        return $this->createUnauthorizedResponse('Authorization: Bearer token is required.');
    }

    protected function createUnauthorizedResponse(string $message): JsonResponse
    {
        return new JsonResponse(
            [
                'error' => [
                    'code' => 'mcp-unauthorized',
                    'message' => $message,
                ],
            ],
            Response::HTTP_UNAUTHORIZED,
            [
                'WWW-Authenticate' => sprintf(
                    'Bearer resource_metadata="%s"',
                    $this->storefrontMcpUrlProvider->getProtectedResourceMetadataUrl($this->domain->getCurrentDomainConfig()),
                ),
            ],
        );
    }
}
