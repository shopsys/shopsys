<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\Faq;

use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Model\Faq\FaqItemDataFactory;
use Shopsys\FrameworkBundle\Model\Faq\FaqItemFacade;
use Tests\FrontendApiBundle\Test\GraphQlTestCase;

class FaqItemsTest extends GraphQlTestCase
{
    /**
     * @inject
     */
    private FaqItemFacade $faqItemFacade;

    /**
     * @inject
     */
    private FaqItemDataFactory $faqItemDataFactory;

    public function testAvailabilityFollowsPublicationOnTheCurrentDomain(): void
    {
        foreach ($this->faqItemFacade->getAllVisibleOnCurrentDomain() as $existingItem) {
            $this->faqItemFacade->delete($existingItem->getId());
        }

        $data = $this->faqItemDataFactory->create();
        $data->question = 'When is support available?';
        $data->answer = 'On weekdays.';
        $data->domainId = Domain::SECOND_DOMAIN_ID;
        $this->faqItemFacade->create($data);

        $data->domainId = Domain::FIRST_DOMAIN_ID;
        $data->hidden = true;
        $item = $this->faqItemFacade->create($data);
        $this->assertFaqAvailability(false);

        $data->hidden = false;
        $this->faqItemFacade->edit($item->getId(), $data);
        $this->assertFaqAvailability(true);

        $this->faqItemFacade->delete($item->getId());
        $this->assertFaqAvailability(false);
    }

    private function assertFaqAvailability(bool $expected): void
    {
        $response = $this->getResponseContentForQuery('{ hasVisibleFaqItems }');
        self::assertSame($expected, $this->getResponseDataForGraphQlType($response, 'hasVisibleFaqItems'));
    }

    public function testListsOnlyVisibleQuestionsInDomainOrder(): void
    {
        $ids = [];

        foreach ([
            ['First', Domain::FIRST_DOMAIN_ID, false],
            ['Hidden', Domain::FIRST_DOMAIN_ID, true],
            ['Another domain', Domain::SECOND_DOMAIN_ID, false],
            ['Last', Domain::FIRST_DOMAIN_ID, false],
        ] as [$question, $domainId, $hidden]) {
            $data = $this->faqItemDataFactory->create();
            $data->domainId = $domainId;
            $data->question = $question;
            $data->answer = '<p>' . $question . '</p>';
            $data->hidden = $hidden;
            $item = $this->faqItemFacade->create($data);
            $ids[] = $item->getId();
        }

        $lastItem = $this->faqItemFacade->getById($ids[3]);
        $lastItem->setPosition(0);
        $this->em->flush();

        $response = $this->getResponseContentForQuery('{ faqItems { id question answer } }');
        $items = $this->getResponseDataForGraphQlType($response, 'faqItems');
        $createdItems = array_filter($items, static fn (array $row): bool => in_array($row['id'], $ids, true));
        self::assertSame([
            ['id' => $ids[3], 'question' => 'Last', 'answer' => '<p>Last</p>'],
            ['id' => $ids[0], 'question' => 'First', 'answer' => '<p>First</p>'],
        ], array_values($createdItems));
    }
}
