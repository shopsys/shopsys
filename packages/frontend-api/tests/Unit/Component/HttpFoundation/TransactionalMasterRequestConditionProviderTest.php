<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Unit\Component\HttpFoundation;

use Overblog\GraphQLBundle\Request\Parser;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\FrontendApiBundle\Component\HttpFoundation\GraphqlOperationTypeResolver;
use Shopsys\FrontendApiBundle\Component\HttpFoundation\TransactionalMasterRequestConditionProvider;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\HttpKernelInterface;

class TransactionalMasterRequestConditionProviderTest extends TestCase
{
    private const string GRAPHQL_ENDPOINT_ROUTE = 'overblog_graphql_endpoint';
    private const string GRAPHQL_BATCH_ENDPOINT_ROUTE = 'overblog_graphql_batch_endpoint';
    private const string QUERY = 'query { products { totalCount } }';
    private const string MUTATION = 'mutation { Logout }';

    #[DataProvider('shouldBeginTransactionDataProvider')]
    public function testShouldBeginTransaction(
        Request $request,
        string $route,
        bool $expectedShouldBeginTransaction,
    ): void {
        $request->attributes->set('_route', $route);
        $requestEvent = new RequestEvent(
            $this->createStub(HttpKernelInterface::class),
            $request,
            HttpKernelInterface::MAIN_REQUEST,
        );
        $transactionalMasterRequestConditionProvider = new TransactionalMasterRequestConditionProvider(
            new GraphqlOperationTypeResolver(),
            new Parser(),
        );

        $actualShouldBeginTransaction = $transactionalMasterRequestConditionProvider->shouldBeginTransaction($requestEvent);

        $this->assertSame($expectedShouldBeginTransaction, $actualShouldBeginTransaction);
    }

    /**
     * @return iterable<string, array{request: \Symfony\Component\HttpFoundation\Request, route: string, expectedShouldBeginTransaction: bool}>
     */
    public static function shouldBeginTransactionDataProvider(): iterable
    {
        yield 'query in a JSON body' => [
            'request' => self::createJsonRequest('/graphql/', json_encode(['query' => self::QUERY], JSON_THROW_ON_ERROR)),
            'route' => self::GRAPHQL_ENDPOINT_ROUTE,
            'expectedShouldBeginTransaction' => false,
        ];

        yield 'query in a form-encoded body' => [
            'request' => Request::create('/graphql/', Request::METHOD_POST, ['query' => self::QUERY]),
            'route' => self::GRAPHQL_ENDPOINT_ROUTE,
            'expectedShouldBeginTransaction' => false,
        ];

        yield 'mutation in a JSON body' => [
            'request' => self::createJsonRequest('/graphql/', json_encode(['query' => self::MUTATION], JSON_THROW_ON_ERROR)),
            'route' => self::GRAPHQL_ENDPOINT_ROUTE,
            'expectedShouldBeginTransaction' => true,
        ];

        yield 'mutation in the URL query string overriding a query in the body' => [
            'request' => self::createJsonRequest(
                '/graphql/?' . http_build_query(['query' => self::MUTATION]),
                json_encode(['query' => self::QUERY], JSON_THROW_ON_ERROR),
            ),
            'route' => self::GRAPHQL_ENDPOINT_ROUTE,
            'expectedShouldBeginTransaction' => true,
        ];

        yield 'body that is not a valid JSON' => [
            'request' => self::createJsonRequest('/graphql/', 'not a json'),
            'route' => self::GRAPHQL_ENDPOINT_ROUTE,
            'expectedShouldBeginTransaction' => true,
        ];

        yield 'query on the batch route' => [
            'request' => self::createJsonRequest(
                '/graphql/batch/?' . http_build_query(['query' => self::QUERY]),
                json_encode([['query' => self::QUERY]], JSON_THROW_ON_ERROR),
            ),
            'route' => self::GRAPHQL_BATCH_ENDPOINT_ROUTE,
            'expectedShouldBeginTransaction' => true,
        ];
    }

    private static function createJsonRequest(string $uri, string $content): Request
    {
        return Request::create($uri, Request::METHOD_POST, server: ['CONTENT_TYPE' => 'application/json'], content: $content);
    }
}
