<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\OAuth;

use Psr\Cache\CacheItemPoolInterface;

class McpOAuthAuthorizationCodeFacade
{
    public const string AUDIENCE_ADMINISTRATION = 'administration';

    protected const int AUTHORIZATION_CODE_TTL_SECONDS = 300;
    protected const string CACHE_KEY_PREFIX = 'mcp_oauth_code_';

    public function __construct(
        protected readonly CacheItemPoolInterface $cacheItemPool,
    ) {
    }

    public function createAuthorizationCode(
        int $userId,
        string $clientId,
        string $redirectUri,
        string $codeChallenge,
        string $audience,
    ): string {
        $authorizationCode = bin2hex(random_bytes(32));
        $cacheItem = $this->cacheItemPool->getItem($this->getCacheKey($authorizationCode));
        $cacheItem->set([
            'user_id' => $userId,
            'client_id' => $clientId,
            'redirect_uri' => $redirectUri,
            'code_challenge' => $codeChallenge,
            'audience' => $audience,
        ]);
        $cacheItem->expiresAfter(self::AUTHORIZATION_CODE_TTL_SECONDS);
        $this->cacheItemPool->save($cacheItem);

        return $authorizationCode;
    }

    /**
     * The audience identifies the MCP server the code was issued for, so a code issued by one server cannot be exchanged at another one
     *
     * @return array{user_id: int, client_id: string, redirect_uri: string, code_challenge: string, audience: string}|null
     */
    public function consumeAuthorizationCode(string $authorizationCode): ?array
    {
        if (preg_match('/^[a-f0-9]{64}$/', $authorizationCode) !== 1) {
            return null;
        }

        $cacheItem = $this->cacheItemPool->getItem($this->getCacheKey($authorizationCode));

        if (!$cacheItem->isHit()) {
            return null;
        }

        /** @var array{user_id: int, client_id: string, redirect_uri: string, code_challenge: string, audience: string} $authorizationCodeData */
        $authorizationCodeData = $cacheItem->get();
        $this->cacheItemPool->deleteItem($this->getCacheKey($authorizationCode));

        return $authorizationCodeData;
    }

    protected function getCacheKey(string $authorizationCode): string
    {
        return self::CACHE_KEY_PREFIX . $authorizationCode;
    }
}
