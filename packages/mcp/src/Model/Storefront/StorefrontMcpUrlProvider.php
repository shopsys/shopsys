<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront;

use Shopsys\FrameworkBundle\Component\Domain\Config\DomainConfig;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Symfony\Component\HttpFoundation\Request;

class StorefrontMcpUrlProvider
{
    public const string ENDPOINT_PATH = '/customer-mcp';

    protected const string PROTECTED_RESOURCE_METADATA_PATH = '/.well-known/oauth-protected-resource';

    public function __construct(
        protected readonly Domain $domain,
    ) {
    }

    public function getResourceUrl(DomainConfig $domainConfig): string
    {
        return $domainConfig->getUrl() . self::ENDPOINT_PATH;
    }

    /**
     * RFC 9728 inserts the well-known path between the host and the path of the resource
     */
    public function getProtectedResourceMetadataUrl(DomainConfig $domainConfig): string
    {
        $urlParts = parse_url($domainConfig->getUrl());

        return $this->getSchemeAndHost($urlParts) . static::PROTECTED_RESOURCE_METADATA_PATH . ($urlParts['path'] ?? '') . self::ENDPOINT_PATH;
    }

    public function getAuthorizationUrl(DomainConfig $domainConfig): string
    {
        return $this->getResourceUrl($domainConfig) . '/authorize';
    }

    public function getRegistrationUrl(DomainConfig $domainConfig): string
    {
        return $this->getResourceUrl($domainConfig) . '/register';
    }

    public function getTokenUrl(DomainConfig $domainConfig): string
    {
        return $this->getResourceUrl($domainConfig) . '/token';
    }

    /**
     * Well-known documents are requested on the root of the host, so the domain is resolved from the path after the well-known prefix
     */
    public function findDomainConfigByWellKnownRequest(Request $request, string $domainPostfix): ?DomainConfig
    {
        foreach ($this->domain->getAll() as $domainConfig) {
            $urlParts = parse_url($domainConfig->getUrl());
            $hostWithPort = ($urlParts['host'] ?? '') . (isset($urlParts['port']) ? ':' . $urlParts['port'] : '');

            if ($hostWithPort === $request->getHttpHost() && trim($urlParts['path'] ?? '', '/') === trim($domainPostfix, '/')) {
                return $domainConfig;
            }
        }

        return null;
    }

    /**
     * @param array<string, int|string> $urlParts
     */
    protected function getSchemeAndHost(array $urlParts): string
    {
        return ($urlParts['scheme'] ?? 'https') . '://' . ($urlParts['host'] ?? '') . (isset($urlParts['port']) ? ':' . $urlParts['port'] : '');
    }
}
