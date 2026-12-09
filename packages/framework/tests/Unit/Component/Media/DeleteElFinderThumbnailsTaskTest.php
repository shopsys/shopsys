<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Component\Media;

use League\Flysystem\Filesystem;
use League\Flysystem\Local\LocalFilesystemAdapter;
use Override;
use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Component\Media\DeleteElFinderThumbnailsTask;
use Symfony\Component\Console\Input\ArrayInput;
use Symfony\Component\Console\Output\BufferedOutput;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\Filesystem\Filesystem as SymfonyFilesystem;

class DeleteElFinderThumbnailsTaskTest extends TestCase
{
    private string $storageDirectory;

    private SymfonyFilesystem $symfonyFilesystem;

    #[Override]
    protected function setUp(): void
    {
        $this->storageDirectory = sys_get_temp_dir() . '/' . uniqid('media-thumbnails-test-', true);
        $this->symfonyFilesystem = new SymfonyFilesystem();
        $this->symfonyFilesystem->mkdir($this->storageDirectory);
    }

    #[Override]
    protected function tearDown(): void
    {
        $this->symfonyFilesystem->remove($this->storageDirectory);
    }

    public function testDeletesOnlyThumbnailsDirectory(): void
    {
        $this->symfonyFilesystem->dumpFile($this->storageDirectory . '/_thumbnails/a1b2c3.png', 'thumbnail');
        $this->symfonyFilesystem->dumpFile($this->storageDirectory . '/photo.jpg', 'photo');
        $this->symfonyFilesystem->dumpFile($this->storageDirectory . '/folder/_thumbnails/kept.png', 'nested');
        $this->symfonyFilesystem->dumpFile($this->storageDirectory . '/_thumbnails-backup/kept.png', 'similar name');

        $this->runTask();

        $this->assertDirectoryDoesNotExist($this->storageDirectory . '/_thumbnails');
        $this->assertFileExists($this->storageDirectory . '/photo.jpg');
        $this->assertFileExists($this->storageDirectory . '/folder/_thumbnails/kept.png');
        $this->assertFileExists($this->storageDirectory . '/_thumbnails-backup/kept.png');
    }

    public function testSucceedsWithoutThumbnailsDirectory(): void
    {
        $this->symfonyFilesystem->dumpFile($this->storageDirectory . '/photo.jpg', 'photo');

        $output = $this->runTask();

        $this->assertStringContainsString('There are no elFinder thumbnails to delete.', $output);
        $this->assertFileExists($this->storageDirectory . '/photo.jpg');
    }

    private function runTask(): string
    {
        $output = new BufferedOutput();
        $task = new DeleteElFinderThumbnailsTask(new Filesystem(new LocalFilesystemAdapter($this->storageDirectory)));

        $task->run(new SymfonyStyle(new ArrayInput([]), $output));

        return $output->fetch();
    }
}
