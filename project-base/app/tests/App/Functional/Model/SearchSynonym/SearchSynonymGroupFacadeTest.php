<?php

declare(strict_types=1);

namespace Tests\App\Functional\Model\SearchSynonym;

use PHPUnit\Framework\Attributes\Group;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Form\Constraints\UniqueSearchSynonymPhrases;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroup;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupDataFactory;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupFacade;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymPhrase;
use Symfony\Component\Validator\Validator\ValidatorInterface;
use Tests\App\Test\TransactionFunctionalTestCase;

class SearchSynonymGroupFacadeTest extends TransactionFunctionalTestCase
{
    /**
     * @inject
     */
    private SearchSynonymGroupFacade $searchSynonymGroupFacade;

    /**
     * @inject
     */
    private SearchSynonymGroupDataFactory $searchSynonymGroupDataFactory;

    /**
     * @inject
     */
    private ValidatorInterface $validator;

    public function testEditKeepsUnchangedPhrasesAndReplacesTheOthers(): void
    {
        $searchSynonymGroup = $this->createSearchSynonymGroup(Domain::FIRST_DOMAIN_ID, ['lednička', 'chladnička']);
        $keptPhraseId = $searchSynonymGroup->getPhrases()[0]->getId();

        $searchSynonymGroupData = $this->searchSynonymGroupDataFactory->createFromSearchSynonymGroup($searchSynonymGroup);
        $searchSynonymGroupData->phrases = ['lednička', 'chladicí box'];
        $this->searchSynonymGroupFacade->edit($searchSynonymGroup, $searchSynonymGroupData);
        $this->em->clear();

        $storedSearchSynonymGroup = $this->searchSynonymGroupFacade->getById($searchSynonymGroup->getId());

        $this->assertSame(['lednička', 'chladicí box'], $storedSearchSynonymGroup->getPhraseValues());
        $this->assertSame($keptPhraseId, $storedSearchSynonymGroup->getPhrases()[0]->getId());
        $this->assertSame(2, $this->em->getRepository(SearchSynonymPhrase::class)->count(['searchSynonymGroup' => $searchSynonymGroup->getId()]));
    }

    public function testPhraseUsedInAnotherGroupOnTheSameDomainIsInvalid(): void
    {
        $searchSynonymGroup = $this->createSearchSynonymGroup(Domain::FIRST_DOMAIN_ID, ['lednička', 'chladnička']);

        $searchSynonymGroupData = $this->searchSynonymGroupDataFactory->create();
        $searchSynonymGroupData->domainId = Domain::FIRST_DOMAIN_ID;
        $searchSynonymGroupData->phrases = ['LEDNIČKA', 'lednice'];

        $violations = $this->validator->validate($searchSynonymGroupData, new UniqueSearchSynonymPhrases());

        $this->assertCount(1, $violations);
        $this->assertSame('phrases', $violations[0]->getPropertyPath());
        $this->assertStringContainsString('"lednička"', (string)$violations[0]->getMessage());
        $this->assertSame($searchSynonymGroup->getId(), $violations[0]->getCause());
    }

    public function testEditedGroupDoesNotConflictWithItsOwnPhrases(): void
    {
        $searchSynonymGroup = $this->createSearchSynonymGroup(Domain::FIRST_DOMAIN_ID, ['lednička', 'chladnička']);

        $searchSynonymGroupData = $this->searchSynonymGroupDataFactory->createFromSearchSynonymGroup($searchSynonymGroup);
        $searchSynonymGroupData->phrases[] = 'lednice';

        $violations = $this->validator->validate($searchSynonymGroupData, new UniqueSearchSynonymPhrases(searchSynonymGroup: $searchSynonymGroup));

        $this->assertCount(0, $violations);
    }

    #[Group('multidomain')]
    public function testSamePhraseIsAllowedOnAnotherDomain(): void
    {
        $this->createSearchSynonymGroup(Domain::FIRST_DOMAIN_ID, ['lednička', 'chladnička']);

        $searchSynonymGroupData = $this->searchSynonymGroupDataFactory->create();
        $searchSynonymGroupData->domainId = Domain::SECOND_DOMAIN_ID;
        $searchSynonymGroupData->phrases = ['lednička', 'chladnička'];

        $violations = $this->validator->validate($searchSynonymGroupData, new UniqueSearchSynonymPhrases());

        $this->assertCount(0, $violations);
    }

    /**
     * @param string[] $phrases
     */
    private function createSearchSynonymGroup(int $domainId, array $phrases): SearchSynonymGroup
    {
        $searchSynonymGroupData = $this->searchSynonymGroupDataFactory->create();
        $searchSynonymGroupData->domainId = $domainId;
        $searchSynonymGroupData->phrases = $phrases;

        return $this->searchSynonymGroupFacade->create($searchSynonymGroupData);
    }
}
