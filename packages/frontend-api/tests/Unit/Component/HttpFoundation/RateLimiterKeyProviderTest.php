<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Unit\Component\HttpFoundation;

use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Model\Customer\User\CurrentCustomerUser;
use Shopsys\FrameworkBundle\Model\Customer\User\CustomerUser;
use Shopsys\FrontendApiBundle\Component\HttpFoundation\ClientIpProvider;
use Shopsys\FrontendApiBundle\Component\HttpFoundation\RateLimiterKeyProvider;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;

class RateLimiterKeyProviderTest extends TestCase
{
    protected const string CLIENT_IP = '203.0.113.10';
    protected const string CUSTOMER_USER_UUID = '0b6a5d3e-62f4-4f4c-9d8f-3c1d5a2b7e10';

    public function testLoggedInCustomerIsLimitedByCustomerInsteadOfIp(): void
    {
        $customerUser = $this->createStub(CustomerUser::class);
        $customerUser->method('getUuid')->willReturn(self::CUSTOMER_USER_UUID);

        $rateLimiterKeyProvider = $this->createRateLimiterKeyProvider($customerUser);

        $this->assertSame('customer:' . self::CUSTOMER_USER_UUID, $rateLimiterKeyProvider->getKey());
    }

    public function testAnonymousRequestIsLimitedByIp(): void
    {
        $rateLimiterKeyProvider = $this->createRateLimiterKeyProvider(null);

        $this->assertSame('ip:' . self::CLIENT_IP, $rateLimiterKeyProvider->getKey());
    }

    protected function createRateLimiterKeyProvider(?CustomerUser $customerUser): RateLimiterKeyProvider
    {
        $currentCustomerUser = $this->createStub(CurrentCustomerUser::class);
        $currentCustomerUser->method('findCurrentCustomerUser')->willReturn($customerUser);

        $requestStack = new RequestStack();
        $requestStack->push(Request::create('/graphql/', server: ['REMOTE_ADDR' => self::CLIENT_IP]));

        return new RateLimiterKeyProvider($currentCustomerUser, new ClientIpProvider($requestStack));
    }
}
