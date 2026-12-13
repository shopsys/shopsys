<?php

declare(strict_types=1);

namespace Tests\LuigisBoxBundle\Unit\Model\SearchSynonym;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Component\Domain\Config\DomainConfig;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\LuigisBoxBundle\Model\SearchSynonym\LuigisBoxSearchSynonymEnabledChecker;

class LuigisBoxSearchSynonymEnabledCheckerTest extends TestCase
{
    /**
     * @return iterable<string, array{luigisBoxEnabledDomainIds: string, expectedEnabledDomainIds: int[]}>
     */
    public static function getEnabledDomainIdsData(): iterable
    {
        yield 'Luigi\'s Box disabled everywhere' => [
            'luigisBoxEnabledDomainIds' => '',
            'expectedEnabledDomainIds' => [1, 2, 3],
        ];

        yield 'Luigi\'s Box enabled on some domains' => [
            'luigisBoxEnabledDomainIds' => '1,3',
            'expectedEnabledDomainIds' => [2],
        ];

        yield 'Luigi\'s Box enabled on all domains' => [
            'luigisBoxEnabledDomainIds' => '1,2,3',
            'expectedEnabledDomainIds' => [],
        ];
    }

    /**
     * @param int[] $expectedEnabledDomainIds
     */
    #[DataProvider('getEnabledDomainIdsData')]
    public function testSynonymsAreEnabledOnlyOnDomainsWithoutLuigisBox(
        string $luigisBoxEnabledDomainIds,
        array $expectedEnabledDomainIds,
    ): void {
        $domainStub = $this->createStub(Domain::class);
        $domainStub->method('getAllIncludingDomainConfigsWithoutDataCreated')->willReturn(array_map(
            fn (int $domainId) => $this->createConfiguredStub(DomainConfig::class, ['getId' => $domainId]),
            [1, 2, 3],
        ));

        $checker = new LuigisBoxSearchSynonymEnabledChecker($domainStub, $luigisBoxEnabledDomainIds);

        $this->assertSame($expectedEnabledDomainIds, $checker->getEnabledDomainIds());
        $this->assertSame($expectedEnabledDomainIds !== [], $checker->isEnabledOnAnyDomain());
    }
}
