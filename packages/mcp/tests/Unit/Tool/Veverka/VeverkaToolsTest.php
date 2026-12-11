<?php

declare(strict_types=1);

namespace Tests\McpBundle\Unit\Tool\Veverka;

use Mcp\Schema\Content\TextContent;
use Mcp\Schema\Result\CallToolResult;
use Monolog\Handler\TestHandler;
use Monolog\Logger;
use Monolog\LogRecord;
use Override;
use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Component\Veverka\VeverkaClient;
use Shopsys\FrameworkBundle\Component\Veverka\VeverkaConfig;
use Shopsys\McpBundle\Component\Logger\McpToolCallLogger;
use Shopsys\McpBundle\Tool\Veverka\ExecuteVeverkaSqlTool;
use Shopsys\McpBundle\Tool\Veverka\GetVeverkaSchemaTool;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\MockResponse;

class VeverkaToolsTest extends TestCase
{
    private const string API_READ_TOKEN = 'vvkr_secret-read-token';

    private TestHandler $logHandler;

    #[Override]
    protected function setUp(): void
    {
        $this->logHandler = new TestHandler();
    }

    public function testSchemaIsReturned(): void
    {
        $schema = [
            'description' => 'Analytics data',
            'time_zone' => 'UTC',
            'tables' => [['name' => 'search_event']],
        ];
        $tool = new GetVeverkaSchemaTool($this->createClient(new MockResponse(json_encode($schema, JSON_THROW_ON_ERROR))), $this->createMcpToolCallLogger());

        $this->assertSame($schema, $tool->getVeverkaSchema());
        $this->assertTrue($this->logHandler->hasInfoThatContains('MCP tool executed'));
    }

    public function testQueryResultIsReturned(): void
    {
        $queryResult = ['columns' => ['query', 'count'], 'rows' => [['iphone 16', 283]], 'row_count' => 1, 'truncated' => false, 'duration_ms' => 41.2];
        $tool = new ExecuteVeverkaSqlTool($this->createClient(new MockResponse(json_encode($queryResult, JSON_THROW_ON_ERROR))), $this->createMcpToolCallLogger());

        $this->assertSame($queryResult, $tool->executeVeverkaSql('SELECT query, count(*) FROM search_event GROUP BY query'));
        $this->assertTrue($this->logHandler->hasInfoThatContains('MCP tool executed'));
    }

    public function testErrorOfQueryIsReturnedToAssistant(): void
    {
        $tool = new ExecuteVeverkaSqlTool(
            $this->createClient(new MockResponse('{"error": "syntax error at or near \"FORM\""}', ['http_code' => 400])),
            $this->createMcpToolCallLogger(),
        );

        $result = $tool->executeVeverkaSql('SELECT 1 FORM search_event');

        $this->assertErrorResult('syntax error at or near "FORM"', $result);
        $this->assertTrue($this->logHandler->hasWarningThatContains('MCP tool rejected'));
    }

    public function testMissingConfigurationIsReturnedToAssistant(): void
    {
        $httpClient = new MockHttpClient();
        $client = new VeverkaClient($httpClient, new Logger('veverka', [$this->logHandler]), new VeverkaConfig('', '', ''));

        $this->assertErrorResult('Reading from Veverka is not configured on this stage.', (new GetVeverkaSchemaTool($client, $this->createMcpToolCallLogger()))->getVeverkaSchema());
        $this->assertErrorResult('Reading from Veverka is not configured on this stage.', (new ExecuteVeverkaSqlTool($client, $this->createMcpToolCallLogger()))->executeVeverkaSql('SELECT 1'));
        $this->assertSame(0, $httpClient->getRequestsCount());
    }

    public function testTokenIsNeitherReturnedNorLoggedWhenItIsRejected(): void
    {
        $tool = new ExecuteVeverkaSqlTool(
            $this->createClient(new MockResponse('{"error": "Invalid token."}', ['http_code' => 401])),
            $this->createMcpToolCallLogger(),
        );

        $result = $tool->executeVeverkaSql('SELECT 1');

        $this->assertInstanceOf(CallToolResult::class, $result);
        $this->assertTrue($result->isError);
        $this->assertStringNotContainsString(self::API_READ_TOKEN, json_encode($result, JSON_THROW_ON_ERROR));
        $this->assertTrue($this->logHandler->hasErrorRecords());
        $this->assertStringNotContainsString(self::API_READ_TOKEN, $this->getLoggedText());
    }

    private function assertErrorResult(string $expectedMessage, mixed $result): void
    {
        $this->assertInstanceOf(CallToolResult::class, $result);
        $this->assertTrue($result->isError);
        $this->assertInstanceOf(TextContent::class, $result->content[0]);
        $this->assertSame($expectedMessage, $result->content[0]->text);
    }

    private function createClient(MockResponse $response): VeverkaClient
    {
        return new VeverkaClient(
            new MockHttpClient($response),
            new Logger('veverka', [$this->logHandler]),
            new VeverkaConfig('https://veverka.test', 'write-token', self::API_READ_TOKEN),
        );
    }

    private function createMcpToolCallLogger(): McpToolCallLogger
    {
        return new McpToolCallLogger(new Logger('mcp', [$this->logHandler]));
    }

    private function getLoggedText(): string
    {
        return json_encode(
            array_map(static fn (LogRecord $logRecord) => [$logRecord->message, $logRecord->context], $this->logHandler->getRecords()),
            JSON_THROW_ON_ERROR,
        );
    }
}
