<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Faq;

use Shopsys\FrameworkBundle\Component\EntityExtension\EntityNameResolver;

class FaqItemFactory
{
    public function __construct(protected readonly EntityNameResolver $entityNameResolver)
    {
    }

    public function create(FaqItemData $data): FaqItem
    {
        $entityClassName = $this->entityNameResolver->resolve(FaqItem::class);

        return new $entityClassName($data);
    }
}
