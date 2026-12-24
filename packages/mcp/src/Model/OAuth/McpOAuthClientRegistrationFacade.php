<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\OAuth;

use InvalidArgumentException;
use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;
use Symfony\Component\HttpFoundation\IpUtils;
use Uri\WhatWg\Url;

class McpOAuthClientRegistrationFacade
{
    protected const string DEFAULT_CLIENT_NAME = 'Unknown MCP client';

    public function __construct(
        protected readonly McpOAuthClientRegistrationStorage $mcpOAuthClientRegistrationStorage,
    ) {
    }

    /**
     * @param array<string> $redirectUris
     */
    public function registerClient(array $redirectUris, ?string $clientName): McpOAuthClientRegistrationData
    {
        $normalizedRedirectUris = $this->normalizeAndValidateRedirectUris($redirectUris);
        $registrationData = ExtendedClassNameResolver::resolve(McpOAuthClientRegistrationData::class)::createFromArray([
            'client_id' => bin2hex(random_bytes(16)),
            'client_name' => $this->normalizeAndValidateClientName($clientName),
            'redirect_uris' => $normalizedRedirectUris,
        ]);
        $this->mcpOAuthClientRegistrationStorage->save($registrationData);

        return $registrationData;
    }

    public function findClientRegistrationDataByClientId(string $clientId): ?McpOAuthClientRegistrationData
    {
        return $this->mcpOAuthClientRegistrationStorage->findByClientId($clientId);
    }

    public function findClientRegistrationByClientIdAndRedirectUri(
        ?string $clientId,
        ?string $redirectUri,
    ): ?McpOAuthClientRegistrationData {
        if ($clientId === null || $redirectUri === null) {
            return null;
        }

        $clientRegistrationData = $this->findClientRegistrationDataByClientId($clientId);

        if ($clientRegistrationData === null || !$this->hasMatchingRedirectUri($clientRegistrationData, $redirectUri)) {
            return null;
        }

        return $clientRegistrationData;
    }

    public function hasMatchingRedirectUri(
        McpOAuthClientRegistrationData $clientRegistrationData,
        string $redirectUri,
    ): bool {
        foreach ($clientRegistrationData->redirectUris as $registeredRedirectUri) {
            if ($this->isMatchingRedirectUri($registeredRedirectUri, $redirectUri)) {
                return true;
            }
        }

        return false;
    }

    public function isMatchingRedirectUri(string $expectedRedirectUri, string $redirectUri): bool
    {
        if (!$this->isValidRedirectUri($redirectUri)) {
            return false;
        }

        if ($expectedRedirectUri === $redirectUri) {
            return true;
        }

        $expectedRedirectUriParts = parse_url($expectedRedirectUri);
        $redirectUriParts = parse_url($redirectUri);

        if ($expectedRedirectUriParts === false || $redirectUriParts === false) {
            return false;
        }

        if (!$this->isAllowedLoopbackHttpRedirectUri($expectedRedirectUriParts)) {
            return false;
        }

        if (!$this->isAllowedLoopbackHttpRedirectUri($redirectUriParts)) {
            return false;
        }

        return $this->hasMatchingRedirectUriComponents($expectedRedirectUriParts, $redirectUriParts);
    }

    public function isLoopbackRedirectUri(string $redirectUri): bool
    {
        $host = parse_url($redirectUri, PHP_URL_HOST);

        return is_string($host) && $this->isAllowedLoopbackHost($host);
    }

    /**
     * @param array<string, string|null> $query
     */
    public function createClientRedirectUri(string $redirectUri, array $query): string
    {
        $filteredQuery = array_filter($query, static fn (?string $value): bool => $value !== null);
        $separator = str_contains($redirectUri, '?') ? '&' : '?';

        return $redirectUri . $separator . http_build_query($filteredQuery);
    }

    /**
     * @param array<string> $redirectUris
     * @return array<string>
     */
    protected function normalizeAndValidateRedirectUris(array $redirectUris): array
    {
        if ($redirectUris === []) {
            throw new InvalidArgumentException('At least one redirect URI is required.');
        }

        if (count($redirectUris) > McpOAuthClientRegistrationData::REDIRECT_URIS_MAX_COUNT) {
            throw new InvalidArgumentException(sprintf('At most %d redirect URIs are allowed.', McpOAuthClientRegistrationData::REDIRECT_URIS_MAX_COUNT));
        }

        $normalizedRedirectUris = [];

        foreach ($redirectUris as $redirectUri) {
            if (!is_string($redirectUri) || $redirectUri === '') {
                throw new InvalidArgumentException('Redirect URIs must be non-empty strings.');
            }

            if (strlen($redirectUri) > McpOAuthClientRegistrationData::REDIRECT_URI_MAX_LENGTH) {
                throw new InvalidArgumentException(sprintf('Redirect URIs must not be longer than %d characters.', McpOAuthClientRegistrationData::REDIRECT_URI_MAX_LENGTH));
            }

            if (!$this->isValidRedirectUri($redirectUri)) {
                throw new InvalidArgumentException('Redirect URIs must be valid HTTPS or localhost HTTP URLs without user information and fragment.');
            }

            $normalizedRedirectUris[] = $redirectUri;
        }

        return array_values(array_unique($normalizedRedirectUris));
    }

    protected function normalizeAndValidateClientName(?string $clientName): string
    {
        $normalizedClientName = (string)preg_replace('/[\p{Cc}\p{Cf}]/u', '', $clientName ?? '');

        if ($normalizedClientName === '') {
            return self::DEFAULT_CLIENT_NAME;
        }

        if (mb_strlen($normalizedClientName) > McpOAuthClientRegistrationData::CLIENT_NAME_MAX_LENGTH) {
            return mb_substr($normalizedClientName, 0, McpOAuthClientRegistrationData::CLIENT_NAME_MAX_LENGTH);
        }

        return $normalizedClientName;
    }

    /**
     * @param array<string, int|string> $redirectUriParts
     */
    protected function isAllowedLoopbackHttpRedirectUri(array $redirectUriParts): bool
    {
        return ($redirectUriParts['scheme'] ?? null) === 'http'
            && $this->isAllowedLoopbackHost($redirectUriParts['host'] ?? null);
    }

    /**
     * @param array<string, int|string> $expectedRedirectUriParts
     * @param array<string, int|string> $redirectUriParts
     */
    protected function hasMatchingRedirectUriComponents(array $expectedRedirectUriParts, array $redirectUriParts): bool
    {
        foreach (['path', 'query', 'fragment', 'user', 'pass'] as $component) {
            if (($expectedRedirectUriParts[$component] ?? '') !== ($redirectUriParts[$component] ?? '')) {
                return false;
            }
        }

        return true;
    }

    protected function isValidRedirectUri(string $redirectUri): bool
    {
        $redirectUrl = Url::parse($redirectUri, null, $validationErrors);

        if ($redirectUrl === null || $validationErrors !== [] || $redirectUrl->getFragment() !== null) {
            return false;
        }

        $host = $redirectUrl->getAsciiHost();

        if ($host === null || strtolower((string)parse_url($redirectUri, PHP_URL_HOST)) !== $host) {
            return false;
        }

        return $redirectUrl->getScheme() === 'https'
            || ($redirectUrl->getScheme() === 'http' && $this->isAllowedLoopbackHost($host));
    }

    protected function isAllowedLoopbackHost(?string $host): bool
    {
        if ($host === null) {
            return false;
        }

        $normalizedHost = trim($host, '[]');

        return $normalizedHost === 'localhost'
            || IpUtils::checkIp($normalizedHost, '127.0.0.0/8')
            || $normalizedHost === '::1';
    }
}
