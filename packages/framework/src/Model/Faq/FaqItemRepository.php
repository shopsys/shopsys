<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Faq;

use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;
use Shopsys\FrameworkBundle\Model\Faq\Exception\FaqItemNotFoundException;

class FaqItemRepository
{
    public function __construct(
        protected readonly EntityManagerInterface $em,
    ) {
    }

    protected function getFaqItemRepository(): EntityRepository
    {
        return $this->em->getRepository(FaqItem::class);
    }

    public function getVisibleCountByDomainId(int $domainId): int
    {
        return $this->getFaqItemRepository()->count(['domainId' => $domainId, 'visible' => true]);
    }

    public function getById(int $faqItemId): FaqItem
    {
        /** @var \Shopsys\FrameworkBundle\Model\Faq\FaqItem|null $faqItem */
        $faqItem = $this->getFaqItemRepository()->find($faqItemId);

        if ($faqItem === null) {
            $message = 'FAQ item with ID ' . $faqItemId . ' not found.';

            throw new FaqItemNotFoundException($message);
        }

        return $faqItem;
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Faq\FaqItem[]
     */
    public function getVisibleByDomainId(int $domainId, int $offset, int $limit): array
    {
        return $this->getFaqItemRepository()->findBy(
            [
                'domainId' => $domainId,
                'visible' => true,
            ],
            [
                'position' => 'ASC',
                'id' => 'ASC',
            ],
            $limit,
            $offset,
        );
    }
}
