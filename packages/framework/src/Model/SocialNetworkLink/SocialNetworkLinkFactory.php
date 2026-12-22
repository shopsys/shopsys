<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SocialNetworkLink;

use Shopsys\FrameworkBundle\Component\EntityExtension\EntityNameResolver;

class SocialNetworkLinkFactory
{
    public function __construct(
        protected readonly EntityNameResolver $entityNameResolver,
    ) {
    }

    public function create(
        int $domainId,
        SocialNetworkLinkData $socialNetworkLinkData,
        int $position,
    ): SocialNetworkLink {
        $entityClassName = $this->entityNameResolver->resolve(SocialNetworkLink::class);

        return new $entityClassName($domainId, $socialNetworkLinkData, $position);
    }
}
