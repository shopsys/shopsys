<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Component\Database\Query;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Driver\Exception as DbalDriverException;
use Doctrine\DBAL\Exception as DbalException;
use Doctrine\DBAL\Result;
use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;

class SqlExecutor
{
    protected const string ERROR_EXECUTION_FAILED = 'SQL execution failed.';
    protected const string ERROR_SYSTEM_UNAVAILABLE = 'System is temporarily unavailable, try it later.';
    public const string ERROR_UNDEFINED_COLUMN = 'The SQL query references a column that does not exist or is not exposed through MCP. Use getDatabaseSchema to see the exposed columns.';
    public const string ERROR_UNDEFINED_NAMED_COLUMN_FORMAT = 'The SQL query references the column "%s", which does not exist or is not exposed through MCP. Use getDatabaseSchema to see the exposed columns.';
    public const string ERROR_UNDEFINED_TABLE = 'The SQL query references a table that does not exist. Use getDatabaseTableNames to see the exposed tables.';
    public const string POSTGRES_TOO_MANY_CONNECTIONS_SQLSTATE = '53300';
    public const string POSTGRES_CANNOT_CONNECT_NOW_SQLSTATE = '57P03';
    public const string POSTGRES_LOCK_NOT_AVAILABLE_SQLSTATE = '55P03';
    public const string POSTGRES_UNDEFINED_COLUMN_SQLSTATE = '42703';
    public const string POSTGRES_UNDEFINED_TABLE_SQLSTATE = '42P01';
    protected const string POSTGRES_CONNECTION_EXCEPTION_SQLSTATE_PREFIX = '08';

    public function __construct(
        protected readonly Connection $mcpConnection,
        protected readonly QueryResultMcpNormalizer $queryResultMcpNormalizer,
        protected readonly SqlQueryValidator $sqlQueryValidator,
        protected readonly int $maxReturnedRows,
    ) {
    }

    public function execute(string $sql): SqlExecutionResult
    {
        $sqlQueryValidationResult = $this->sqlQueryValidator->validate($sql);

        if (!$sqlQueryValidationResult->isValid || $sqlQueryValidationResult->singleStatementSql === null) {
            return ExtendedClassNameResolver::resolve(SqlExecutionResult::class)::createInvalid($sqlQueryValidationResult->errorMessage ?? 'SQL query is invalid.');
        }

        $singleStatementSql = $sqlQueryValidationResult->singleStatementSql;

        $startedAt = microtime(true);

        try {
            $data = $this->executeQuery($singleStatementSql);
        } catch (DbalException $exception) {
            return ExtendedClassNameResolver::resolve(SqlExecutionResult::class)::createInvalid($this->getExecutionErrorMessage($exception, $singleStatementSql));
        }

        $data['duration_ms'] = round((microtime(true) - $startedAt) * 1000, 3);

        return ExtendedClassNameResolver::resolve(SqlExecutionResult::class)::createValid($data);
    }

    /**
     * The result has the same shape as the one of the tool executeVeverkaSql, so that the AI client reads both the same way.
     * The rows are lists of values in the order of the columns, which keeps the columns of the same name (e.g. two ids of joined tables).
     *
     * @return array{columns: list<string>, rows: list<list<string|int|float|bool|null>>, row_count: int, truncated: bool}
     */
    protected function executeQuery(string $sql): array
    {
        $result = $this->mcpConnection->executeQuery($sql);

        try {
            $rows = $this->fetchLimitedRows($result);
            $truncated = count($rows) > $this->maxReturnedRows;
            $rows = array_slice($rows, 0, $this->maxReturnedRows);

            return [
                'columns' => $this->getColumnNames($result),
                'rows' => $this->queryResultMcpNormalizer->normalizeRows($rows),
                'row_count' => count($rows),
                'truncated' => $truncated,
            ];
        } finally {
            $result->free();
        }
    }

    /**
     * @return list<string>
     */
    protected function getColumnNames(Result $result): array
    {
        $columnNames = [];

        for ($columnIndex = 0; $columnIndex < $result->columnCount(); $columnIndex++) {
            $columnNames[] = $result->getColumnName($columnIndex);
        }

        return $columnNames;
    }

    /**
     * The database error is never passed on, its message and hints could reveal the hidden columns.
     * Only the errors the MCP client can act upon by itself get a message of their own.
     */
    protected function getExecutionErrorMessage(DbalException $exception, string $sql): string
    {
        if ($this->isSystemUnavailableException($exception)) {
            return self::ERROR_SYSTEM_UNAVAILABLE;
        }

        return match ($this->findSqlState($exception)) {
            self::POSTGRES_UNDEFINED_COLUMN_SQLSTATE => $this->getUndefinedColumnErrorMessage($exception, $sql),
            self::POSTGRES_UNDEFINED_TABLE_SQLSTATE => self::ERROR_UNDEFINED_TABLE,
            default => self::ERROR_EXECUTION_FAILED,
        };
    }

    /**
     * Only the name of the column is taken from the database error, never its hint, which can suggest a similar hidden column.
     * The name is passed on only when the query itself contains it, so the client learns nothing it has not written.
     */
    protected function getUndefinedColumnErrorMessage(DbalException $exception, string $sql): string
    {
        if (
            preg_match('/ERROR:\s+column "?(.+?)"? does not exist$/m', $exception->getMessage(), $matches) === 1
            && stripos($sql, $matches[1]) !== false
        ) {
            return sprintf(self::ERROR_UNDEFINED_NAMED_COLUMN_FORMAT, $matches[1]);
        }

        return self::ERROR_UNDEFINED_COLUMN;
    }

    protected function isSystemUnavailableException(DbalException $exception): bool
    {
        $sqlState = $this->findSqlState($exception);

        return $sqlState !== null
            && (
                str_starts_with($sqlState, self::POSTGRES_CONNECTION_EXCEPTION_SQLSTATE_PREFIX)
                || $sqlState === self::POSTGRES_TOO_MANY_CONNECTIONS_SQLSTATE
                || $sqlState === self::POSTGRES_CANNOT_CONNECT_NOW_SQLSTATE
                || $sqlState === self::POSTGRES_LOCK_NOT_AVAILABLE_SQLSTATE
            );
    }

    protected function findSqlState(DbalException $exception): ?string
    {
        for ($current = $exception; $current !== null; $current = $current->getPrevious()) {
            if ($current instanceof DbalDriverException && $current->getSQLState() !== null) {
                return $current->getSQLState();
            }
        }

        return null;
    }

    /**
     * Fetches one row more than is returned, to tell whether the result is truncated.
     *
     * @return list<list<mixed>>
     */
    protected function fetchLimitedRows(Result $result): array
    {
        $rows = [];

        for ($fetchedRowCount = 0; $fetchedRowCount <= $this->maxReturnedRows; $fetchedRowCount++) {
            $row = $result->fetchNumeric();

            if ($row === false) {
                break;
            }

            $rows[] = $row;
        }

        return $rows;
    }
}
