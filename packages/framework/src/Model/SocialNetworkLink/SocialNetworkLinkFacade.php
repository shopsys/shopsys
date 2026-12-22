<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SocialNetworkLink;

use Doctrine\ORM\EntityManagerInterface;

class SocialNetworkLinkFacade
{
    public function __construct(
        protected readonly EntityManagerInterface $em,
        protected readonly SocialNetworkLinkRepository $socialNetworkLinkRepository,
        protected readonly SocialNetworkLinkFactory $socialNetworkLinkFactory,
    ) {
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLink[]
     */
    public function getAllByDomainId(int $domainId): array
    {
        return $this->socialNetworkLinkRepository->getAllByDomainId($domainId);
    }

    /**
     * The given links replace all links of the domain, their order becomes the display order
     *
     * @param \Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLinkData[] $socialNetworkLinksData
     */
    public function saveForDomain(array $socialNetworkLinksData, int $domainId): void
    {
        $this->socialNetworkLinkRepository->deleteAllByDomainId($domainId);

        foreach (array_values($socialNetworkLinksData) as $position => $socialNetworkLinkData) {
            $this->em->persist($this->socialNetworkLinkFactory->create($domainId, $socialNetworkLinkData, $position));
        }

        $this->em->flush();
    }
}
