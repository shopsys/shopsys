<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Model\SearchSynonym;

use Override;
use Shopsys\AdministrationBundle\Component\Crud\Handler\CrudHandlerInterface;
use Shopsys\FrameworkBundle\Component\Domain\AdminDomainTabsFacade;
use Shopsys\FrameworkBundle\Component\Utils\Presentable;
use Shopsys\FrameworkBundle\Model\SearchSynonym\Exception\SearchSynonymGroupNotFoundException;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymEnabledChecker;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroup;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupData;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupDataFactory;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupFacade;
use Webmozart\Assert\Assert;

class SearchSynonymGroupCrudHandler implements CrudHandlerInterface
{
    public function __construct(
        protected readonly SearchSynonymGroupFacade $searchSynonymGroupFacade,
        protected readonly SearchSynonymGroupDataFactory $searchSynonymGroupDataFactory,
        protected readonly SearchSynonymEnabledChecker $searchSynonymEnabledChecker,
        protected readonly AdminDomainTabsFacade $adminDomainTabsFacade,
    ) {
    }

    /**
     * {@inheritdoc}
     *
     * Groups of a domain with search synonyms disabled are not accessible, they are not used by the search there
     */
    #[Override]
    public function getById(int $id): SearchSynonymGroup
    {
        $searchSynonymGroup = $this->searchSynonymGroupFacade->getById($id);

        if (!$this->searchSynonymEnabledChecker->isEnabledForDomain($searchSynonymGroup->getDomainId())) {
            throw new SearchSynonymGroupNotFoundException('Search synonyms are disabled on domain with ID ' . $searchSynonymGroup->getDomainId() . '.');
        }

        return $searchSynonymGroup;
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function createData(): SearchSynonymGroupData
    {
        $searchSynonymGroupData = $this->searchSynonymGroupDataFactory->create();
        $searchSynonymGroupData->domainId = $this->adminDomainTabsFacade->getSelectedDomainId();

        return $searchSynonymGroupData;
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function create(object $data): SearchSynonymGroup
    {
        Assert::isInstanceOf($data, SearchSynonymGroupData::class);

        return $this->searchSynonymGroupFacade->create($data);
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function createDataFromEntity(Presentable $entity): SearchSynonymGroupData
    {
        Assert::isInstanceOf($entity, SearchSynonymGroup::class);

        return $this->searchSynonymGroupDataFactory->createFromSearchSynonymGroup($entity);
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function edit(Presentable $entity, object $data): void
    {
        Assert::isInstanceOf($entity, SearchSynonymGroup::class);
        Assert::isInstanceOf($data, SearchSynonymGroupData::class);

        $this->searchSynonymGroupFacade->edit($entity, $data);
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function delete(Presentable $entity): void
    {
        Assert::isInstanceOf($entity, SearchSynonymGroup::class);

        $this->searchSynonymGroupFacade->delete($entity->getId());
    }
}
