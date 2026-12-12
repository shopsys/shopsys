<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Component\Media;

use League\Flysystem\Filesystem;
use League\Flysystem\Local\LocalFilesystemAdapter;
use Override;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Component\Bytes\BytesHelper;
use Shopsys\FrameworkBundle\Component\Media\Enum\MediaConflictResolutionEnum;
use Shopsys\FrameworkBundle\Component\Media\Exception\InvalidMediaOperationException;
use Shopsys\FrameworkBundle\Component\Media\Exception\MediaItemAlreadyExistsException;
use Shopsys\FrameworkBundle\Component\Media\MediaConfig;
use Shopsys\FrameworkBundle\Component\Media\MediaFacade;
use Shopsys\FrameworkBundle\Component\Media\MediaItem;
use Symfony\Component\Filesystem\Filesystem as SymfonyFilesystem;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Tests\FrameworkBundle\Test\SetTranslatorTrait;

final class MediaFacadeTest extends TestCase
{
    use SetTranslatorTrait;

    private string $temporaryDirectory;

    private string $storageDirectory;

    private SymfonyFilesystem $symfonyFilesystem;

    private MediaFacade $mediaFacade;

    #[Override]
    protected function setUp(): void
    {
        $this->setTranslator();

        $this->temporaryDirectory = sys_get_temp_dir() . '/' . uniqid('media-test-', true);
        $this->storageDirectory = $this->temporaryDirectory . '/storage';
        $this->symfonyFilesystem = new SymfonyFilesystem();
        $this->symfonyFilesystem->mkdir([$this->storageDirectory, $this->temporaryDirectory . '/uploads']);

        $this->mediaFacade = new MediaFacade(
            new Filesystem(new LocalFilesystemAdapter($this->storageDirectory)),
            new MediaConfig(['text/plain', 'image/png'], '1k', new BytesHelper()),
            new MediaConflictResolutionEnum(),
        );
    }

    #[Override]
    protected function tearDown(): void
    {
        $this->symfonyFilesystem->remove($this->temporaryDirectory);
    }

    public function testFoldersAreListedFirstAndNamesAreSortedNaturallyWithoutHiddenFiles(): void
    {
        $this->createStoredFile('b 10.txt');
        $this->createStoredFile('b 2.txt');
        $this->createStoredFile('.htaccess');
        $this->symfonyFilesystem->mkdir([$this->storageDirectory . '/Zeta', $this->storageDirectory . '/alpha']);

        $items = $this->mediaFacade->getItems('');

        $this->assertSame(['alpha', 'Zeta', 'b 2.txt', 'b 10.txt'], array_map(static fn (MediaItem $item): string => $item->name, $items));
        $this->assertSame([true, true, false, false], array_map(static fn (MediaItem $item): bool => $item->isDirectory, $items));
    }

    public function testFilesAreListedWithSizeAndLastModificationTimeAndFoldersWithoutSize(): void
    {
        $this->createStoredFile('a.txt', 'content');
        touch($this->storageDirectory . '/a.txt', 1700000000);
        $this->symfonyFilesystem->mkdir($this->storageDirectory . '/docs');

        $items = $this->mediaFacade->getItems('');

        $this->assertNull($items[0]->size);
        $this->assertSame(7, $items[1]->size);
        $this->assertSame(1700000000, $items[1]->lastModified);
    }

    public function testItemsOfSubfolderHaveTheirFullPath(): void
    {
        $this->createStoredFile('photos/summer/Letní akce.txt');

        $items = $this->mediaFacade->getItems('photos/summer');

        $this->assertCount(1, $items);
        $this->assertSame('photos/summer/Letní akce.txt', $items[0]->path);
    }

    public function testUploadedFileKeepsItsOriginalName(): void
    {
        $uploadedFile = $this->createUploadedFile('Letní akce.txt', 'summer');

        $path = $this->mediaFacade->upload('', $uploadedFile, MediaConflictResolutionEnum::ASK);

        $this->assertSame('Letní akce.txt', $path);
        $this->assertStoredFileContent('Letní akce.txt', 'summer');
    }

    public function testUploadOfExistingNameOffersTheFirstFreeNumberedName(): void
    {
        $this->createStoredFile('docs/a.txt', 'original');
        $this->createStoredFile('docs/a-1.txt');
        $uploadedFile = $this->createUploadedFile('a.txt', 'new');

        try {
            $this->mediaFacade->upload('docs', $uploadedFile, MediaConflictResolutionEnum::ASK);
            $this->fail('Upload of an existing name must ask what to do.');
        } catch (MediaItemAlreadyExistsException $exception) {
            $this->assertSame('a-2.txt', $exception->getSuggestedName());
        }

        $this->assertStoredFileContent('docs/a.txt', 'original');
    }

