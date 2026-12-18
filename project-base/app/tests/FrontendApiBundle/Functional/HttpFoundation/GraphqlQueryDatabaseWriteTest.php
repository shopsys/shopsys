<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\HttpFoundation;

use Shopsys\FrameworkBundle\Component\Setting\Setting;
use Shopsys\FrontendApiBundle\Model\Resolver\Settings\CspHeaderQuery;
use Tests\FrontendApiBundle\Test\GraphQlTestCase;

final class GraphqlQueryDatabaseWriteTest extends GraphQlTestCase
{
    private const string CSP_HEADER_WRITTEN_BY_QUERY = "default-src 'none'";

    public function testQueryWritingToDatabaseIsReported(): void
    {
        $databaseWritingCspHeaderQueryStub = $this->createStub(CspHeaderQuery::class);
        $databaseWritingCspHeaderQueryStub->method('cspHeaderQuery')
            ->willReturnCallback(function (): string {
                $this->setting->set(Setting::CSP_HEADER, self::CSP_HEADER_WRITTEN_BY_QUERY);

                return self::CSP_HEADER_WRITTEN_BY_QUERY;
            });
        self::getContainer()->set(CspHeaderQuery::class, $databaseWritingCspHeaderQueryStub);

        $response = $this->getResponseContentForGql(__DIR__ . '/../_graphql/query/CspHeaderSettingsQuery.graphql');

        $errors = $this->getErrorsFromResponse($response);
        $this->assertCount(1, $errors);
        $this->assertSame(['settings', 'cspHeader'], $errors[0]['path']);
        $this->assertSame(500, $errors[0]['extensions']['code']);
    }
}
