<?php

declare(strict_types=1);

namespace Shopsys\Releaser;

use DateTimeImmutable;
use InvalidArgumentException;
use RuntimeException;

final class ExpiredCooldownExceptionsRemover
{
    private const string MINIFIED_UNSET_VALUE = '__unset';

    private const string ANY_VERSION_CONSTRAINT = '*';

    private const string SECONDS_PERIOD_PATTERN = '#^\d+$#D';

    private const string UNIT_PERIOD_PATTERN = '#^(?<count>\d+)\s*(?<unit>second|minute|hour|day|week)s?$#D';

    private const array SECONDS_BY_UNIT = [
        'second' => 1,
        'minute' => 60,
        'hour' => 3600,
        'day' => 86400,
        'week' => 604800,
    ];

    private const int JSON_ENCODE_FLAGS = JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR;

    /**
     * @var array<string, array<int, array<string, mixed>>>
     */
    private array $minifiedPackageVersionsByPackageName = [];

    public function __construct(
        private readonly string $packageMetadataUrlPattern = 'https://repo.packagist.org/p2/%s.json',
    ) {
    }

    /**
     * @return array<string, string>
     */
    public function removeExpired(string $composerJsonPath, DateTimeImmutable $now): array
    {
        $expiredConstraintsByPackageNamePattern = $this->getExpiredConstraintsByPackageNamePattern($composerJsonPath, $now);

        if ($expiredConstraintsByPackageNamePattern === []) {
            return [];
        }

        $composerJson = json_decode($this->getContent($composerJsonPath), false, 512, JSON_THROW_ON_ERROR);

        foreach (array_keys($expiredConstraintsByPackageNamePattern) as $packageNamePattern) {
            unset($composerJson->config->policy->cooldown->ignore->{$packageNamePattern});
        }

        file_put_contents($composerJsonPath, json_encode($composerJson, self::JSON_ENCODE_FLAGS) . PHP_EOL);

        return $expiredConstraintsByPackageNamePattern;
    }

    /**
     * @return array<string, string>
     */
    public function getExpiredConstraintsByPackageNamePattern(string $composerJsonPath, DateTimeImmutable $now): array
    {
        $composerJson = json_decode($this->getContent($composerJsonPath), true, 512, JSON_THROW_ON_ERROR);
        $temporaryConstraintsByPackageNamePattern = $this->getTemporaryConstraintsByPackageNamePattern($composerJson);
        $expiredConstraintsByPackageNamePattern = [];

        foreach ($temporaryConstraintsByPackageNamePattern as $packageNamePattern => $constraint) {
            $publicationTimes = $this->getPublicationTimes($composerJson, $packageNamePattern, $constraint);
            $period = (string)$composerJson['config']['policy']['cooldown']['period'];

            if ($this->isExpired($publicationTimes, $period, $now)) {
                $expiredConstraintsByPackageNamePattern[$packageNamePattern] = $constraint;
            }
        }

        return $expiredConstraintsByPackageNamePattern;
    }

    /**
     * @return array<string, string>
     */
    public function getConstraintsWithoutPublicationTimeByPackageNamePattern(string $composerJsonPath): array
    {
        $composerJson = json_decode($this->getContent($composerJsonPath), true, 512, JSON_THROW_ON_ERROR);
        $temporaryConstraintsByPackageNamePattern = $this->getTemporaryConstraintsByPackageNamePattern($composerJson);
        $constraintsWithoutPublicationTimeByPackageNamePattern = [];

        foreach ($temporaryConstraintsByPackageNamePattern as $packageNamePattern => $constraint) {
            if ($this->getPublicationTimes($composerJson, $packageNamePattern, $constraint) === []) {
                $constraintsWithoutPublicationTimeByPackageNamePattern[$packageNamePattern] = $constraint;
            }
        }

        return $constraintsWithoutPublicationTimeByPackageNamePattern;
    }

    /**
     * @param array<string, mixed> $composerJson
     * @return array<string, string>
     */
    private function getTemporaryConstraintsByPackageNamePattern(array $composerJson): array
    {
        $temporaryConstraintsByPackageNamePattern = [];

        foreach ($composerJson['config']['policy']['cooldown']['ignore'] ?? [] as $packageNamePattern => $cooldownException) {
            if (!is_array($cooldownException)) {
                continue;
            }

            $cooldownExceptionRules = array_is_list($cooldownException) ? $cooldownException : [$cooldownException];
            $constraints = array_map(
                static fn (array $cooldownExceptionRule): string => $cooldownExceptionRule['constraint'] ?? self::ANY_VERSION_CONSTRAINT,
                $cooldownExceptionRules,
            );

            if (array_diff($constraints, [self::ANY_VERSION_CONSTRAINT]) !== []) {
                $temporaryConstraintsByPackageNamePattern[(string)$packageNamePattern] = implode(', ', $constraints);
            }
        }

        return $temporaryConstraintsByPackageNamePattern;
    }