    public function testUploadOfExistingNameIsStoredUnderTheFreeNameWhenRenameIsChosen(): void
    {
        $this->createStoredFile('a.txt', 'original');
        $uploadedFile = $this->createUploadedFile('a.txt', 'new');

        $path = $this->mediaFacade->upload('', $uploadedFile, MediaConflictResolutionEnum::RENAME);

        $this->assertSame('a-1.txt', $path);
        $this->assertStoredFileContent('a.txt', 'original');
        $this->assertStoredFileContent('a-1.txt', 'new');
    }

    public function testUploadOfExistingNameReplacesTheFileWhenOverwriteIsChosen(): void
    {
        $this->createStoredFile('a.txt', 'original');
        $uploadedFile = $this->createUploadedFile('a.txt', 'new');

        $path = $this->mediaFacade->upload('', $uploadedFile, MediaConflictResolutionEnum::OVERWRITE);

        $this->assertSame('a.txt', $path);
        $this->assertStoredFileContent('a.txt', 'new');
    }

    /**
     * @return iterable<string, array{name: string, content: string}>
     */
    public static function getNotAllowedUploadData(): iterable
    {
        yield 'extension is not allowed' => ['name' => 'page.html', 'content' => 'text'];

        yield 'file is too big' => ['name' => 'big.txt', 'content' => str_repeat('a', 2048)];
    }

    #[DataProvider('getNotAllowedUploadData')]
    public function testUploadIsRejectedWhenTheFileIsNotAllowed(string $name, string $content): void
    {
        $uploadedFile = $this->createUploadedFile($name, $content);

        try {
            $this->mediaFacade->upload('', $uploadedFile, MediaConflictResolutionEnum::ASK);
            $this->fail('The upload must be rejected.');
        } catch (InvalidMediaOperationException) {
            $this->assertFileDoesNotExist($this->storageDirectory . '/' . $name);
        }
    }

    public function testFileCannotBeRenamedToNotAllowedFileType(): void
    {
        $this->createStoredFile('notes.txt');

        try {
            $this->mediaFacade->rename('notes.txt', 'notes.html', MediaConflictResolutionEnum::ASK);
            $this->fail('Rename to a not allowed file type must be rejected.');
        } catch (InvalidMediaOperationException) {
            $this->assertFileExists($this->storageDirectory . '/notes.txt');
        }
    }

    public function testRenamedFileKeepsTheNameExactlyAsSent(): void
    {
        $this->createStoredFile('docs/notes.txt', 'summer');

        $path = $this->mediaFacade->rename('docs/notes.txt', 'Letní akce č.1.TXT', MediaConflictResolutionEnum::ASK);

        $this->assertSame('docs/Letní akce č.1.TXT', $path);
        $this->assertStoredFileContent('docs/Letní akce č.1.TXT', 'summer');
    }

    public function testRenameOfFileToExistingNameOffersTheFirstFreeNumberedName(): void
    {
        $this->createStoredFile('a.txt');
        $this->createStoredFile('b.txt');

        try {
            $this->mediaFacade->rename('a.txt', 'b.txt', MediaConflictResolutionEnum::ASK);
            $this->fail('Rename to an existing name must ask what to do.');
        } catch (MediaItemAlreadyExistsException $exception) {
            $this->assertSame('b-1.txt', $exception->getSuggestedName());
            $this->assertFileExists($this->storageDirectory . '/a.txt');
        }
    }

    public function testRenameOfFileToExistingNameReplacesItWhenOverwriteIsChosen(): void
    {
        $this->createStoredFile('a.txt', 'renamed');
        $this->createStoredFile('b.txt', 'original');

        $path = $this->mediaFacade->rename('a.txt', 'b.txt', MediaConflictResolutionEnum::OVERWRITE);

        $this->assertSame('b.txt', $path);
        $this->assertStoredFileContent('b.txt', 'renamed');
        $this->assertFileDoesNotExist($this->storageDirectory . '/a.txt');
    }

