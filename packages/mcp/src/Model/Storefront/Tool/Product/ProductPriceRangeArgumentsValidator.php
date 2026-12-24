<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Product;

use Shopsys\FrameworkBundle\Component\Money\Money;

class ProductPriceRangeArgumentsValidator
{
    /**
     * @param array<string, mixed> $arguments
     */
    public function findPriceRangeError(array $arguments): ?string
    {
        if (!isset($arguments['minimalPrice'], $arguments['maximalPrice'])) {
            return null;
        }

        if (Money::create($arguments['minimalPrice'])->isGreaterThan(Money::create($arguments['maximalPrice']))) {
            return 'minimalPrice must not be greater than maximalPrice.';
        }

        return null;
    }
}
