<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Component\Database\Query;

class SqlExecutionResult
{
    /**
     * @param array{
     *     columns: list<string>,
     *     rows: list<list<string|int|float|bool|null>>,
     *     row_count: int,
     *     truncated: bool,
     *     duration_ms: float
     * }|null $data
     */
    protected function __construct(
        public readonly bool $isValid,
        public readonly ?array $data,
        public readonly ?string $errorMessage,
    ) {
    }

    /**
     * @param array{
     *     columns: list<string>,
     *     rows: list<list<string|int|float|bool|null>>,
     *     row_count: int,
     *     truncated: bool,
     *     duration_ms: float
     * } $data
     */
    public static function createValid(array $data): self
    {
        return new self(true, $data, null);
    }

    public static function createInvalid(string $errorMessage): self
    {
        return new self(false, null, $errorMessage);
    }
}
