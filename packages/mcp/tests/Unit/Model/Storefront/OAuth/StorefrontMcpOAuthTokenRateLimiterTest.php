<?php

declare(strict_types=1);

namespace Tests\McpBundle\Unit\Model\Storefront\OAuth;

use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Model\Customer\User\CustomerUser;
use Shopsys\McpBundle\Model\Storefront\OAuth\StorefrontMcpOAuthTokenRateLimiter;
use Symfony\Component\RateLimiter\RateLimiterFactory;
use Symfony\Component\RateLimiter\Storage\InMemoryStorage;

class StorefrontMcpOAuthTokenRateLimiterTest extends TestCase
{
    protected const int TOKEN_REQUEST_LIMIT = 2;

    public function testTokenRequestsOfCustomerAreLimited(): void
    {
        $rateLimiter = $this->createRateLimiter();
        $customerUser = $this->createCustomerUser('0b6a5d3e-62f4-4f4c-9d8f-3c1d5a2b7e10');

        $exceededRateLimits = [
            $rateLimiter->findExceededRateLimit($customerUser),
            $rateLimiter->findExceededRateLimit($customerUser),
            $rateLimiter->findExceededRateLimit($customerUser),
        ];

        $this->assertNull($exceededRateLimits[0]);
        $this->assertNull($exceededRateLimits[1]);
        $this->assertSame(self::TOKEN_REQUEST_LIMIT, $exceededRateLimits[2]?->getLimit());
    }

    public function testCustomersAreLimitedSeparately(): void
    {
        $rateLimiter = $this->createRateLimiter();
        $customerUser = $this->createCustomerUser('0b6a5d3e-62f4-4f4c-9d8f-3c1d5a2b7e10');
        $rateLimiter->findExceededRateLimit($customerUser);
        $rateLimiter->findExceededRateLimit($customerUser);

        $exceededRateLimit = $rateLimiter->findExceededRateLimit($this->createCustomerUser('5d2c0f4e-7b1a-4c8e-9f3d-2a6b8c1e4f70'));

        $this->assertNull($exceededRateLimit);
    }

    protected function createRateLimiter(): StorefrontMcpOAuthTokenRateLimiter
    {
        return new StorefrontMcpOAuthTokenRateLimiter(new RateLimiterFactory(
            ['id' => 'token', 'policy' => 'fixed_window', 'limit' => self::TOKEN_REQUEST_LIMIT, 'interval' => '1 minute'],
            new InMemoryStorage(),
        ));
    }

    protected function createCustomerUser(string $uuid): CustomerUser
    {
        $customerUser = $this->createStub(CustomerUser::class);
        $customerUser->method('getUuid')->willReturn($uuid);

        return $customerUser;
    }
}
