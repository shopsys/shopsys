<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Faq;

use Doctrine\ORM\EntityManagerInterface;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Redis\CleanStorefrontCacheFacade;

class FaqItemFacade
{
    public function __construct(
        protected readonly EntityManagerInterface $em,
        protected readonly FaqItemRepository $faqItemRepository,
        protected readonly Domain $domain,
        protected readonly FaqItemFactory $faqItemFactory,
        protected readonly CleanStorefrontCacheFacade $cleanStorefrontCacheFacade,
    ) {
    }

    public function getVisibleCountOnCurrentDomain(): int
    {
        return $this->faqItemRepository->getVisibleCountByDomainId($this->domain->getId());
    }

    public function getById(int $faqItemId): FaqItem
    {
        return $this->faqItemRepository->getById($faqItemId);
    }

    public function create(FaqItemData $faqItemData): FaqItem
    {
        $faqItem = $this->faqItemFactory->create($faqItemData);

        $this->em->persist($faqItem);
        $this->em->flush();

        $this->cleanStorefrontCacheFacade->cleanStorefrontGraphqlQueryCache(CleanStorefrontCacheFacade::FAQ_COUNT_QUERY_KEY_PART);

        return $faqItem;
    }

    public function edit(
        int $faqItemId,
        FaqItemData $faqItemData,
    ): FaqItem {
        $faqItem = $this->faqItemRepository->getById($faqItemId);

        $faqItem->edit($faqItemData);

        $this->em->flush();

        $this->cleanStorefrontCacheFacade->cleanStorefrontGraphqlQueryCache(CleanStorefrontCacheFacade::FAQ_COUNT_QUERY_KEY_PART);

        return $faqItem;
    }

    public function delete(int $faqItemId): void
    {
        $faqItem = $this->faqItemRepository->getById($faqItemId);

        $this->em->remove($faqItem);
        $this->em->flush();

        $this->cleanStorefrontCacheFacade->cleanStorefrontGraphqlQueryCache(CleanStorefrontCacheFacade::FAQ_COUNT_QUERY_KEY_PART);
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Faq\FaqItem[]
     */
    public function getVisibleOnCurrentDomain(int $offset, int $limit): array
    {
        return $this->faqItemRepository->getVisibleByDomainId($this->domain->getId(), $offset, $limit);
    }
}
