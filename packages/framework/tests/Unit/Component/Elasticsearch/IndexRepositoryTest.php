<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Component\Elasticsearch;

use Elasticsearch\Client;
use Elasticsearch\Namespaces\IndicesNamespace;
use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Component\Elasticsearch\IndexDefinition;
use Shopsys\FrameworkBundle\Component\Elasticsearch\IndexRepository;

class IndexRepositoryTest extends TestCase
{
    public function testReindexRefreshesSourceIndexAndCopiedDocuments(): void
    {
        $calls = [];

        $indicesNamespaceStub = $this->createStub(IndicesNamespace::class);
        $indicesNamespaceStub->method('refresh')->willReturnCallback(function (array $params) use (&$calls): array {
            $calls[] = ['refresh', $params['index']];

            return [];
        });

        $clientStub = $this->createStub(Client::class);
        $clientStub->method('indices')->willReturn($indicesNamespaceStub);
        $clientStub->method('reindex')->willReturnCallback(function (array $params) use (&$calls): array {
            $calls[] = ['reindex', $params['body']['source']['index'], $params['body']['dest']['index'], $params['refresh']];

            return [];
        });

        (new IndexRepository($clientStub))->reindex('source_index', 'destination_index');

        $this->assertSame(
            [
                ['refresh', 'source_index'],
                ['reindex', 'source_index', 'destination_index', true],
            ],
            $calls,
        );
    }

    public function testDeleteNotPresentDeletesFromTheIndexByItsAlias(): void
    {
        $indexDefinitionStub = $this->createStub(IndexDefinition::class);
        $indexDefinitionStub->method('getIndexAlias')->willReturn('product_1');
        $indexDefinitionStub->method('getVersionedIndexName')->willReturn('product_1_replacedbymigration');

        $clientMock = $this->createMock(Client::class);
        $clientMock->expects($this->once())->method('deleteByQuery')->with(
            $this->callback(fn (array $params): bool => $params['index'] === 'product_1'),
        );

        (new IndexRepository($clientMock))->deleteNotPresent($indexDefinitionStub, [1, 2]);
    }
}
