<?php

declare(strict_types=1);

namespace Shopsys\Releaser\ReleaseWorker\ReleaseCandidate;

use DateTimeImmutable;
use Override;
use PharIo\Version\Version;
use Shopsys\Releaser\ExpiredCooldownExceptionsRemover;
use Shopsys\Releaser\FilesProvider\ComposerJsonFilesProvider;
use Shopsys\Releaser\ReleaseWorker\AbstractShopsysReleaseWorker;
use Shopsys\Releaser\Stage;

final class ValidateCooldownExceptionsInComposerJsonReleaseWorker extends AbstractShopsysReleaseWorker
{
    public function __construct(
        private readonly ComposerJsonFilesProvider $composerJsonFilesProvider,
        private readonly ExpiredCooldownExceptionsRemover $expiredCooldownExceptionsRemover,
    ) {
    }

    #[Override]
    public function getDescription(
        Version $version,
        string $initialBranchName = AbstractShopsysReleaseWorker::MAIN_BRANCH_NAME,
    ): string {
        return 'Make sure that no expired cooldown exceptions are left in composer.json files';
    }

    #[Override]
    public function work(
        Version $version,
        string $initialBranchName = AbstractShopsysReleaseWorker::MAIN_BRANCH_NAME,
    ): void {
        $now = new DateTimeImmutable();
        $isPassing = true;

        $composerJsonFileInfos = $this->composerJsonFilesProvider->provideAll();

        foreach ($composerJsonFileInfos as $fileInfo) {
            $expiredConstraintsByPackageNamePattern = $this->expiredCooldownExceptionsRemover
                ->getExpiredConstraintsByPackageNamePattern($fileInfo->getRealPath(), $now);

            foreach ($expiredConstraintsByPackageNamePattern as $packageNamePattern => $constraint) {
                $this->symfonyStyle->warning(sprintf(
                    'Cooldown exception for "%s" (%s) in "%s" file is expired, every version it covers is older than the cooldown period.%sRemove it, it has no effect anymore.',
                    $packageNamePattern,
                    $constraint,
                    $fileInfo->getPathname(),
                    PHP_EOL,
                ));

                $isPassing = false;
            }

            $constraintsWithoutPublicationTimeByPackageNamePattern = $this->expiredCooldownExceptionsRemover
                ->getConstraintsWithoutPublicationTimeByPackageNamePattern($fileInfo->getRealPath());

            foreach ($constraintsWithoutPublicationTimeByPackageNamePattern as $packageNamePattern => $constraint) {
                $this->symfonyStyle->warning(sprintf(
                    'Cooldown exception for "%s" (%s) in "%s" file cannot be checked, its constraint is not an exact version published on Packagist.%sRemove it once the version it was added for is older than the cooldown period.',
                    $packageNamePattern,
                    $constraint,
                    $fileInfo->getPathname(),
                    PHP_EOL,
                ));

                $isPassing = false;
            }
        }

        if ($isPassing) {
            $this->success();
        } else {
            $this->confirm('Confirm the reported cooldown exceptions are resolved');
        }
    }

    /**
     * @return string[]
     */
    #[Override]
    protected function getAllowedStages(): array
    {
        return [Stage::RELEASE_CANDIDATE];
    }
}
