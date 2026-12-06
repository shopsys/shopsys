<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\Search;

use Overblog\GraphQLBundle\Relay\Connection\ConnectionBuilder;
use Override;
use Ramsey\Uuid\Uuid;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Translation\Translator;
use Shopsys\FrameworkBundle\Component\Veverka\SearchEvent;
use Tests\FrontendApiBundle\Test\GraphQlTestCase;
use Tests\FrontendApiBundle\Test\VeverkaRequestRecorder;

final class VeverkaSearchEventsTest extends GraphQlTestCase
{
    private const string SESSION_ID = '0b7e1f7a-3c9d-4e5b-8a61-2f4d9c0e1b23';
    private const int MAX_QUERY_LENGTH = 1000;
    private const int MAX_SESSION_ID_LENGTH = 64;

    /**
     * @inject
     */
    private VeverkaRequestRecorder $veverkaRequestRecorder;

    #[Override]
    protected function setUp(): void
    {
        parent::setUp();

        $this->veverkaRequestRecorder->reset();
    }

    public function testAutocompleteSendsAutocompleteEvent(): void
    {
        $search = $this->getSearchPhrase();

        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/AutocompleteProductsSearchQuery.graphql', [
            'search' => $search,
            'userIdentifier' => Uuid::uuid4()->toString(),
            'sessionId' => self::SESSION_ID,
        ]);

        $this->assertArrayNotHasKey('errors', $response);
        $totalCount = $response['data']['productsSearch']['totalCount'];
        $this->assertGreaterThan(0, $totalCount);
        $this->assertSame([
            [
                'type' => SearchEvent::TYPE_AUTOCOMPLETE,
                'query' => $search,
                'results_count' => $totalCount,
                'domain_id' => Domain::FIRST_DOMAIN_ID,
                'domain_url' => $this->domain->getDomainConfigById(Domain::FIRST_DOMAIN_ID)->getUrl(),
                'session_id' => self::SESSION_ID,
            ],
        ], $this->getSentEventsWithoutTime());
    }

    public function testSearchesFromOneRequestAreSentInOnePayload(): void
    {
        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/ProductsSearchesInOneRequestQuery.graphql', [
            'search' => $this->getSearchPhrase(),
            'longSearch' => ' ' . str_repeat('a', self::MAX_QUERY_LENGTH + 1),
            'userIdentifier' => Uuid::uuid4()->toString(),
            'sessionId' => self::SESSION_ID,
            'longSessionId' => str_repeat('s', self::MAX_SESSION_ID_LENGTH + 1),
        ]);

        $this->assertArrayNotHasKey('errors', $response);
        $payloads = $this->veverkaRequestRecorder->getPayloads();
        $this->assertCount(1, $payloads);

        $events = $payloads[0]['events'];
        $this->assertSame(
            [SearchEvent::TYPE_SEARCH, SearchEvent::TYPE_AUTOCOMPLETE, SearchEvent::TYPE_SEARCH, SearchEvent::TYPE_SEARCH],
            array_column($events, 'type'),
        );
        $this->assertSame(str_repeat('a', self::MAX_QUERY_LENGTH), $events[2]['query']);
        $this->assertSame(self::SESSION_ID, $events[2]['session_id']);
        $this->assertNull($events[3]['session_id']);
    }

    public function testOnlyFirstPageOfSearchWithPhraseAndWithoutFilterSendsEvent(): void
    {
        $search = $this->getSearchPhrase();

        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/NotNewProductsSearchesQuery.graphql', [
            'search' => $search,
            'after' => (new ConnectionBuilder())->offsetToCursor(1),
            'userIdentifier' => Uuid::uuid4()->toString(),
            'sessionId' => self::SESSION_ID,
        ]);

        $this->assertArrayNotHasKey('errors', $response);
        $this->assertGreaterThan(0, $response['data']['nextPage']['totalCount']);
        $this->assertGreaterThan(0, $response['data']['filtered']['totalCount']);

        $sentEvents = $this->getSentEventsWithoutTime();
        $this->assertCount(1, $sentEvents);
        $this->assertSame($search, $sentEvents[0]['query']);
        $this->assertSame($response['data']['firstPage']['totalCount'], $sentEvents[0]['results_count']);
    }

    private function getSearchPhrase(): string
    {
        return t('book', [], Translator::TESTS_TRANSLATION_DOMAIN, $this->getFirstDomainLocale());
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function getSentEventsWithoutTime(): array
    {
        $sentEvents = [];

        foreach ($this->veverkaRequestRecorder->getPayloads() as $payload) {
            foreach ($payload['events'] as $event) {
                $this->assertArrayHasKey('occurred_at', $event);
                unset($event['occurred_at']);
                $sentEvents[] = $event;
            }
        }

        return $sentEvents;
    }
}
