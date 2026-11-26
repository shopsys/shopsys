<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Authorization;

use Overblog\GraphQLBundle\Definition\Argument;
use Overblog\GraphQLBundle\Validator\InputValidator;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Model\Customer\User\CurrentCustomerUser;
use Shopsys\FrontendApiBundle\Model\Mutation\AbstractMutation;
use Shopsys\FrontendApiBundle\Model\User\FrontendApiUser;
use Shopsys\McpBundle\Model\OAuth\McpOAuthAuthorizationCodeFacade;
use Shopsys\McpBundle\Model\OAuth\McpOAuthClientRegistrationFacade;
use Shopsys\McpBundle\Model\OAuth\McpOAuthProtocol;
use Shopsys\McpBundle\Model\Storefront\Authorization\Exception\InvalidMcpAuthorizationRequestUserError;
use Shopsys\McpBundle\Model\Storefront\Authorization\Exception\McpAuthorizationByAdministratorUserError;
use Shopsys\McpBundle\Model\Storefront\Authorization\Exception\McpNotEnabledUserError;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpSettingFacade;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpUrlProvider;
use Symfony\Bundle\SecurityBundle\Security;

class AuthorizeMcpClientMutation extends AbstractMutation
{
    public function __construct(
        protected readonly Domain $domain,
        protected readonly Security $security,
        protected readonly CurrentCustomerUser $currentCustomerUser,
        protected readonly StorefrontMcpSettingFacade $storefrontMcpSettingFacade,
        protected readonly StorefrontMcpUrlProvider $storefrontMcpUrlProvider,
        protected readonly McpOAuthClientRegistrationFacade $mcpOauthClientRegistrationFacade,
        protected readonly McpOAuthAuthorizationCodeFacade $mcpOauthAuthorizationCodeFacade,
    ) {
    }

    public function authorizeMcpClientMutation(Argument $argument, InputValidator $validator): string
    {
        $validator->validate();
        $input = $argument['input'];

        if (!$this->storefrontMcpSettingFacade->isEnabled($this->domain->getId())) {
            throw new McpNotEnabledUserError('MCP server is not enabled on this domain.');
        }

        $user = $this->security->getUser();

        // an administrator logged in as the customer must not give an agent access that outlives the administrator's session
        if ($user instanceof FrontendApiUser && $user->getAdministratorUuid() !== null) {
            throw new McpAuthorizationByAdministratorUserError('An administrator logged in as the customer cannot connect an AI agent.');
        }

        if (
            $input['responseType'] !== McpOAuthProtocol::RESPONSE_TYPE_CODE
            || $input['codeChallengeMethod'] !== McpOAuthProtocol::CODE_CHALLENGE_METHOD_S256
            || $this->mcpOauthClientRegistrationFacade->findClientRegistrationByClientIdAndRedirectUri($input['clientId'], $input['redirectUri']) === null
        ) {
            throw new InvalidMcpAuthorizationRequestUserError('The authorization request is invalid.');
        }

        $authorizationCode = $this->mcpOauthAuthorizationCodeFacade->createAuthorizationCode(
            $this->currentCustomerUser->getCurrentCustomerUser()->getId(),
            $input['clientId'],
            $input['redirectUri'],
            $input['codeChallenge'],
            $this->storefrontMcpUrlProvider->getResourceUrl($this->domain->getCurrentDomainConfig()),
        );

        return $this->mcpOauthClientRegistrationFacade->createClientRedirectUri($input['redirectUri'], [
            'code' => $authorizationCode,
            'state' => $input['state'] ?? null,
        ]);
    }
}
