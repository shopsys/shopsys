<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Controller\OAuth;

use Shopsys\McpBundle\Component\Routing\McpRouteName;
use Shopsys\McpBundle\Model\OAuth\McpOAuthClientRegistrationResponseFactory;
use Shopsys\McpBundle\Model\OAuth\McpOAuthProtocol;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

class McpOAuthClientRegistrationController
{
    public function __construct(
        protected readonly McpOAuthClientRegistrationResponseFactory $mcpOauthClientRegistrationResponseFactory,
    ) {
    }

    #[Route(path: '/mcp/oauth/register', name: McpRouteName::MCP_OAUTH_REGISTER, methods: [Request::METHOD_POST])]
    public function registerAction(Request $request): JsonResponse
    {
        return $this->mcpOauthClientRegistrationResponseFactory->create($request, [McpOAuthProtocol::GRANT_TYPE_AUTHORIZATION_CODE]);
    }
}
