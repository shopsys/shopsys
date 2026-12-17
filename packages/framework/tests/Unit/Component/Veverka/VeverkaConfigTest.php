<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Component\Veverka;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Component\Veverka\VeverkaConfig;

class VeverkaConfigTest extends TestCase
{
    #[DataProvider('getUrls')]
    public function testUrlIsNormalizedForBothEnabledChecks(string $url, string $expectedUrl, bool $isEnabled): void
    {
        $veverkaConfig = new VeverkaConfig($url, 'write-token', 'read-token');

        $this->assertSame($expectedUrl, $veverkaConfig->getUrl());
        $this->assertSame($isEnabled, $veverkaConfig->isWritingEnabled());
        $this->assertSame($isEnabled, $veverkaConfig->isReadingEnabled());
    }

    /**
     * @return iterable<string, array{url: string, expectedUrl: string, isEnabled: bool}>
     */
    public static function getUrls(): iterable
    {
        yield 'URL' => [
            'url' => 'https://veverka.test',
            'expectedUrl' => 'https://veverka.test',
            'isEnabled' => true,
        ];

        yield 'URL with a trailing slash' => [
            'url' => ' https://veverka.test/ ',
            'expectedUrl' => 'https://veverka.test',
            'isEnabled' => true,
        ];

        yield 'empty URL' => [
            'url' => '',
            'expectedUrl' => '',
            'isEnabled' => false,
        ];

        yield 'slash only' => [
            'url' => '/',
            'expectedUrl' => '',
            'isEnabled' => false,
        ];
    }
}
