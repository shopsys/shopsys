<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Component\Veverka;

use DateTimeImmutable;
use LogicException;
use Monolog\Handler\TestHandler;
use Monolog\Logger;
use Monolog\LogRecord;
use Override;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Component\Veverka\Exception\VeverkaReadException;
use Shopsys\FrameworkBundle\Component\Veverka\SearchEvent;
use Shopsys\FrameworkBundle\Component\Veverka\VeverkaClient;
use Shopsys\FrameworkBundle\Component\Veverka\VeverkaConfig;
use Symfony\Component\HttpClient\Exception\InvalidArgumentException;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\MockResponse;

class VeverkaClientTest extends TestCase
{
    private const string URL = 'https://veverka.test';
    private const string API_WRITE_TOKEN = 'test-write-token';
    private const string API_READ_TOKEN = 'vvkr_secret-read-token';

    private TestHandler $logHandler;

    #[Override]
    protected function setUp(): void
    {
        $this->logHandler = new TestHandler();
    }

    public function testEventsAreSentInOneRequest(): void
    {
        $requests = [];
        $httpClient = new MockHttpClient(static function (string $method, string $url, array $options) use (&$requests) {
            $requests[] = ['method' => $method, 'url' => $url, 'options' => $options];

            return new MockResponse('', ['http_code' => 202]);
        });

        $this->createClient($httpClient, self::URL . '/')
            ->sendSearchEvents([$this->createSearchEvent(), $this->createSearchEvent()]);

        $this->assertCount(1, $requests);
        $this->assertSame('POST', $requests[0]['method']);
        $this->assertSame(self::URL . '/api/v1/search-events', $requests[0]['url']);
        $this->assertContains('Authorization: Bearer ' . self::API_WRITE_TOKEN, $requests[0]['options']['headers']);

        $body = json_decode($requests[0]['options']['body'], true, 512, JSON_THROW_ON_ERROR);
        $this->assertCount(2, $body['events']);
        $this->assertSame([
            'type' => SearchEvent::TYPE_SEARCH,
            'query' => 'veverka',
            'results_count' => 12,
            'occurred_at' => '2026-12-06T10:30:00.123+01:00',
            'domain_id' => 1,
            'domain_url' => 'https://www.example.com',
            'session_id' => 'a1b2c3',
        ], $body['events'][0]);
        $this->assertFalse($this->logHandler->hasErrorRecords());
    }

    public function testRejectedRequestIsLoggedAsError(): void
    {
        $httpClient = new MockHttpClient(new MockResponse('', ['http_code' => 401]));

        $this->createClient($httpClient, self::URL)->sendSearchEvents([$this->createSearchEvent()]);

        $this->assertSame(1, $httpClient->getRequestsCount());
        $this->assertTrue($this->logHandler->hasErrorThatContains('did not accept'));
        $this->assertSame(401, $this->logHandler->getRecords()[0]->context['statusCode']);
    }

    public function testTransportErrorIsLoggedAsError(): void
    {
        $httpClient = new MockHttpClient(new MockResponse('', ['error' => 'Connection timed out.']));

        $this->createClient($httpClient, self::URL)->sendSearchEvents([$this->createSearchEvent()]);

        $this->assertSame(1, $httpClient->getRequestsCount());
        $this->assertTrue($this->logHandler->hasErrorRecords());
        $this->assertSame('Connection timed out.', $this->logHandler->getRecords()[0]->context['error']);
    }

    public function testErrorWhenCreatingRequestIsLoggedAsError(): void
    {
        // a real HTTP client throws already when the request is created, e.g. for a URL without a scheme
        $httpClient = new MockHttpClient(static function (): never {
            throw new InvalidArgumentException('Invalid URL: scheme is missing.');
        });

        $this->createClient($httpClient, self::URL)->sendSearchEvents([$this->createSearchEvent()]);

        $this->assertTrue($this->logHandler->hasErrorRecords());
        $this->assertSame('Invalid URL: scheme is missing.', $this->logHandler->getRecords()[0]->context['error']);
        $this->assertStringNotContainsString(self::API_WRITE_TOKEN, $this->getLoggedText());
    }

    public function testSchemaIsRead(): void
    {
        $schema = [
            'description' => 'Analytics data',
            'time_zone' => 'UTC',
            'tables' => [['name' => 'search_event']],
        ];
        $requests = [];
        $httpClient = new MockHttpClient(static function (string $method, string $url, array $options) use (&$requests, $schema) {
            $requests[] = ['method' => $method, 'url' => $url, 'options' => $options];

            return new MockResponse(json_encode($schema, JSON_THROW_ON_ERROR));
        });

        $result = $this->createClient($httpClient, self::URL . '/')->getSchema();

        $this->assertSame($schema, $result);
        $this->assertSame('GET', $requests[0]['method']);
        $this->assertSame(self::URL . '/api/v1/schema', $requests[0]['url']);
        $this->assertContains('Authorization: Bearer ' . self::API_READ_TOKEN, $requests[0]['options']['headers']);
    }

