<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SearchSynonym;

use Doctrine\ORM\EntityManagerInterface;
use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;
use Shopsys\FrameworkBundle\Model\SearchSynonym\Messenger\SearchSynonymsChangedMessageDispatcher;

class SearchSynonymGroupFacade
{
    public function __construct(
        protected readonly EntityManagerInterface $em,
        protected readonly SearchSynonymGroupRepository $searchSynonymGroupRepository,
        protected readonly SearchSynonymGroupFactory $searchSynonymGroupFactory,
        protected readonly SearchSynonymPhraseFactory $searchSynonymPhraseFactory,
        protected readonly SearchSynonymsChangedMessageDispatcher $searchSynonymsChangedMessageDispatcher,
    ) {
    }

    public function create(SearchSynonymGroupData $searchSynonymGroupData): SearchSynonymGroup
    {
        $searchSynonymGroup = $this->searchSynonymGroupFactory->create($searchSynonymGroupData);
        $this->refreshPhrases($searchSynonymGroup, $searchSynonymGroupData->phrases);

        $this->em->persist($searchSynonymGroup);
        $this->em->flush();

        $this->searchSynonymsChangedMessageDispatcher->dispatchSearchSynonymsChangedMessage($searchSynonymGroup->getDomainId());

        return $searchSynonymGroup;
    }

    public function edit(
        SearchSynonymGroup $searchSynonymGroup,
        SearchSynonymGroupData $searchSynonymGroupData,
    ): SearchSynonymGroup {
        $this->refreshPhrases($searchSynonymGroup, $searchSynonymGroupData->phrases);

        $this->em->flush();

        $this->searchSynonymsChangedMessageDispatcher->dispatchSearchSynonymsChangedMessage($searchSynonymGroup->getDomainId());

        return $searchSynonymGroup;
    }

    public function delete(int $searchSynonymGroupId): void
    {
        $searchSynonymGroup = $this->getById($searchSynonymGroupId);

        $domainId = $searchSynonymGroup->getDomainId();

        $this->em->remove($searchSynonymGroup);
        $this->em->flush();

        $this->searchSynonymsChangedMessageDispatcher->dispatchSearchSynonymsChangedMessage($domainId);
    }

    /**
     * Saves the result of an import at once, so the product index is migrated only once
     *
     * @param \Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupData[] $newSearchSynonymGroupsData
     * @param array<int, string[]> $phrasesToAddIndexedByGroupId
     */
    public function createAndExtendGroups(
        int $domainId,
        array $newSearchSynonymGroupsData,
        array $phrasesToAddIndexedByGroupId,
    ): void {
        $this->em->wrapInTransaction(function () use ($newSearchSynonymGroupsData, $phrasesToAddIndexedByGroupId): void {
            foreach ($newSearchSynonymGroupsData as $searchSynonymGroupData) {
                $searchSynonymGroup = $this->searchSynonymGroupFactory->create($searchSynonymGroupData);
                $this->refreshPhrases($searchSynonymGroup, $searchSynonymGroupData->phrases);
                $this->em->persist($searchSynonymGroup);
            }

            $searchSynonymGroupsIndexedById = $this->searchSynonymGroupRepository->getByIdsWithPhrasesIndexedById(array_keys($phrasesToAddIndexedByGroupId));

            foreach ($phrasesToAddIndexedByGroupId as $searchSynonymGroupId => $phrasesToAdd) {
                $searchSynonymGroup = $searchSynonymGroupsIndexedById[$searchSynonymGroupId];
                $this->refreshPhrases($searchSynonymGroup, [...$searchSynonymGroup->getPhraseValues(), ...$phrasesToAdd]);
            }
        });

        $this->searchSynonymsChangedMessageDispatcher->dispatchSearchSynonymsChangedMessage($domainId);
    }

    /**
     * Deletes all groups of the domain and creates the new ones at once, so the product index is migrated only once
     *
     * @param \Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupData[] $newSearchSynonymGroupsData
     */
    public function replaceGroups(int $domainId, array $newSearchSynonymGroupsData): void
    {
        $this->em->wrapInTransaction(function () use ($domainId, $newSearchSynonymGroupsData): void {
            $this->searchSynonymGroupRepository->deleteAllByDomainId($domainId);

            foreach ($newSearchSynonymGroupsData as $searchSynonymGroupData) {
                $searchSynonymGroup = $this->searchSynonymGroupFactory->create($searchSynonymGroupData);
                $this->refreshPhrases($searchSynonymGroup, $searchSynonymGroupData->phrases);
                $this->em->persist($searchSynonymGroup);
            }
        });

        $this->searchSynonymsChangedMessageDispatcher->dispatchSearchSynonymsChangedMessage($domainId);
    }

    public function getById(int $searchSynonymGroupId): SearchSynonymGroup
    {
        return $this->searchSynonymGroupRepository->getById($searchSynonymGroupId);
    }

    /**
     * @return array<int, string[]>
     */
    public function getPhrasesIndexedByGroupIdForDomain(int $domainId): array
    {
        return $this->searchSynonymGroupRepository->getPhrasesIndexedByGroupIdForDomain($domainId);
    }

    /**
     * @param int[] $searchSynonymGroupIds
     * @return array<int, string[]>
     */
    public function getPhrasesIndexedByGroupIds(array $searchSynonymGroupIds): array
    {
        return $this->searchSynonymGroupRepository->getPhrasesIndexedByGroupIds($searchSynonymGroupIds);
    }

    /**
     * @param string[] $normalizedPhrases
     * @return array<int, string[]> the used phrases indexed by ID of the group that uses them
     */
    public function getPhrasesUsedInOtherGroupsIndexedByGroupId(
        int $domainId,
        array $normalizedPhrases,
        ?int $excludedSearchSynonymGroupId,
    ): array {
        return $this->searchSynonymGroupRepository->getPhrasesUsedInOtherGroupsIndexedByGroupId($domainId, $normalizedPhrases, $excludedSearchSynonymGroupId);
    }

    /**
     * Keeps the phrases that stay in the group, so only the changed phrases are written
     *
     * @param string[] $phrases
     */
    protected function refreshPhrases(SearchSynonymGroup $searchSynonymGroup, array $phrases): void
    {
        $normalizedPhrases = ExtendedClassNameResolver::resolve(SearchSynonymPhraseHelper::class)::normalizePhrases($phrases);

        foreach ($searchSynonymGroup->getPhrases() as $searchSynonymPhrase) {
            if (!in_array($searchSynonymPhrase->getPhrase(), $normalizedPhrases, true)) {
                $searchSynonymGroup->removePhrase($searchSynonymPhrase);
            }
        }

        $newPhrases = array_diff($normalizedPhrases, $searchSynonymGroup->getPhraseValues());

        foreach ($newPhrases as $newPhrase) {
            $searchSynonymGroup->addPhrase($this->searchSynonymPhraseFactory->create($searchSynonymGroup, $newPhrase));
        }
    }
}
