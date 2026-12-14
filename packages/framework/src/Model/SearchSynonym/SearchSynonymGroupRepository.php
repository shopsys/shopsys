<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SearchSynonym;

use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;
use Doctrine\ORM\QueryBuilder;
use Shopsys\FrameworkBundle\Model\SearchSynonym\Exception\SearchSynonymGroupNotFoundException;

class SearchSynonymGroupRepository
{
    public function __construct(
        protected readonly EntityManagerInterface $em,
    ) {
    }

    protected function getSearchSynonymGroupRepository(): EntityRepository
    {
        return $this->em->getRepository(SearchSynonymGroup::class);
    }

    public function getById(int $searchSynonymGroupId): SearchSynonymGroup
    {
        $searchSynonymGroup = $this->getSearchSynonymGroupRepository()->find($searchSynonymGroupId);

        if ($searchSynonymGroup === null) {
            throw new SearchSynonymGroupNotFoundException('Search synonym group with ID ' . $searchSynonymGroupId . ' not found.');
        }

        return $searchSynonymGroup;
    }

    /**
     * @param int[] $searchSynonymGroupIds
     * @return \Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroup[] groups with their phrases loaded, indexed by ID
     */
    public function getByIdsWithPhrasesIndexedById(array $searchSynonymGroupIds): array
    {
        return $this->em->createQueryBuilder()
            ->select('ssg, ssp')
            ->from(SearchSynonymGroup::class, 'ssg', 'ssg.id')
            ->join('ssg.phrases', 'ssp')
            ->where('ssg.id IN (:searchSynonymGroupIds)')
            ->setParameter('searchSynonymGroupIds', $searchSynonymGroupIds)
            ->orderBy('ssp.id')
            ->getQuery()
            ->getResult();
    }

    /**
     * The phrases are deleted by the database cascade
     */
    public function deleteAllByDomainId(int $domainId): void
    {
        $this->em->createQueryBuilder()
            ->delete(SearchSynonymGroup::class, 'ssg')
            ->where('ssg.domainId = :domainId')
            ->setParameter('domainId', $domainId)
            ->getQuery()
            ->execute();
    }

    /**
     * @return array<int, string[]> phrases indexed by group ID, both ordered by ID so the result is stable
     */
    public function getPhrasesIndexedByGroupIdForDomain(int $domainId): array
    {
        $queryBuilder = $this->createPhrasesQueryBuilder()
            ->where('ssg.domainId = :domainId')
            ->setParameter('domainId', $domainId);

        return $this->indexPhrasesByGroupId($queryBuilder->getQuery()->getArrayResult());
    }

    /**
     * @param int[] $searchSynonymGroupIds
     * @return array<int, string[]> phrases indexed by group ID, both ordered by ID
     */
    public function getPhrasesIndexedByGroupIds(array $searchSynonymGroupIds): array
    {
        $queryBuilder = $this->createPhrasesQueryBuilder()
            ->where('ssg.id IN (:searchSynonymGroupIds)')
            ->setParameter('searchSynonymGroupIds', $searchSynonymGroupIds);

        return $this->indexPhrasesByGroupId($queryBuilder->getQuery()->getArrayResult());
    }

    protected function createPhrasesQueryBuilder(): QueryBuilder
    {
        return $this->em->createQueryBuilder()
            ->select('IDENTITY(ssp.searchSynonymGroup) AS groupId, ssp.phrase')
            ->from(SearchSynonymPhrase::class, 'ssp')
            ->join('ssp.searchSynonymGroup', 'ssg')
            ->orderBy('ssg.id')
            ->addOrderBy('ssp.id');
    }

    /**
     * @param array<int, array{groupId: int|string, phrase: string}> $rows
     * @return array<int, string[]>
     */
    protected function indexPhrasesByGroupId(array $rows): array
    {
        $phrasesIndexedByGroupId = [];

        foreach ($rows as $row) {
            $phrasesIndexedByGroupId[(int)$row['groupId']][] = $row['phrase'];
        }

        return $phrasesIndexedByGroupId;
    }

    /**
     * @param string[] $phrases normalized phrases
     * @return array<int, string[]> the used phrases indexed by ID of the group that uses them
     */
    public function getPhrasesUsedInOtherGroupsIndexedByGroupId(
        int $domainId,
        array $phrases,
        ?int $excludedSearchSynonymGroupId,
    ): array {
        if ($phrases === []) {
            return [];
        }

        $queryBuilder = $this->em->createQueryBuilder()
            ->select('IDENTITY(ssp.searchSynonymGroup) AS groupId, ssp.phrase')
            ->from(SearchSynonymPhrase::class, 'ssp')
            ->join('ssp.searchSynonymGroup', 'ssg')
            ->where('ssg.domainId = :domainId')
            ->andWhere('ssp.phrase IN (:phrases)')
            ->setParameter('domainId', $domainId)
            ->setParameter('phrases', $phrases)
            ->orderBy('ssg.id')
            ->addOrderBy('ssp.phrase');

        if ($excludedSearchSynonymGroupId !== null) {
            $queryBuilder
                ->andWhere('ssg.id != :excludedSearchSynonymGroupId')
                ->setParameter('excludedSearchSynonymGroupId', $excludedSearchSynonymGroupId);
        }

        return $this->indexPhrasesByGroupId($queryBuilder->getQuery()->getArrayResult());
    }
}
