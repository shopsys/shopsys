<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Media;

use League\Flysystem\FilesystemOperator;
use Override;
use Shopsys\FrameworkBundle\Component\PostDeploy\Task\PostDeployTaskInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

class DeleteElFinderThumbnailsTask implements PostDeployTaskInterface
{
    protected const string THUMBNAILS_DIRECTORY = '_thumbnails';

    public function __construct(
        protected readonly FilesystemOperator $filesystem,
    ) {
    }

    #[Override]
    public function run(SymfonyStyle $style): void
    {
        if (!$this->filesystem->directoryExists(static::THUMBNAILS_DIRECTORY)) {
            $style->success('There are no elFinder thumbnails to delete.');

            return;
        }

        $this->filesystem->deleteDirectory(static::THUMBNAILS_DIRECTORY);

        $style->success('Deleted elFinder thumbnails.');
    }
}
