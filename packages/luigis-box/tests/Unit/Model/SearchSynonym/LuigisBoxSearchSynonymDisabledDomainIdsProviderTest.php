<?php

declare(strict_types=1);

namespace Tests\LuigisBoxBundle\Unit\Model\SearchSynonym;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\LuigisBoxBundle\Model\SearchSynonym\LuigisBoxSearchSynonymDisabledDomainIdsProvider;

class LuigisBoxSearchSynonymDisabledDomainIdsProviderTest extends TestCase
{
    /**
     * @return iterable<string, array{luigisBoxEnabledDomainIds: string, expectedDisabledDomainIds: int[]}>
     */
    public static function getDisabledDomainIdsData(): iterable
    {
        yield 'Luigi\'s Box disabled everywhere' => [
            'luigisBoxEnabledDomainIds' => '',
            'expectedDisabledDomainIds' => [],
        ];

        yield 'Luigi\'s Box enabled on some domains' => [
            'luigisBoxEnabledDomainIds' => '1,3',
            'expectedDisabledDomainIds' => [1, 3],
        ];

        yield 'ignores spaces and empty items' => [
            'luigisBoxEnabledDomainIds' => ' 1, ,3 ,',
            'expectedDisabledDomainIds' => [1, 3],
        ];
    }

    /**
     * @param int[] $expectedDisabledDomainIds
     */
    #[DataProvider('getDisabledDomainIdsData')]
    public function testSynonymsAreDisabledOnDomainsWithLuigisBox(
        string $luigisBoxEnabledDomainIds,
        array $expectedDisabledDomainIds,
    ): void {
        $provider = new LuigisBoxSearchSynonymDisabledDomainIdsProvider($luigisBoxEnabledDomainIds);

        $this->assertSame($expectedDisabledDomainIds, $provider->getDisabledDomainIds());
    }
}
