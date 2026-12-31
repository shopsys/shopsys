<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Product\TopProduct;

class PromotedProductsChangedMessage
{
    public function __construct(public readonly int $domainId)
    {
    }
}
