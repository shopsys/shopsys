<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SocialNetworkLink;

use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;

class SocialNetworkLinkRepository
{
    public function __construct(
        protected readonly EntityManagerInterface $em,
    ) {
    }

    /**
     * @return \Doctrine\ORM\EntityRepository<\Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLink>
     */
    protected function getRepository(): EntityRepository
    {
        return $this->em->getRepository(SocialNetworkLink::class);
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLink[]
     */
    public function getAllByDomainId(int $domainId): array
    {
        return $this->getRepository()->findBy(['domainId' => $domainId], ['position' => 'ASC']);
    }

    public function deleteAllByDomainId(int $domainId): void
    {
        $this->em->createQueryBuilder()
            ->delete(SocialNetworkLink::class, 'snl')
            ->where('snl.domainId = :domainId')
            ->setParameter('domainId', $domainId)
            ->getQuery()
            ->execute();
    }
}
