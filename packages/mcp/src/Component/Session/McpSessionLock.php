<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Component\Session;

use Closure;
use Doctrine\DBAL\Connection;
use Webmozart\Assert\Assert;

/**
 * The MCP SDK keeps responses of a session in a queue stored in the session and saves the whole session,
 * so concurrent requests of one session overwrite responses of each other and some requests never get a response
 */
class McpSessionLock
{
    public function __construct(
        protected readonly Connection $connection,
    ) {
    }

    /**
     * The lock is held until the transaction of the request ends, so the next request of the session
     * sees the changes of this one, e.g. the cart created by the previous tool call
     *
     * @template T
     * @param \Closure(): T $callback
     * @return T
     */
    public function executeLocked(string $sessionId, Closure $callback): mixed
    {
        Assert::true($this->connection->isTransactionActive(), 'The MCP session lock needs the transaction of the request.');

        $this->connection->executeStatement('SELECT pg_advisory_xact_lock(hashtext(:lockKey))', ['lockKey' => 'mcp_session:' . $sessionId]);

        return $callback();
    }
}
