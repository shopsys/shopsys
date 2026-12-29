<?php

declare(strict_types=1);

namespace Tests\McpBundle\Unit\Model\Storefront\Tool;

use PHPUnit\Framework\TestCase;
use Shopsys\FrontendApiBundle\Component\HttpFoundation\RateLimiterKeyProvider;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpToolCallRateLimiter;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpToolInterface;
use Symfony\Component\RateLimiter\RateLimiterFactory;
use Symfony\Component\RateLimiter\Storage\InMemoryStorage;

class StorefrontMcpToolCallRateLimiterTest extends TestCase
{
    protected const int TOOL_CALL_LIMIT = 3;
    protected const int WRITE_TOOL_CALL_LIMIT = 1;

    public function testReadToolCallsAreLimitedByToolCallLimit(): void
    {
        $rateLimiter = $this->createRateLimiter('customer:1');
        $readTool = $this->createTool(true);

        $exceededRateLimits = $this->callTimes($rateLimiter, $readTool, self::TOOL_CALL_LIMIT + 1);

        $this->assertSame([null, null, null], array_slice($exceededRateLimits, 0, self::TOOL_CALL_LIMIT));
        $this->assertSame(self::TOOL_CALL_LIMIT, $exceededRateLimits[self::TOOL_CALL_LIMIT]?->getLimit());
    }

    public function testWriteToolCallsAreLimitedByWriteToolCallLimit(): void
    {
        $rateLimiter = $this->createRateLimiter('customer:1');
        $writeTool = $this->createTool(false);

        $exceededRateLimits = $this->callTimes($rateLimiter, $writeTool, self::WRITE_TOOL_CALL_LIMIT + 1);

        $this->assertNull($exceededRateLimits[0]);
        $this->assertSame(self::WRITE_TOOL_CALL_LIMIT, $exceededRateLimits[1]?->getLimit());
    }

    public function testCustomersAreLimitedSeparately(): void
    {
        $storage = new InMemoryStorage();
        $readTool = $this->createTool(true);
        $this->callTimes($this->createRateLimiter('customer:1', $storage), $readTool, self::TOOL_CALL_LIMIT);

        $exceededRateLimit = $this->createRateLimiter('customer:2', $storage)->findExceededRateLimit($readTool);

        $this->assertNull($exceededRateLimit);
    }

    /**
     * @return array<int, \Symfony\Component\RateLimiter\RateLimit|null>
     */
    protected function callTimes(
        StorefrontMcpToolCallRateLimiter $rateLimiter,
        StorefrontMcpToolInterface $tool,
        int $times,
    ): array {
        $exceededRateLimits = [];

        for ($i = 0; $i < $times; $i++) {
            $exceededRateLimits[] = $rateLimiter->findExceededRateLimit($tool);
        }

        return $exceededRateLimits;
    }

    protected function createTool(bool $isReadOnly): StorefrontMcpToolInterface
    {
        $tool = $this->createStub(StorefrontMcpToolInterface::class);
        $tool->method('isReadOnly')->willReturn($isReadOnly);

        return $tool;
    }

    protected function createRateLimiter(
        string $key,
        ?InMemoryStorage $storage = null,
    ): StorefrontMcpToolCallRateLimiter {
        $storage ??= new InMemoryStorage();
        $rateLimiterKeyProvider = $this->createStub(RateLimiterKeyProvider::class);
        $rateLimiterKeyProvider->method('getKey')->willReturn($key);

        return new StorefrontMcpToolCallRateLimiter(
            new RateLimiterFactory(['id' => 'per_minute', 'policy' => 'fixed_window', 'limit' => self::TOOL_CALL_LIMIT, 'interval' => '1 minute'], $storage),
            new RateLimiterFactory(['id' => 'per_day', 'policy' => 'fixed_window', 'limit' => 1000, 'interval' => '1 day'], $storage),
            new RateLimiterFactory(['id' => 'write_per_minute', 'policy' => 'fixed_window', 'limit' => self::WRITE_TOOL_CALL_LIMIT, 'interval' => '1 minute'], $storage),
            $rateLimiterKeyProvider,
        );
    }
}
