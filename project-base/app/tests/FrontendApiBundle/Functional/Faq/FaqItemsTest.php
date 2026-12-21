<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\Faq;

use App\DataFixtures\Demo\FaqItemDataFixture;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Model\Faq\FaqItem;
use Tests\FrontendApiBundle\Test\GraphQlTestCase;

final class FaqItemsTest extends GraphQlTestCase
{
    private const string QUERY_PATH = __DIR__ . '/../_graphql/query/FaqItemsQuery.graphql';

    public function testListsOnlyVisibleQuestionsInDomainOrder(): void
    {
        $items = [];

        foreach (range(0, 6) as $index) {
            $items[] = $this->getReferenceForDomain(FaqItemDataFixture::FAQ_PREFIX . $index, Domain::FIRST_DOMAIN_ID, FaqItem::class);
        }

        self::assertFalse($items[4]->isVisible());
        $items[6]->setPosition(0);
        $this->em->flush();

        $firstPage = $this->getFaqItems(2);
        self::assertSame(6, $firstPage['totalCount']);
        self::assertTrue($firstPage['pageInfo']['hasNextPage']);
        $secondPage = $this->getFaqItems(4, $firstPage['pageInfo']['endCursor']);
        self::assertFalse($secondPage['pageInfo']['hasNextPage']);

        $nodes = array_column([...$firstPage['edges'], ...$secondPage['edges']], 'node');
        self::assertSame(array_map(static fn (FaqItem $item): array => [
            'uuid' => $item->getUuid(),
            'question' => $item->getQuestion(),
            'answer' => $item->getAnswer(),
        ], [$items[6], $items[0], $items[1], $items[2], $items[3], $items[5]]), $nodes);
    }

    public function testEmptyDomainHasNoVisibleQuestions(): void
    {
        self::assertGreaterThan(0, $this->getFaqItems(0)['totalCount']);
        $this->em->getConnection()->executeStatement('UPDATE faq_items SET visible = false WHERE domain_id = ?', [Domain::FIRST_DOMAIN_ID]);

        self::assertSame(0, $this->getFaqItems(0)['totalCount']);
    }

    /**
     * @return array<string, mixed>
     */
    private function getFaqItems(int $first, ?string $after = null): array
    {
        $response = $this->getResponseContentForGql(self::QUERY_PATH, ['first' => $first, 'after' => $after]);

        return $this->getResponseDataForGraphQlType($response, 'faqItems');
    }
}
