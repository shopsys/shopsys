<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Customer\McpConnection;

readonly class CustomerUserMcpIssuedTokens
{
    public function __construct(
        public string $accessToken,
        public string $refreshToken,
        public int $accessTokenExpiresInSeconds,
    ) {
    }
}
