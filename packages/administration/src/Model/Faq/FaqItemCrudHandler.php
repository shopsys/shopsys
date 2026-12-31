<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Model\Faq;

use Override;
use Shopsys\AdministrationBundle\Component\Crud\Handler\CrudHandlerInterface;
use Shopsys\FrameworkBundle\Component\Domain\AdminDomainTabsFacade;
use Shopsys\FrameworkBundle\Component\Utils\Presentable;
use Shopsys\FrameworkBundle\Model\Faq\FaqItem;
use Shopsys\FrameworkBundle\Model\Faq\FaqItemData;
use Shopsys\FrameworkBundle\Model\Faq\FaqItemDataFactory;
use Shopsys\FrameworkBundle\Model\Faq\FaqItemFacade;
use Webmozart\Assert\Assert;

class FaqItemCrudHandler implements CrudHandlerInterface
{
    public function __construct(
        protected readonly FaqItemFacade $faqItemFacade,
        protected readonly FaqItemDataFactory $faqItemDataFactory,
        protected readonly AdminDomainTabsFacade $adminDomainTabsFacade,
    ) {
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getById(int $id): FaqItem
    {
        return $this->faqItemFacade->getById($id);
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function createData(): FaqItemData
    {
        $faqItemData = $this->faqItemDataFactory->create();
        $faqItemData->domainId = $this->adminDomainTabsFacade->getSelectedDomainId();

        return $faqItemData;
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function create(object $data): FaqItem
    {
        Assert::isInstanceOf($data, FaqItemData::class);

        return $this->faqItemFacade->create($data);
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function createDataFromEntity(Presentable $entity): FaqItemData
    {
        Assert::isInstanceOf($entity, FaqItem::class);

        return $this->faqItemDataFactory->createFromFaqItem($entity);
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function edit(Presentable $entity, object $data): void
    {
        Assert::isInstanceOf($entity, FaqItem::class);
        Assert::isInstanceOf($data, FaqItemData::class);

        $this->faqItemFacade->edit($entity->getId(), $data);
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function delete(Presentable $entity): void
    {
        Assert::isInstanceOf($entity, FaqItem::class);

        $this->faqItemFacade->delete($entity->getId());
    }
}
