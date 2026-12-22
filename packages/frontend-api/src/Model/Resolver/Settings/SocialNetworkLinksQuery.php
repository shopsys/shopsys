<?php

declare(strict_types=1);

namespace Shopsys\FrontendApiBundle\Model\Resolver\Settings;

use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLink;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLinkFacade;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkTypeEnum;
use Shopsys\FrontendApiBundle\Model\Resolver\AbstractQuery;

class SocialNetworkLinksQuery extends AbstractQuery
{
    public function __construct(
        protected readonly Domain $domain,
        protected readonly SocialNetworkLinkFacade $socialNetworkLinkFacade,
        protected readonly SocialNetworkTypeEnum $socialNetworkTypeEnum,
    ) {
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLink[]
     */
    public function socialNetworkLinksQuery(): array
    {
        return $this->socialNetworkLinkFacade->getAllByDomainId($this->domain->getId());
    }

    public function socialNetworkLinkNameQuery(SocialNetworkLink $socialNetworkLink): string
    {
        return $socialNetworkLink->getName() ?? $this->socialNetworkTypeEnum->getLabelsIndexedByCases()[$socialNetworkLink->getType()];
    }
}
