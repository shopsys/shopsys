<?php

declare(strict_types=1);

namespace App\Model\User\FrontendApi;

use Shopsys\FrontendApiBundle\Model\User\FrontendApiUserFactory as BaseFrontendApiUserFactory;

/**
 * @method \Shopsys\FrontendApiBundle\Model\User\FrontendApiUser createFromCustomerUser(\App\Model\Customer\User\CustomerUser $customerUser, string $deviceId)
 */
class FrontendApiUserFactory extends BaseFrontendApiUserFactory
{
}
