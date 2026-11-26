<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Customer\McpConnection;

use DateTimeImmutable;

readonly class CustomerUserMcpConnectionTokens
{
    public function __construct(
        public string $accessTokenPublicId,
        public string $accessTokenSecretHash,
        public DateTimeImmutable $accessTokenExpiresAt,
        public string $refreshTokenPublicId,
        public string $refreshTokenSecretHash,
        public DateTimeImmutable $refreshTokenExpiresAt,
    ) {
    }
}
