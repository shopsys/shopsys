<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Component\Logger;

use Override;
use Psr\Log\AbstractLogger;
use Psr\Log\LoggerInterface;
use Psr\Log\LogLevel;
use Stringable;

/**
 * The SDK logs whole messages below the warning level, including arguments of tool calls with personal data of customers,
 * tool calls are logged without the values by McpToolCallLogger instead
 */
class StorefrontMcpSdkLogger extends AbstractLogger
{
    protected const array IGNORED_LEVELS = [LogLevel::DEBUG, LogLevel::INFO, LogLevel::NOTICE];

    public function __construct(
        protected readonly LoggerInterface $logger,
    ) {
    }

    /**
     * @param mixed $level
     * @param array<string, mixed> $context
     */
    #[Override]
    public function log($level, string|Stringable $message, array $context = []): void
    {
        if (in_array($level, static::IGNORED_LEVELS, true)) {
            return;
        }

        $this->logger->log($level, $message, $context);
    }
}
