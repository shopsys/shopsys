<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool;

use Shopsys\FrontendApiBundle\Component\HttpFoundation\RateLimiterKeyProvider;
use Symfony\Component\RateLimiter\RateLimit;
use Symfony\Component\RateLimiter\RateLimiterFactoryInterface;

/**
 * Tool calls are limited per customer, because agents of many customers share a few IP addresses
 */
class StorefrontMcpToolCallRateLimiter
{
    public function __construct(
        protected readonly RateLimiterFactoryInterface $toolCallPerMinuteRateLimiter,
        protected readonly RateLimiterFactoryInterface $toolCallPerDayRateLimiter,
        protected readonly RateLimiterFactoryInterface $writeToolCallPerMinuteRateLimiter,
        protected readonly RateLimiterKeyProvider $rateLimiterKeyProvider,
    ) {
    }

    /**
     * @return \Symfony\Component\RateLimiter\RateLimit|null the exceeded limit or null when the call is allowed
     */
    public function findExceededRateLimit(StorefrontMcpToolInterface $storefrontMcpTool): ?RateLimit
    {
        $rateLimiterFactories = [$this->toolCallPerMinuteRateLimiter, $this->toolCallPerDayRateLimiter];

        if (!$storefrontMcpTool->isReadOnly()) {
            $rateLimiterFactories[] = $this->writeToolCallPerMinuteRateLimiter;
        }

        $key = $this->rateLimiterKeyProvider->getKey();

        foreach ($rateLimiterFactories as $rateLimiterFactory) {
            $rateLimit = $rateLimiterFactory->create($key)->consume();

            if (!$rateLimit->isAccepted()) {
                return $rateLimit;
            }
        }

        return null;
    }
}
