<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Tool\Veverka;

use Mcp\Capability\Attribute\McpTool;
use Mcp\Schema\Content\TextContent;
use Mcp\Schema\Result\CallToolResult;
use Shopsys\FrameworkBundle\Component\Veverka\Exception\VeverkaReadException;
use Shopsys\FrameworkBundle\Component\Veverka\VeverkaClient;
use Shopsys\McpBundle\Component\Logger\McpToolCallLogger;

class GetVeverkaSchemaTool
{
    protected const string TOOL_NAME = 'getVeverkaSchema';

    public function __construct(
        protected readonly VeverkaClient $veverkaClient,
        protected readonly McpToolCallLogger $mcpToolCallLogger,
    ) {
    }

    /**
     * @return \Mcp\Schema\Result\CallToolResult|array<string, mixed>
     */
    #[McpTool(
        name: self::TOOL_NAME,
        description: 'Returns the description of the analytics data of the e-shop stored in Veverka, the Shopsys analytics application: the available tables with their columns and indexes, the limits, and advice for writing queries. Call it first, before writing a query for the tool executeVeverkaSql.',
        outputSchema: [
            'type' => 'object',
            'properties' => [
                'description' => [
                    'type' => 'string',
                ],
                'time_zone' => [
                    'type' => 'string',
                ],
                'limits' => [
                    'type' => 'object',
                ],
                'tables' => [
                    'type' => 'array',
                    'items' => [
                        'type' => 'object',
                    ],
                ],
            ],
            'required' => ['tables'],
        ],
    )]
    public function getVeverkaSchema(): CallToolResult|array
    {
        $startedAt = microtime(true);

        try {
            $schema = $this->veverkaClient->getSchema();
        } catch (VeverkaReadException $exception) {
            $this->mcpToolCallLogger->logRejected(static::TOOL_NAME, [], $exception->getMessage(), $startedAt);

            return CallToolResult::error([new TextContent($exception->getMessage())]);
        }

        $this->mcpToolCallLogger->logSuccess(static::TOOL_NAME, [], [
            'returned_table_count' => count($schema['tables'] ?? []),
        ], $startedAt);

        return $schema;
    }
}
