<?php

declare(strict_types=1);

namespace Tests\App\Functional\Component\Mcp;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\DriverManager;
use Shopsys\McpBundle\Component\Session\McpSessionLock;
use Tests\App\Test\FunctionalTestCase;

class McpSessionLockTest extends FunctionalTestCase
{
    protected const string SESSION_ID = '55c6c362-bcd4-4f65-a1b6-7a42482ab0c6';

    /**
     * @inject
     */
    protected Connection $connection;

    public function testAnotherRequestOfSessionWaitsUntilTransactionOfRequestEnds(): void
    {
        $requestConnection = $this->createConnection();
        $anotherRequestConnection = $this->createConnection();

        try {
            $requestConnection->beginTransaction();
            $isLockAvailableDuringRequest = (new McpSessionLock($requestConnection))->executeLocked(
                self::SESSION_ID,
                fn (): bool => $this->tryLockSession($anotherRequestConnection, self::SESSION_ID),
            );
            $isLockAvailableBeforeCommit = $this->tryLockSession($anotherRequestConnection, self::SESSION_ID);
            $requestConnection->commit();
            $isLockAvailableAfterCommit = $this->tryLockSession($anotherRequestConnection, self::SESSION_ID);
        } finally {
            $requestConnection->close();
            $anotherRequestConnection->close();
        }

        $this->assertFalse($isLockAvailableDuringRequest);
        $this->assertFalse($isLockAvailableBeforeCommit);
        $this->assertTrue($isLockAvailableAfterCommit);
    }

    public function testRequestsOfDifferentSessionsDoNotWaitForEachOther(): void
    {
        $requestConnection = $this->createConnection();
        $anotherRequestConnection = $this->createConnection();

        try {
            $requestConnection->beginTransaction();
            $isLockOfAnotherSessionAvailable = (new McpSessionLock($requestConnection))->executeLocked(
                self::SESSION_ID,
                fn (): bool => $this->tryLockSession($anotherRequestConnection, 'another-session'),
            );
            $requestConnection->rollBack();
        } finally {
            $requestConnection->close();
            $anotherRequestConnection->close();
        }

        $this->assertTrue($isLockOfAnotherSessionAvailable);
    }

    protected function createConnection(): Connection
    {
        return DriverManager::getConnection($this->connection->getParams());
    }

    protected function tryLockSession(Connection $connection, string $sessionId): bool
    {
        return (bool)$connection->fetchOne('SELECT pg_try_advisory_lock(hashtext(:lockKey))', ['lockKey' => 'mcp_session:' . $sessionId]);
    }
}
