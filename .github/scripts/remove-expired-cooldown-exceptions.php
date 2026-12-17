<?php

declare(strict_types=1);

use Shopsys\Releaser\ExpiredCooldownExceptionsRemover;

require __DIR__ . '/../../utils/releaser/src/ExpiredCooldownExceptionsRemover.php';

$expiredCooldownExceptionsRemover = new ExpiredCooldownExceptionsRemover();
$now = new DateTimeImmutable();

foreach (array_slice($argv, 1) as $composerJsonPath) {
    $removedConstraintsByPackageNamePattern = $expiredCooldownExceptionsRemover->removeExpired($composerJsonPath, $now);

    foreach ($removedConstraintsByPackageNamePattern as $packageNamePattern => $constraint) {
        echo sprintf(
            'Removed the cooldown exception for "%s" (%s) from "%s".',
            $packageNamePattern,
            $constraint,
            $composerJsonPath,
        ) . PHP_EOL;
    }

    $constraintsWithoutPublicationTimeByPackageNamePattern = $expiredCooldownExceptionsRemover
        ->getConstraintsWithoutPublicationTimeByPackageNamePattern($composerJsonPath);

    foreach ($constraintsWithoutPublicationTimeByPackageNamePattern as $packageNamePattern => $constraint) {
        echo sprintf(
            '::warning::Cooldown exception for "%s" (%s) in "%s" cannot be checked, its constraint is not an exact version published on Packagist.',
            $packageNamePattern,
            $constraint,
            $composerJsonPath,
        ) . PHP_EOL;
    }
}
