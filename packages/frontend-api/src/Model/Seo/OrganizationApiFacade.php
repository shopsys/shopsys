<?php

declare(strict_types=1);

namespace Shopsys\FrontendApiBundle\Model\Seo;

use Shopsys\FrameworkBundle\Model\Seo\OrganizationFacade;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLinkFacade;

class OrganizationApiFacade
{
    public function __construct(
        protected readonly OrganizationFacade $organizationFacade,
        protected readonly SocialNetworkLinkFacade $socialNetworkLinkFacade,
        protected readonly OrganizationQueryDtoFactory $organizationQueryDtoFactory,
    ) {
    }

    public function getOrganization(int $domainId): OrganizationQueryDto
    {
        return $this->organizationQueryDtoFactory->create(
            $this->organizationFacade->findByDomainId($domainId),
            $this->getSocialNetworkUrls($domainId),
        );
    }

    /**
     * Custom links can lead anywhere, so they do not have to be profiles of the organization
     *
     * @return string[]
     */
    protected function getSocialNetworkUrls(int $domainId): array
    {
        $socialNetworkUrls = [];

        foreach ($this->socialNetworkLinkFacade->getAllByDomainId($domainId) as $socialNetworkLink) {
            if (!$socialNetworkLink->isCustom()) {
                $socialNetworkUrls[] = $socialNetworkLink->getUrl();
            }
        }

        return $socialNetworkUrls;
    }
}
