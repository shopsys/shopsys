<?php

declare(strict_types=1);

namespace Shopsys\FrontendApiBundle\Component\HttpFoundation;

use Shopsys\FrameworkBundle\Model\Customer\User\CurrentCustomerUser;

class RateLimiterKeyProvider
{
    public function __construct(
        protected readonly CurrentCustomerUser $currentCustomerUser,
        protected readonly ClientIpProvider $clientIpProvider,
    ) {
    }

    /**
     * Logged-in customers are limited on their own, because AI agents send requests of many customers from a few shared IP addresses
     */
    public function getKey(): string
    {
        $customerUser = $this->currentCustomerUser->findCurrentCustomerUser();

        if ($customerUser !== null) {
            return 'customer:' . $customerUser->getUuid();
        }

        return 'ip:' . $this->clientIpProvider->getClientIp();
    }
}
