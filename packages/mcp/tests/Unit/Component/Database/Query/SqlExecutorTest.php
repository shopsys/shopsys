<?php

declare(strict_types=1);

namespace Tests\McpBundle\Unit\Component\Database\Query;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Driver\PDO\Exception as PdoDriverException;
use Doctrine\DBAL\Exception as DbalException;
use Doctrine\DBAL\Exception\DriverException;
use Doctrine\DBAL\Query;
use Doctrine\DBAL\Result;
use PDOException;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use RuntimeException;
use Shopsys\McpBundle\Component\Database\Query\QueryResultMcpNormalizer;
use Shopsys\McpBundle\Component\Database\Query\SqlExecutionResult;
use Shopsys\McpBundle\Component\Database\Query\SqlExecutor;
use Shopsys\McpBundle\Component\Database\Query\SqlQueryValidationResult;
use Shopsys\McpBundle\Component\Database\Query\SqlQueryValidator;

class SqlExecutorTest extends TestCase
{
    private const int MAX_RETURNED_ROWS = 2;
    private const string SIMPLE_SELECT_SQL = 'SELECT id FROM products LIMIT 5';

    public function testExecuteReturnsInvalidResultWhenValidationFails(): void
    {
        $sqlExecutor = $this->createSqlExecutor(
            $this->createStub(Connection::class),
            SqlQueryValidationResult::createInvalid('SQL query is invalid.'),
        );

        $sqlExecutionResult = $sqlExecutor->execute(self::SIMPLE_SELECT_SQL);

        $this->assertEquals(
            SqlExecutionResult::createInvalid('SQL query is invalid.'),
            $sqlExecutionResult,
        );
    }

    public function testExecuteReturnsInvalidResultWhenDatabaseExecutionFails(): void
    {
        $mcpConnection = $this->createStub(Connection::class);
        $mcpConnection->method('executeQuery')
            ->willThrowException(new class('Database execution failed.') extends RuntimeException implements DbalException {
            });

        $sqlExecutor = $this->createSqlExecutor(
            $mcpConnection,
            SqlQueryValidationResult::createValid(self::SIMPLE_SELECT_SQL),
        );

        $sqlExecutionResult = $sqlExecutor->execute(self::SIMPLE_SELECT_SQL);

        $this->assertEquals(
            SqlExecutionResult::createInvalid('SQL execution failed.'),
            $sqlExecutionResult,
        );
    }

    #[DataProvider('getSystemUnavailableSqlStatesData')]
    public function testExecuteReturnsSystemUnavailableResultWhenDatabaseCannotBeReached(string $sqlState): void
    {
        $mcpConnection = $this->createStub(Connection::class);
        $mcpConnection->method('executeQuery')
            ->willThrowException($this->createDriverException($sqlState));

        $sqlExecutor = $this->createSqlExecutor(
            $mcpConnection,
            SqlQueryValidationResult::createValid(self::SIMPLE_SELECT_SQL),
        );

        $sqlExecutionResult = $sqlExecutor->execute(self::SIMPLE_SELECT_SQL);

        $this->assertEquals(
            SqlExecutionResult::createInvalid('System is temporarily unavailable, try it later.'),
            $sqlExecutionResult,
        );
    }

    /**
     * @return iterable<string, array{sqlState: string}>
     */
    public static function getSystemUnavailableSqlStatesData(): iterable
    {
        yield 'too many connections' => [
            'sqlState' => SqlExecutor::POSTGRES_TOO_MANY_CONNECTIONS_SQLSTATE,
        ];

        yield 'connection exception' => [
            'sqlState' => '08006',
        ];

        yield 'cannot connect now' => [
            'sqlState' => SqlExecutor::POSTGRES_CANNOT_CONNECT_NOW_SQLSTATE,
        ];

        yield 'lock not available' => [
            'sqlState' => SqlExecutor::POSTGRES_LOCK_NOT_AVAILABLE_SQLSTATE,
        ];
    }

    #[DataProvider('getUndefinedObjectSqlStatesData')]
    public function testExecuteReturnsActionableMessageWhenQueryReferencesUndefinedColumnOrTable(
        string $sqlState,
        string $expectedErrorMessage,
    ): void {
        $mcpConnection = $this->createStub(Connection::class);
        $mcpConnection->method('executeQuery')
            ->willThrowException($this->createDriverException($sqlState));

        $sqlExecutor = $this->createSqlExecutor(
            $mcpConnection,
            SqlQueryValidationResult::createValid(self::SIMPLE_SELECT_SQL),
        );

        $sqlExecutionResult = $sqlExecutor->execute(self::SIMPLE_SELECT_SQL);

        $this->assertEquals(
            SqlExecutionResult::createInvalid($expectedErrorMessage),
            $sqlExecutionResult,
        );
    }

    /**
     * @return iterable<string, array{sqlState: string, expectedErrorMessage: string}>
     */
    public static function getUndefinedObjectSqlStatesData(): iterable
    {
        yield 'hidden or misspelled column' => [
            'sqlState' => SqlExecutor::POSTGRES_UNDEFINED_COLUMN_SQLSTATE,
            'expectedErrorMessage' => SqlExecutor::ERROR_UNDEFINED_COLUMN,
        ];

        yield 'misspelled table or cte referenced outside of its scope' => [
            'sqlState' => SqlExecutor::POSTGRES_UNDEFINED_TABLE_SQLSTATE,
            'expectedErrorMessage' => SqlExecutor::ERROR_UNDEFINED_TABLE,
        ];
    }

