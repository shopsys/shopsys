<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\OAuth;

use InvalidArgumentException;
use JsonException;
use Shopsys\FrameworkBundle\Component\ArrayUtils\ArrayHelper;
use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;

class McpOAuthClientRegistrationResponseFactory
{
    public function __construct(
        protected readonly McpOAuthClientRegistrationFacade $mcpOauthClientRegistrationFacade,
    ) {
    }

    /**
     * @param array<string> $grantTypes
     */
    public function create(Request $request, array $grantTypes): JsonResponse
    {
        try {
            $payload = $request->toArray();
            $registration = $this->mcpOauthClientRegistrationFacade->registerClient(
                ExtendedClassNameResolver::resolve(ArrayHelper::class)::getArrayOrEmpty($payload, 'redirect_uris'),
                ExtendedClassNameResolver::resolve(ArrayHelper::class)::getStringOrNull($payload, 'client_name'),
            );
        } catch (JsonException|InvalidArgumentException $exception) {
            return new JsonResponse([
                'error' => 'invalid_client_metadata',
                'error_description' => $exception->getMessage(),
            ], Response::HTTP_BAD_REQUEST);
        }

        return new JsonResponse([
            'client_id' => $registration->clientId,
            'client_name' => $registration->clientName,
            'redirect_uris' => $registration->redirectUris,
            'grant_types' => $grantTypes,
            'response_types' => [McpOAuthProtocol::RESPONSE_TYPE_CODE],
            'token_endpoint_auth_method' => McpOAuthProtocol::TOKEN_ENDPOINT_AUTH_METHOD_NONE,
        ], Response::HTTP_CREATED);
    }
}
