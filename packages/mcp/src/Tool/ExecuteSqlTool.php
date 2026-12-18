<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Tool;

use Mcp\Capability\Attribute\McpTool;
use Mcp\Schema\Content\TextContent;
use Mcp\Schema\Result\CallToolResult;
use Shopsys\McpBundle\Component\Database\Query\SqlExecutor;
use Shopsys\McpBundle\Component\Logger\McpToolCallLogger;

class ExecuteSqlTool
{
    protected const string TOOL_NAME = 'executeSql';

    public function __construct(
        protected readonly SqlExecutor $sqlExecutor,
        protected readonly McpToolCallLogger $mcpToolCallLogger,
    ) {
    }

    /**
     * @return \Mcp\Schema\Result\CallToolResult|array{
     *     columns: list<string>,
     *     rows: list<list<string|int|float|bool|null>>,
     *     row_count: int,
     *     truncated: bool,
     *     duration_ms: float
     * }
     */
    #[McpTool(
        name: self::TOOL_NAME,
        description: <<<'TEXT'
Executes SQL through the MCP database connection and returns normalized result rows. Always include a top-level LIMIT to keep the result bounded.
The rows are lists of values in the order of the columns.
TEXT,
        outputSchema: [
            'type' => 'object',
            'properties' => [
                'columns' => [
                    'type' => 'array',
                    'items' => [
                        'type' => 'string',
                    ],
                ],
                'rows' => [
                    'type' => 'array',
                    'items' => [
                        'type' => 'array',
                        'items' => [
                            'type' => ['string', 'number', 'boolean', 'null'],
                        ],
                    ],
                ],
                'row_count' => ['type' => 'integer'],
                'truncated' => ['type' => 'boolean'],
                'duration_ms' => ['type' => 'number'],
            ],
            'required' => ['columns', 'rows', 'row_count', 'truncated', 'duration_ms'],
        ],
    )]
    public function executeSql(string $sql): CallToolResult|array
    {
        $startedAt = microtime(true);
        $inputContext = [
            'sql' => $sql,
        ];

        $sqlExecutionResult = $this->sqlExecutor->execute($sql);

        if (!$sqlExecutionResult->isValid) {
            $errorMessage = $sqlExecutionResult->errorMessage ?? 'SQL query is invalid.';

            $this->mcpToolCallLogger->logRejected(static::TOOL_NAME, $inputContext, $errorMessage, $startedAt);

            return CallToolResult::error([new TextContent($errorMessage)]);
        }

        $data = $sqlExecutionResult->data ?? [];
        $resultContext = [
            'column_count' => count($data['columns'] ?? []),
            'row_count' => $data['row_count'] ?? 0,
            'truncated' => $data['truncated'] ?? false,
        ];
        $this->mcpToolCallLogger->logSuccess(static::TOOL_NAME, $inputContext, $resultContext, $startedAt);

        return $data;
    }
}
