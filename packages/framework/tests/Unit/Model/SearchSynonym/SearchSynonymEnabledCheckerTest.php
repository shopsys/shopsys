<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Model\SearchSynonym;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Component\Domain\Config\DomainConfig;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymDisabledDomainIdsProviderInterface;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymEnabledChecker;

class SearchSynonymEnabledCheckerTest extends TestCase
{
    /**
     * @return iterable<string, array{disabledDomainIdsOfProviders: int[][], expectedEnabledDomainIds: int[]}>
     */
    public static function getEnabledDomainIdsData(): iterable
    {
        yield 'no provider' => [
            'disabledDomainIdsOfProviders' => [],
            'expectedEnabledDomainIds' => [1, 2, 3],
        ];

        yield 'provider disabling no domain' => [
            'disabledDomainIdsOfProviders' => [[]],
            'expectedEnabledDomainIds' => [1, 2, 3],
        ];

        yield 'domains disabled by more providers' => [
            'disabledDomainIdsOfProviders' => [[1], [3, 1]],
            'expectedEnabledDomainIds' => [2],
        ];

        yield 'all domains disabled' => [
            'disabledDomainIdsOfProviders' => [[1, 2, 3]],
            'expectedEnabledDomainIds' => [],
        ];
    }

    /**
     * @param int[][] $disabledDomainIdsOfProviders
     * @param int[] $expectedEnabledDomainIds
     */
    #[DataProvider('getEnabledDomainIdsData')]
    public function testSynonymsAreEnabledOnlyOnDomainsNotDisabledByAnyProvider(
        array $disabledDomainIdsOfProviders,
        array $expectedEnabledDomainIds,
    ): void {
        $domainStub = $this->createStub(Domain::class);
        $domainStub->method('getAllIncludingDomainConfigsWithoutDataCreated')->willReturn(array_map(
            fn (int $domainId) => $this->createConfiguredStub(DomainConfig::class, ['getId' => $domainId]),
            [1, 2, 3],
        ));

        $providers = array_map(
            fn (array $disabledDomainIds) => $this->createConfiguredStub(
                SearchSynonymDisabledDomainIdsProviderInterface::class,
                ['getDisabledDomainIds' => $disabledDomainIds],
            ),
            $disabledDomainIdsOfProviders,
        );

        $checker = new SearchSynonymEnabledChecker($domainStub, $providers);

        $this->assertSame($expectedEnabledDomainIds, $checker->getEnabledDomainIds());
        $this->assertSame($expectedEnabledDomainIds !== [], $checker->isEnabledOnAnyDomain());

        foreach ([1, 2, 3] as $domainId) {
            $this->assertSame(in_array($domainId, $expectedEnabledDomainIds, true), $checker->isEnabledForDomain($domainId));
        }
    }
}
