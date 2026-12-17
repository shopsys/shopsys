<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Administrator\McpToken;

use DateTimeImmutable;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;
use Doctrine\ORM\QueryBuilder;
use Shopsys\FrameworkBundle\Model\Administrator\Administrator;

class AdministratorMcpTokenRepository
{
    public function __construct(
        protected readonly EntityManagerInterface $em,
    ) {
    }

    /**
     * @return \Doctrine\ORM\EntityRepository<\Shopsys\McpBundle\Model\Administrator\McpToken\AdministratorMcpToken>
     */
    protected function getAdministratorMcpTokenEntityRepository(): EntityRepository
    {
        return $this->em->getRepository(AdministratorMcpToken::class);
    }

    public function findActiveByIdAndAdministrator(
        Administrator $administrator,
        int $id,
        DateTimeImmutable $dateTime,
    ): ?AdministratorMcpToken {
        return $this->createActiveTokensByAdministratorQueryBuilder($administrator, $dateTime)
            ->andWhere('amt.id = :id')
            ->setParameter('id', $id)
            ->getQuery()
            ->getOneOrNullResult();
    }

    public function findActiveByPublicTokenId(
        string $publicTokenId,
        DateTimeImmutable $dateTime,
    ): ?AdministratorMcpToken {
        return $this->createActiveTokenQueryBuilder($dateTime)
            ->andWhere('amt.publicTokenId = :publicTokenId')
            ->setParameter('publicTokenId', $publicTokenId)
            ->setMaxResults(1)
            ->getQuery()
            ->getOneOrNullResult();
    }

    public function createActiveTokensByAdministratorQueryBuilder(
        Administrator $administrator,
        DateTimeImmutable $dateTime,
    ): QueryBuilder {
        return $this->createActiveTokenQueryBuilder($dateTime)
            ->andWhere('amt.administrator = :administrator')
            ->setParameter('administrator', $administrator);
    }

    public function createInactiveTokensByAdministratorQueryBuilder(
        Administrator $administrator,
        DateTimeImmutable $dateTime,
    ): QueryBuilder {
        return $this->getAdministratorMcpTokenEntityRepository()->createQueryBuilder('amt')
            ->where('amt.administrator = :administrator')
            ->andWhere('amt.revokedAt IS NOT NULL OR amt.expiresAt <= :dateTime')
            ->setParameter('administrator', $administrator)
            ->setParameter('dateTime', $dateTime);
    }

    protected function createActiveTokenQueryBuilder(DateTimeImmutable $dateTime): QueryBuilder
    {
        return $this->getAdministratorMcpTokenEntityRepository()->createQueryBuilder('amt')
            ->where('amt.revokedAt IS NULL')
            ->andWhere('amt.expiresAt > :dateTime')
            ->setParameter('dateTime', $dateTime);
    }
}
