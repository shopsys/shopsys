<?php

declare(strict_types=1);

namespace Shopsys\Releaser\Tests;

use DateTimeImmutable;
use InvalidArgumentException;
use Iterator;
use Override;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\Releaser\ExpiredCooldownExceptionsRemover;

final class ExpiredCooldownExceptionsRemoverTest extends TestCase
{
    private const string NOW = '2026-12-14T12:00:00+00:00';

    private const string RESOURCES_DIRECTORY = __DIR__ . '/Resources/ExpiredCooldownExceptionsRemover';

    private const string PERIOD_IN_COMPOSER_JSON = '7 days';

    private ExpiredCooldownExceptionsRemover $expiredCooldownExceptionsRemover;

    private string $composerJsonPath;

    #[Override]
    protected function setUp(): void
    {
        $this->expiredCooldownExceptionsRemover = new ExpiredCooldownExceptionsRemover(
            self::RESOURCES_DIRECTORY . '/metadata/%s.json',
        );
        $this->composerJsonPath = tempnam(sys_get_temp_dir(), 'composer-json');
    }

    #[Override]
    protected function tearDown(): void
    {
        unlink($this->composerJsonPath);
    }

    /**
     * @param array<string, string> $expectedConstraintsByPackageNamePattern
     */
    #[DataProvider('providePeriodsAndExpiredConstraints')]
    public function testGetExpiredConstraintsByPackageNamePattern(
        string $period,
        array $expectedConstraintsByPackageNamePattern,
    ): void {
        $this->createComposerJsonWithPeriod($period);

        $this->assertSame(
            $expectedConstraintsByPackageNamePattern,
            $this->expiredCooldownExceptionsRemover->getExpiredConstraintsByPackageNamePattern(
                $this->composerJsonPath,
                new DateTimeImmutable(self::NOW),
            ),
        );
    }

    public static function providePeriodsAndExpiredConstraints(): Iterator
    {
        yield 'period with a unit' => [
            self::PERIOD_IN_COMPOSER_JSON,
            ['vendor/older-than-period' => '1.0.1', 'wildcard-vendor/*' => 'v3.0.0'],
        ];

        yield 'period in seconds' => [
            '86400',
            ['vendor/older-than-period' => '1.0.1', 'vendor/in-cooldown' => '2.0.0', 'wildcard-vendor/*' => 'v3.0.0'],
        ];
    }

    public function testGetExpiredConstraintsByPackageNamePatternThrowsExceptionForUnknownPeriodFormat(): void
    {
        $this->createComposerJsonWithPeriod('one week');

        $this->expectException(InvalidArgumentException::class);

        $this->expiredCooldownExceptionsRemover->getExpiredConstraintsByPackageNamePattern(
            $this->composerJsonPath,
            new DateTimeImmutable(self::NOW),
        );
    }

    public function testGetConstraintsWithoutPublicationTimeByPackageNamePattern(): void
    {
        $this->createComposerJsonWithPeriod(self::PERIOD_IN_COMPOSER_JSON);

        $this->assertSame(
            ['vendor/with-range' => '^1.0', 'vendor/with-rule-list' => '1.0.0, 1.0.1'],
            $this->expiredCooldownExceptionsRemover->getConstraintsWithoutPublicationTimeByPackageNamePattern(
                $this->composerJsonPath,
            ),
        );
    }

    public function testRemoveExpired(): void
    {
        $this->createComposerJsonWithPeriod(self::PERIOD_IN_COMPOSER_JSON);

        $this->expiredCooldownExceptionsRemover->removeExpired($this->composerJsonPath, new DateTimeImmutable(self::NOW));

        $this->assertFileEquals(self::RESOURCES_DIRECTORY . '/composer.expected.json', $this->composerJsonPath);
    }

    private function createComposerJsonWithPeriod(string $period): void
    {
        $composerJsonContent = file_get_contents(self::RESOURCES_DIRECTORY . '/composer.json');

        file_put_contents(
            $this->composerJsonPath,
            str_replace(
                sprintf('"period": "%s"', self::PERIOD_IN_COMPOSER_JSON),
                sprintf('"period": "%s"', $period),
                $composerJsonContent,
            ),
        );
    }
}
