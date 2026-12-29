<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\OAuth;

use Shopsys\FrameworkBundle\Model\Customer\User\CustomerUser;
use Symfony\Component\RateLimiter\RateLimit;
use Symfony\Component\RateLimiter\RateLimiterFactoryInterface;

/**
 * Token requests are limited per customer, because AI agents of many customers share a few IP addresses
 */
class StorefrontMcpOAuthTokenRateLimiter
{
    public function __construct(
        protected readonly RateLimiterFactoryInterface $oauthTokenRateLimiter,
    ) {
    }

    /**
     * @return \Symfony\Component\RateLimiter\RateLimit|null the exceeded limit or null when the request is allowed
     */
    public function findExceededRateLimit(CustomerUser $customerUser): ?RateLimit
    {
        $rateLimit = $this->oauthTokenRateLimiter->create('storefront-oauth-token:customer:' . $customerUser->getUuid())->consume();

        return $rateLimit->isAccepted() ? null : $rateLimit;
    }
}
