<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Authorization;

use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrontendApiBundle\Model\Resolver\AbstractQuery;
use Shopsys\McpBundle\Model\OAuth\McpOAuthClientRegistrationFacade;
use Shopsys\McpBundle\Model\Storefront\Authorization\Exception\McpNotEnabledUserError;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpSettingFacade;

class McpClientQuery extends AbstractQuery
{
    public function __construct(
        protected readonly Domain $domain,
        protected readonly StorefrontMcpSettingFacade $storefrontMcpSettingFacade,
        protected readonly McpOAuthClientRegistrationFacade $mcpOauthClientRegistrationFacade,
    ) {
    }

    /**
     * @return array{name: string, redirectUri: string}|null
     */
    public function mcpClientQuery(string $clientId, string $redirectUri): ?array
    {
        if (!$this->storefrontMcpSettingFacade->isEnabled($this->domain->getId())) {
            throw new McpNotEnabledUserError('MCP server is not enabled on this domain.');
        }

        $clientRegistration = $this->mcpOauthClientRegistrationFacade->findClientRegistrationByClientIdAndRedirectUri($clientId, $redirectUri);

        if ($clientRegistration === null) {
            return null;
        }

        return [
            'name' => $clientRegistration->clientName,
            'redirectUri' => $redirectUri,
        ];
    }
}
