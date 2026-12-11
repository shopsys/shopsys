<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Tool\Veverka;

use Mcp\Capability\Attribute\McpTool;
use Mcp\Schema\Content\TextContent;
use Mcp\Schema\Result\CallToolResult;
use Shopsys\FrameworkBundle\Component\Veverka\Exception\VeverkaReadException;
use Shopsys\FrameworkBundle\Component\Veverka\VeverkaClient;
use Shopsys\McpBundle\Component\Logger\McpToolCallLogger;

class ExecuteVeverkaSqlTool
{
    protected const string TOOL_NAME = 'executeVeverkaSql';

    public function __construct(
        protected readonly VeverkaClient $veverkaClient,
        protected readonly McpToolCallLogger $mcpToolCallLogger,
    ) {
    }

    /**
     * @return \Mcp\Schema\Result\CallToolResult|array{columns: string[], rows: array<int, array<int, mixed>>, row_count: int, truncated: bool, duration_ms: float}
     */
    #[McpTool(
        name: self::TOOL_NAME,
        description: <<<'TEXT'
Executes one read-only PostgreSQL query on the analytics data of the e-shop in Veverka, the Shopsys analytics application. Get the tables and columns with the tool getVeverkaSchema first.
The data are in a separate database of Veverka, not in the database of the e-shop, so the tables of the e-shop (e.g. products) cannot be joined; get them with the tool executeSql and combine the results.
Times are stored in UTC; for days in the Czech Republic group by e.g. (<time column> AT TIME ZONE 'Europe/Prague')::date.
Always filter by a time range of an indexed time column and prefer aggregations to listing rows.
The rows are lists of values in the order of the columns. When the result is truncated, narrow the query (shorter time range, aggregation, LIMIT).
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
            'required' => ['columns', 'rows', 'row_count', 'truncated'],
        ],
    )]
    public function executeVeverkaSql(string $sql): CallToolResult|array
    {
        $startedAt = microtime(true);
        $inputContext = [
            'sql' => $sql,
        ];

        try {
            $result = $this->veverkaClient->query($sql);
        } catch (VeverkaReadException $exception) {
            $this->mcpToolCallLogger->logRejected(static::TOOL_NAME, $inputContext, $exception->getMessage(), $startedAt);

            return CallToolResult::error([new TextContent($exception->getMessage())]);
        }

        $this->mcpToolCallLogger->logSuccess(static::TOOL_NAME, $inputContext, [
            'column_count' => count($result['columns']),
            'row_count' => $result['row_count'],
            'truncated' => $result['truncated'],
        ], $startedAt);

        return $result;
    }
}
