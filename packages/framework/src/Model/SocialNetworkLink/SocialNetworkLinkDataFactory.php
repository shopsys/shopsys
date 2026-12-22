<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SocialNetworkLink;

class SocialNetworkLinkDataFactory
{
    protected function createInstance(): SocialNetworkLinkData
    {
        return new SocialNetworkLinkData();
    }

    public function create(): SocialNetworkLinkData
    {
        return $this->createInstance();
    }

    public function createFromSocialNetworkLink(SocialNetworkLink $socialNetworkLink): SocialNetworkLinkData
    {
        $socialNetworkLinkData = $this->createInstance();
        $socialNetworkLinkData->type = $socialNetworkLink->getType();
        $socialNetworkLinkData->name = $socialNetworkLink->getName();
        $socialNetworkLinkData->url = $socialNetworkLink->getUrl();

        return $socialNetworkLinkData;
    }
}