    public function testQueryIsSent(): void
    {
        $queryResult = ['columns' => ['query', 'count'], 'rows' => [['iphone 16', 283]], 'row_count' => 1, 'truncated' => false, 'duration_ms' => 41.2];
        $requests = [];
        $httpClient = new MockHttpClient(static function (string $method, string $url, array $options) use (&$requests, $queryResult) {
            $requests[] = ['method' => $method, 'url' => $url, 'options' => $options];

            return new MockResponse(json_encode($queryResult, JSON_THROW_ON_ERROR));
        });

        $result = $this->createClient($httpClient, self::URL)->query('SELECT 1');

        $this->assertSame($queryResult, $result);
        $this->assertSame('POST', $requests[0]['method']);
        $this->assertSame(self::URL . '/api/v1/query', $requests[0]['url']);
        $this->assertContains('Authorization: Bearer ' . self::API_READ_TOKEN, $requests[0]['options']['headers']);
        $this->assertSame(['sql' => 'SELECT 1'], json_decode($requests[0]['options']['body'], true, 512, JSON_THROW_ON_ERROR));
    }

    #[DataProvider('getFailedResponses')]
    public function testFailedReadThrowsExceptionWithoutToken(
        MockResponse $response,
        string $expectedMessage,
        bool $isLogged,
    ): void {
        $client = $this->createClient(new MockHttpClient($response), self::URL);

        try {
            $client->query('SELECT 1');
            $this->fail('An exception was expected.');
        } catch (VeverkaReadException $exception) {
            $this->assertSame($expectedMessage, $exception->getMessage());
        }

        $this->assertSame($isLogged, $this->logHandler->hasErrorRecords());
        $this->assertStringNotContainsString(self::API_READ_TOKEN, $this->getLoggedText());
    }

    /**
     * @return iterable<string, array{response: \Symfony\Component\HttpClient\Response\MockResponse, expectedMessage: string, isLogged: bool}>
     */
    public static function getFailedResponses(): iterable
    {
        yield 'invalid query' => [
            'response' => new MockResponse('{"error": "column \"foo\" does not exist"}', ['http_code' => 400]),
            'expectedMessage' => 'column "foo" does not exist',
            'isLogged' => false,
        ];

        yield 'overloaded Veverka' => [
            'response' => new MockResponse('{"error": "Too many concurrent reads."}', ['http_code' => 503, 'response_headers' => ['Retry-After' => '5']]),
            'expectedMessage' => 'Veverka is overloaded or its data database is unavailable, try it again in 5 seconds.',
            'isLogged' => true,
        ];

        yield 'invalid token' => [
            'response' => new MockResponse('{"error": "Invalid token."}', ['http_code' => 401]),
            'expectedMessage' => 'The access to Veverka is not valid, the read token of the stage must be fixed in the configuration.',
            'isLogged' => true,
        ];

        yield 'unexpected status' => [
            'response' => new MockResponse('{"error": "Internal error."}', ['http_code' => 500]),
            'expectedMessage' => 'Veverka is not available now, try it again later.',
            'isLogged' => true,
        ];

        yield 'response that is not JSON' => [
            'response' => new MockResponse('<html>Bad Gateway</html>', ['http_code' => 502]),
            'expectedMessage' => 'Veverka is not available now, try it again later.',
            'isLogged' => true,
        ];

        yield 'transport error' => [
            'response' => new MockResponse('', ['error' => 'Connection timed out.']),
            'expectedMessage' => 'Veverka is not available now, try it again later.',
            'isLogged' => true,
        ];
    }

    public function testUnexpectedExceptionOfReadIsLoggedWithoutToken(): void
    {
        $httpClient = new MockHttpClient(static function (): never {
            throw new LogicException('Unexpected failure.');
        });

        try {
            $this->createClient($httpClient, self::URL)->query('SELECT 1');
            $this->fail('An exception was expected.');
        } catch (VeverkaReadException $exception) {
            $this->assertSame('Veverka is not available now, try it again later.', $exception->getMessage());
        }

        $this->assertSame('Unexpected failure.', $this->logHandler->getRecords()[0]->context['error']);
        $this->assertStringNotContainsString(self::API_READ_TOKEN, $this->getLoggedText());
    }

    public function testReadIsRefusedWithoutReadToken(): void
    {
        $httpClient = new MockHttpClient();
        $client = new VeverkaClient($httpClient, new Logger('test', [$this->logHandler]), new VeverkaConfig(self::URL, self::API_WRITE_TOKEN, ''));

        $this->expectException(VeverkaReadException::class);
        $this->expectExceptionMessage('Reading from Veverka is not configured on this stage.');

        try {
            $client->getSchema();
        } finally {
            $this->assertSame(0, $httpClient->getRequestsCount());
        }
    }

    private function createClient(MockHttpClient $httpClient, string $url): VeverkaClient
    {
        return new VeverkaClient($httpClient, new Logger('test', [$this->logHandler]), new VeverkaConfig($url, self::API_WRITE_TOKEN, self::API_READ_TOKEN));
    }

    private function createSearchEvent(): SearchEvent
    {
        return new SearchEvent(
            SearchEvent::TYPE_SEARCH,
            'veverka',
            12,
            new DateTimeImmutable('2026-12-06T10:30:00.123+01:00'),
            1,
            'https://www.example.com',
            'a1b2c3',
        );
    }

    private function getLoggedText(): string
    {
        return json_encode(
            array_map(static fn (LogRecord $logRecord) => [$logRecord->message, $logRecord->context], $this->logHandler->getRecords()),
            JSON_THROW_ON_ERROR,
        );
    }
}