    /**
     * @param \DateTimeImmutable[] $publicationTimes
     */
    private function isExpired(array $publicationTimes, string $period, DateTimeImmutable $now): bool
    {
        $cooldownStart = $now->modify(sprintf('-%d seconds', $this->getPeriodInSeconds($period)));

        foreach ($publicationTimes as $publicationTime) {
            if ($publicationTime > $cooldownStart) {
                return false;
            }
        }

        return $publicationTimes !== [];
    }

    private function getPeriodInSeconds(string $period): int
    {
        if (preg_match(self::SECONDS_PERIOD_PATTERN, $period) === 1) {
            return (int)$period;
        }

        if (preg_match(self::UNIT_PERIOD_PATTERN, $period, $unitPeriodMatch) !== 1) {
            throw new InvalidArgumentException(sprintf('Cooldown period "%s" has an unknown format.', $period));
        }

        return (int)$unitPeriodMatch['count'] * self::SECONDS_BY_UNIT[$unitPeriodMatch['unit']];
    }

    /**
     * @param array<string, mixed> $composerJson
     * @return string[]
     */
    private function getPackageNamesByPattern(array $composerJson, string $packageNamePattern): array
    {
        if (!str_contains($packageNamePattern, '*')) {
            return [$packageNamePattern];
        }

        $requiredVersionsByPackageName = [...$composerJson['require'] ?? [], ...$composerJson['require-dev'] ?? []];
        $packageNames = [];

        foreach (array_keys($requiredVersionsByPackageName) as $requiredPackageName) {
            if (fnmatch($packageNamePattern, (string)$requiredPackageName)) {
                $packageNames[] = (string)$requiredPackageName;
            }
        }

        return $packageNames;
    }

    /**
     * @param array<string, mixed> $composerJson
     * @return \DateTimeImmutable[]
     */
    private function getPublicationTimes(array $composerJson, string $packageNamePattern, string $version): array
    {
        $packageNames = $this->getPackageNamesByPattern($composerJson, $packageNamePattern);
        $publicationTimes = [];

        foreach ($packageNames as $packageName) {
            $publicationTime = $this->findPublicationTime($packageName, $version);

            if ($publicationTime !== null) {
                $publicationTimes[] = $publicationTime;
            }
        }

        return $publicationTimes;
    }

    private function findPublicationTime(string $packageName, string $version): ?DateTimeImmutable
    {
        $minifiedPackageVersions = $this->getMinifiedPackageVersions($packageName);
        $packageVersion = [];

        foreach ($minifiedPackageVersions as $minifiedPackageVersion) {
            $packageVersion = array_filter(
                [...$packageVersion, ...$minifiedPackageVersion],
                static fn (mixed $value): bool => $value !== self::MINIFIED_UNSET_VALUE,
            );

            if (ltrim($packageVersion['version'], 'v') !== ltrim($version, 'v')) {
                continue;
            }

            $publicationTime = $packageVersion['published-time'] ?? $packageVersion['time'] ?? null;

            return $publicationTime === null ? null : new DateTimeImmutable($publicationTime);
        }

        return null;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function getMinifiedPackageVersions(string $packageName): array
    {
        if (!array_key_exists($packageName, $this->minifiedPackageVersionsByPackageName)) {
            $metadataUrl = sprintf($this->packageMetadataUrlPattern, $packageName);
            $metadata = json_decode($this->getContent($metadataUrl), true, 512, JSON_THROW_ON_ERROR);

            $this->minifiedPackageVersionsByPackageName[$packageName] = $metadata['packages'][$packageName] ?? [];
        }

        return $this->minifiedPackageVersionsByPackageName[$packageName];
    }

    private function getContent(string $pathOrUrl): string
    {
        $content = file_get_contents($pathOrUrl);

        if ($content === false) {
            throw new RuntimeException(sprintf('Unable to read "%s".', $pathOrUrl));
        }

        return $content;
    }
}