    public function testNumberedNameIsShortenedToTheMaximumLength(): void
    {
        $name = str_repeat('a', 251) . '.txt';
        $this->createStoredFile($name);
        $uploadedFile = $this->createUploadedFile($name, 'new');

        $path = $this->mediaFacade->upload('', $uploadedFile, MediaConflictResolutionEnum::RENAME);

        $this->assertSame(str_repeat('a', 249) . '-1.txt', $path);
        $this->assertStoredFileContent($path, 'new');
    }

    public function testRenamedFolderKeepsItsContentIncludingEmptySubfolders(): void
    {
        $this->createStoredFile('old/sub/file.txt', 'content');
        $this->symfonyFilesystem->mkdir($this->storageDirectory . '/old/empty');

        $path = $this->mediaFacade->rename('old', 'new', MediaConflictResolutionEnum::ASK);

        $this->assertSame('new', $path);
        $this->assertStoredFileContent('new/sub/file.txt', 'content');
        $this->assertDirectoryExists($this->storageDirectory . '/new/empty');
        $this->assertDirectoryDoesNotExist($this->storageDirectory . '/old');
    }

    public function testFolderCannotBeRenamedToExistingName(): void
    {
        $this->createStoredFile('old/file.txt');
        $this->createStoredFile('new/other.txt');

        try {
            $this->mediaFacade->rename('old', 'new', MediaConflictResolutionEnum::OVERWRITE);
            $this->fail('Rename of a folder to an existing name must be rejected.');
        } catch (InvalidMediaOperationException) {
            $this->assertFileExists($this->storageDirectory . '/old/file.txt');
            $this->assertFileDoesNotExist($this->storageDirectory . '/new/file.txt');
        }
    }

    public function testFileMovedToFolderWithTheSameNameIsStoredUnderTheFreeNameWhenRenameIsChosen(): void
    {
        $this->createStoredFile('a.txt', 'moved');
        $this->createStoredFile('target/a.txt', 'original');

        $path = $this->mediaFacade->move('a.txt', 'target', MediaConflictResolutionEnum::RENAME);

        $this->assertSame('target/a-1.txt', $path);
        $this->assertStoredFileContent('target/a-1.txt', 'moved');
        $this->assertStoredFileContent('target/a.txt', 'original');
        $this->assertFileDoesNotExist($this->storageDirectory . '/a.txt');
    }

    public function testFileMovedToFolderWithTheSameNameOffersTheFirstFreeNumberedName(): void
    {
        $this->createStoredFile('a.txt', 'moved');
        $this->createStoredFile('target/a.txt', 'original');

        try {
            $this->mediaFacade->move('a.txt', 'target', MediaConflictResolutionEnum::ASK);
            $this->fail('Move to an existing name must ask what to do.');
        } catch (MediaItemAlreadyExistsException $exception) {
            $this->assertSame('a-1.txt', $exception->getSuggestedName());
            $this->assertStoredFileContent('a.txt', 'moved');
            $this->assertStoredFileContent('target/a.txt', 'original');
        }
    }

    public function testMovedFolderKeepsItsContent(): void
    {
        $this->createStoredFile('summer/photos/file.txt', 'content');
        $this->symfonyFilesystem->mkdir($this->storageDirectory . '/archive');

        $path = $this->mediaFacade->move('summer', 'archive', MediaConflictResolutionEnum::ASK);

        $this->assertSame('archive/summer', $path);
        $this->assertStoredFileContent('archive/summer/photos/file.txt', 'content');
        $this->assertDirectoryDoesNotExist($this->storageDirectory . '/summer');
    }

    public function testFolderCannotBeMovedIntoItsOwnSubfolder(): void
    {
        $this->createStoredFile('summer/photos/file.txt');

        try {
            $this->mediaFacade->move('summer', 'summer/photos', MediaConflictResolutionEnum::ASK);
            $this->fail('Move of a folder into itself must be rejected.');
        } catch (InvalidMediaOperationException) {
            $this->assertFileExists($this->storageDirectory . '/summer/photos/file.txt');
        }
    }

    public function testDeletedFolderIsRemovedWithItsContent(): void
    {
        $this->createStoredFile('summer/photos/file.txt');
        $this->createStoredFile('kept.txt');

        $this->mediaFacade->delete('summer');

        $this->assertDirectoryDoesNotExist($this->storageDirectory . '/summer');
        $this->assertFileExists($this->storageDirectory . '/kept.txt');
    }

    public function testDeletedFileIsRemoved(): void
    {
        $this->createStoredFile('docs/a.txt');
        $this->createStoredFile('docs/b.txt');

        $this->mediaFacade->delete('docs/a.txt');

        $this->assertFileDoesNotExist($this->storageDirectory . '/docs/a.txt');
        $this->assertFileExists($this->storageDirectory . '/docs/b.txt');
    }