    public function testExecuteNamesUndefinedColumnWrittenInQuery(): void
    {
        $sql = 'SELECT p.calculated_visibility FROM products p LIMIT 5';
        $mcpConnection = $this->createStub(Connection::class);
        $mcpConnection->method('executeQuery')
            ->willThrowException($this->createDriverException(
                SqlExecutor::POSTGRES_UNDEFINED_COLUMN_SQLSTATE,
                "ERROR:  column p.calculated_visibility does not exist\nLINE 1: SELECT p.calculated_visibility FROM products p LIMIT 5\n               ^",
            ));

        $sqlExecutionResult = $this->createSqlExecutor(
            $mcpConnection,
            SqlQueryValidationResult::createValid($sql),
        )->execute($sql);

        $this->assertEquals(
            SqlExecutionResult::createInvalid(sprintf(SqlExecutor::ERROR_UNDEFINED_NAMED_COLUMN_FORMAT, 'p.calculated_visibility')),
            $sqlExecutionResult,
        );
    }

    public function testExecuteDoesNotNameUndefinedColumnMissingInQuery(): void
    {
        $mcpConnection = $this->createStub(Connection::class);
        $mcpConnection->method('executeQuery')
            ->willThrowException($this->createDriverException(
                SqlExecutor::POSTGRES_UNDEFINED_COLUMN_SQLSTATE,
                'ERROR:  column "password" does not exist',
            ));

        $sqlExecutionResult = $this->createSqlExecutor(
            $mcpConnection,
            SqlQueryValidationResult::createValid(self::SIMPLE_SELECT_SQL),
        )->execute(self::SIMPLE_SELECT_SQL);

        $this->assertEquals(
            SqlExecutionResult::createInvalid(SqlExecutor::ERROR_UNDEFINED_COLUMN),
            $sqlExecutionResult,
        );
    }

    public function testExecuteReturnsRowsAsListsOfValuesInOrderOfColumns(): void
    {
        $sqlExecutionResult = $this->executeWithQueryResult(
            ['id', 'id'],
            [[1, 10]],
        );

        $this->assertTrue($sqlExecutionResult->isValid);
        $this->assertSame(['id', 'id'], $sqlExecutionResult->data['columns'] ?? null);
        $this->assertSame([[1, 10]], $sqlExecutionResult->data['rows'] ?? null);
        $this->assertSame(1, $sqlExecutionResult->data['row_count'] ?? null);
        $this->assertFalse($sqlExecutionResult->data['truncated'] ?? null);
    }

    public function testExecuteReturnsColumnsOfEmptyResult(): void
    {
        $sqlExecutionResult = $this->executeWithQueryResult(['id'], []);

        $this->assertSame(['id'], $sqlExecutionResult->data['columns'] ?? null);
        $this->assertSame([], $sqlExecutionResult->data['rows'] ?? null);
    }

    public function testExecuteReturnsAtMostConfiguredNumberOfRowsAndMarksResultTruncated(): void
    {
        $sqlExecutionResult = $this->executeWithQueryResult(
            ['id'],
            [[1], [2], [3]],
        );

        $this->assertSame(2, $sqlExecutionResult->data['row_count'] ?? null);
        $this->assertSame([[1], [2]], $sqlExecutionResult->data['rows'] ?? null);
        $this->assertTrue($sqlExecutionResult->data['truncated'] ?? null);
    }

    /**
     * @param list<string> $columnNames
     * @param list<list<mixed>> $rows
     */
    private function executeWithQueryResult(array $columnNames, array $rows): SqlExecutionResult
    {
        $queryResult = $this->createStub(Result::class);
        $queryResult->method('columnCount')->willReturn(count($columnNames));
        $queryResult->method('getColumnName')->willReturnCallback(fn (int $index): string => $columnNames[$index]);
        $queryResult->method('fetchNumeric')->willReturnOnConsecutiveCalls(...[...$rows, false]);

        $mcpConnection = $this->createStub(Connection::class);
        $mcpConnection->method('executeQuery')
            ->willReturn($queryResult);

        return $this->createSqlExecutor(
            $mcpConnection,
            SqlQueryValidationResult::createValid(self::SIMPLE_SELECT_SQL),
        )->execute(self::SIMPLE_SELECT_SQL);
    }

    private function createSqlExecutor(
        Connection $mcpConnection,
        SqlQueryValidationResult $sqlQueryValidationResult,
    ): SqlExecutor {
        $sqlQueryValidator = $this->createStub(SqlQueryValidator::class);
        $sqlQueryValidator->method('validate')->willReturn($sqlQueryValidationResult);

        return new SqlExecutor(
            $mcpConnection,
            new QueryResultMcpNormalizer(),
            $sqlQueryValidator,
            self::MAX_RETURNED_ROWS,
        );
    }

    private function createDriverException(
        string $sqlState,
        string $message = 'Database cannot be reached.',
    ): DriverException {
        $pdoException = new PDOException($message);
        $pdoException->errorInfo = [$sqlState, 0, $message];

        return new DriverException(
            PdoDriverException::new($pdoException),
            new Query(self::SIMPLE_SELECT_SQL, [], []),
        );
    }
}
