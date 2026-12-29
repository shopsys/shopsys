<?php

declare(strict_types=1);

namespace Tests\McpBundle\Unit\Component\Logger;

use Monolog\Handler\TestHandler;
use Monolog\Logger;
use PHPUnit\Framework\TestCase;
use Shopsys\McpBundle\Component\Logger\StorefrontMcpSdkLogger;

class StorefrontMcpSdkLoggerTest extends TestCase
{
    public function testMessagesOfSdkAreNotLogged(): void
    {
        $testHandler = new TestHandler();
        $storefrontMcpSdkLogger = new StorefrontMcpSdkLogger(new Logger('mcp', [$testHandler]));

        $storefrontMcpSdkLogger->info('Received message to process.', ['message' => '{"params":{"arguments":{"text":"personal data"}}}']);

        $this->assertSame([], $testHandler->getRecords());
    }

    public function testWarningsOfSdkAreLogged(): void
    {
        $testHandler = new TestHandler();
        $storefrontMcpSdkLogger = new StorefrontMcpSdkLogger(new Logger('mcp', [$testHandler]));

        $storefrontMcpSdkLogger->warning('Failed to create message.');

        $this->assertTrue($testHandler->hasWarning('Failed to create message.'));
    }
}
