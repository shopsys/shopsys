<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Component\Veverka;

use DateTimeImmutable;
use PHPUnit\Framework\TestCase;
use Psr\Log\NullLogger;
use Shopsys\FrameworkBundle\Component\Veverka\SearchEvent;
use Shopsys\FrameworkBundle\Component\Veverka\SearchEventCollector;
use Shopsys\FrameworkBundle\Component\Veverka\VeverkaClient;
use Shopsys\FrameworkBundle\Component\Veverka\VeverkaConfig;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\MockResponse;

class SearchEventCollectorTest extends TestCase
{
    private const int MAX_EVENTS_PER_REQUEST = 100;

    public function testEventsOverLimitAreIgnored(): void
    {
        $sentEventCounts = [];
        $httpClient = new MockHttpClient(static function (string $method, string $url, array $options) use (&$sentEventCounts) {
            $sentEventCounts[] = count(json_decode($options['body'], true, 512, JSON_THROW_ON_ERROR)['events']);

            return new MockResponse('', ['http_code' => 202]);
        });
        $searchEventCollector = new SearchEventCollector(
            new VeverkaClient($httpClient, new NullLogger(), new VeverkaConfig('https://veverka.test', 'test-token', '')),
        );

        $searchEvent = new SearchEvent(SearchEvent::TYPE_SEARCH, 'veverka', 12, new DateTimeImmutable(), 1, 'https://www.example.com', null);

        for ($i = 0; $i <= self::MAX_EVENTS_PER_REQUEST; $i++) {
            $searchEventCollector->add($searchEvent);
        }

        $searchEventCollector->onKernelTerminate();

        $this->assertSame([self::MAX_EVENTS_PER_REQUEST], $sentEventCounts);
    }
}
