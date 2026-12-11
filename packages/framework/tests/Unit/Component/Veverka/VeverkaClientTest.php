<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Component\Veverka;

use DateTimeImmutable;
use Monolog\Handler\TestHandler;
use Monolog\Logger;
use Override;
use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Component\Veverka\SearchEvent;
use Shopsys\FrameworkBundle\Component\Veverka\VeverkaClient;
use Shopsys\FrameworkBundle\Component\Veverka\VeverkaConfig;
use Symfony\Component\HttpClient\Exception\InvalidArgumentException;
use Symfony\Component\HttpClient\Exception\TransportException;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\MockResponse;

class VeverkaClientTest extends TestCase
{
    private const string URL = 'https://veverka.test';
    private const string API_WRITE_TOKEN = 'test-token';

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
        $this->assertInstanceOf(TransportException::class, $this->logHandler->getRecords()[0]->context['exception']);
    }

    public function testErrorWhenCreatingRequestIsLoggedAsError(): void
    {
        // a real HTTP client throws already when the request is created, e.g. for a URL without a scheme
        $httpClient = new MockHttpClient(static function (): never {
            throw new InvalidArgumentException('Invalid URL: scheme is missing.');
        });

        $this->createClient($httpClient, self::URL)->sendSearchEvents([$this->createSearchEvent()]);

        $this->assertTrue($this->logHandler->hasErrorRecords());
        $this->assertInstanceOf(InvalidArgumentException::class, $this->logHandler->getRecords()[0]->context['exception']);
    }

    private function createClient(MockHttpClient $httpClient, string $url): VeverkaClient
    {
        return new VeverkaClient($httpClient, new Logger('test', [$this->logHandler]), new VeverkaConfig($url, self::API_WRITE_TOKEN));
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
}