    public function testFileContentCanBeReadForDownload(): void
    {
        $this->createStoredFile('docs/a.txt', 'content');

        $stream = $this->mediaFacade->readStream('docs/a.txt');

        $this->assertSame('content', stream_get_contents($stream));
        fclose($stream);
    }

    /**
     * @return iterable<string, array{path: string}>
     */
    public static function getPathThatIsNotFileData(): iterable
    {
        yield 'missing file' => ['path' => 'docs/missing.txt'];

        yield 'folder' => ['path' => 'docs'];

        yield 'root' => ['path' => ''];
    }

    #[DataProvider('getPathThatIsNotFileData')]
    public function testReadIsRejectedForPathThatIsNotFile(string $path): void
    {
        $this->createStoredFile('docs/a.txt');

        $this->expectException(InvalidMediaOperationException::class);

        $this->mediaFacade->readStream($path);
    }

    /**
     * @return iterable<string, array{path: string}>
     */
    public static function getForgedPathData(): iterable
    {
        yield 'parent directory' => ['path' => '../outside.txt'];

        yield 'parent directory in the middle' => ['path' => 'docs/../../outside.txt'];

        yield 'hidden file' => ['path' => '.htaccess'];

        yield 'hidden file in a folder' => ['path' => 'docs/.env'];

        yield 'backslash' => ['path' => 'docs\\..\\outside.txt'];

        yield 'control character' => ['path' => "docs/a\0.txt"];

        yield 'invisible format character' => ['path' => "docs/a\u{200B}.txt"];

        yield 'root' => ['path' => '/'];
    }

    #[DataProvider('getForgedPathData')]
    public function testForgedPathCannotBeDeleted(string $path): void
    {
        $this->createStoredFile('.htaccess');
        $this->createStoredFile('docs/.env');
        $this->symfonyFilesystem->dumpFile($this->temporaryDirectory . '/outside.txt', 'outside');

        try {
            $this->mediaFacade->delete($path);
            $this->fail('A forged path must be rejected.');
        } catch (InvalidMediaOperationException) {
            $this->assertFileExists($this->storageDirectory . '/.htaccess');
            $this->assertFileExists($this->storageDirectory . '/docs/.env');
            $this->assertFileExists($this->temporaryDirectory . '/outside.txt');
        }
    }

    /**
     * @return iterable<string, array{name: string}>
     */
    public static function getInvalidNameData(): iterable
    {
        yield 'empty' => ['name' => ''];

        yield 'starting with a dot' => ['name' => '.hidden'];

        yield 'with a slash' => ['name' => 'a/b'];

        yield 'with a backslash' => ['name' => 'a\\b'];

        yield 'too long' => ['name' => str_repeat('a', 256)];
    }

    public function testFolderIsCreatedInParentFolder(): void
    {
        $this->symfonyFilesystem->mkdir($this->storageDirectory . '/docs');

        $path = $this->mediaFacade->createDirectory('docs', 'new');

        $this->assertSame('docs/new', $path);
        $this->assertDirectoryExists($this->storageDirectory . '/docs/new');
    }

    public function testFolderCannotBeCreatedWithExistingName(): void
    {
        $this->createStoredFile('docs/file.txt');

        $this->expectException(InvalidMediaOperationException::class);

        $this->mediaFacade->createDirectory('', 'docs');
    }

    #[DataProvider('getInvalidNameData')]
    public function testFolderWithInvalidNameCannotBeCreated(string $name): void
    {
        $this->expectException(InvalidMediaOperationException::class);

        $this->mediaFacade->createDirectory('', $name);
    }

    private function createStoredFile(string $path, string $content = 'content'): void
    {
        $this->symfonyFilesystem->dumpFile($this->storageDirectory . '/' . $path, $content);
    }

    private function createUploadedFile(string $originalName, string $content): UploadedFile
    {
        $temporaryPath = $this->temporaryDirectory . '/uploads/' . uniqid('upload-', true);
        $this->symfonyFilesystem->dumpFile($temporaryPath, $content);

        return new UploadedFile($temporaryPath, $originalName, null, null, true);
    }

    private function assertStoredFileContent(string $path, string $expectedContent): void
    {
        $this->assertStringEqualsFile($this->storageDirectory . '/' . $path, $expectedContent);
    }
}
