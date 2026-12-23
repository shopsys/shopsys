<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Product\TopProduct;

use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;
use SortDirection;

class TopProductRepository
{
    protected EntityManagerInterface $em;

    public function __construct(
        EntityManagerInterface $entityManager,
    ) {
        $this->em = $entityManager;
    }

    protected function getTopProductRepository(): EntityRepository
    {
        return $this->em->getRepository(TopProduct::class);
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Product\TopProduct\TopProduct[]
     */
    public function getAll(int $domainId): array
    {
        return $this->getTopProductRepository()->findBy(['domainId' => $domainId], ['position' => SortDirection::Ascending]);
    }

    /**
     * @return int[]
     */
    public function getOrderedProductIdsForDomain(int $domainId): array
    {
        return $this->em->createQueryBuilder()
            ->select('IDENTITY(tp.product)')
            ->from(TopProduct::class, 'tp')
            ->where('tp.domainId = :domainId')
            ->setParameter('domainId', $domainId)
            ->orderBy('tp.position', SortDirection::Ascending)
            ->getQuery()
            ->getSingleColumnResult();
    }

    /**
     * @param int[] $productIds
     */
    public function hasAnyProduct(array $productIds): bool
    {
        $topProductCount = $this->em->createQueryBuilder()
            ->select('COUNT(tp.domainId)')
            ->from(TopProduct::class, 'tp')
            ->where('tp.product IN (:productIds)')
            ->setParameter('productIds', $productIds)
            ->getQuery()
            ->getSingleScalarResult();

        return $topProductCount > 0;
    }

    /**
     * @return array<int, int>
     */
    public function getTopProductPositionsIndexedByProductIdForDomain(int $domainId): array
    {
        $rows = $this->em->createQueryBuilder()
            ->select('IDENTITY(tp.product) AS productId', 'tp.position AS position')
            ->from(TopProduct::class, 'tp')
            ->andWhere('tp.domainId = :domainId')
            ->setParameter('domainId', $domainId)
            ->getQuery()
            ->getArrayResult();

        $positions = [];

        foreach ($rows as $row) {
            $positions[(int)$row['productId']] = $row['position'];
        }

        return $positions;
    }
}
