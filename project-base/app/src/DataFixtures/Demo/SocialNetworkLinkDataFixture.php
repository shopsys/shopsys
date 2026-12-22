<?php

declare(strict_types=1);

namespace App\DataFixtures\Demo;

use Doctrine\Persistence\ObjectManager;
use Override;
use Shopsys\FrameworkBundle\Component\DataFixture\AbstractReferenceFixture;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLinkDataFactory;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLinkFacade;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkTypeEnum;

class SocialNetworkLinkDataFixture extends AbstractReferenceFixture
{
    private const array URLS_BY_SOCIAL_NETWORK_TYPE = [
        SocialNetworkTypeEnum::INSTAGRAM => 'https://example.com/demo-shop/instagram',
        SocialNetworkTypeEnum::FACEBOOK => 'https://example.com/demo-shop/facebook',
        SocialNetworkTypeEnum::YOUTUBE => 'https://example.com/demo-shop/youtube',
    ];

    public function __construct(
        private readonly SocialNetworkLinkFacade $socialNetworkLinkFacade,
        private readonly SocialNetworkLinkDataFactory $socialNetworkLinkDataFactory,
        private readonly Domain $domain,
    ) {
    }

    #[Override]
    public function load(ObjectManager $manager): void
    {
        $socialNetworkLinksData = [];

        foreach (self::URLS_BY_SOCIAL_NETWORK_TYPE as $type => $url) {
            $socialNetworkLinkData = $this->socialNetworkLinkDataFactory->create();
            $socialNetworkLinkData->type = $type;
            $socialNetworkLinkData->url = $url;

            $socialNetworkLinksData[] = $socialNetworkLinkData;
        }

        foreach ($this->domain->getAllIds() as $domainId) {
            $this->socialNetworkLinkFacade->saveForDomain($socialNetworkLinksData, $domainId);
        }
    }
}
