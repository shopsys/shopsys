<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Media;

use League\Flysystem\Config;
use League\Flysystem\FileAttributes;
use League\Flysystem\FilesystemOperator;
use League\Flysystem\StorageAttributes;
use League\Flysystem\Visibility;
use Shopsys\FrameworkBundle\Component\Enum\InvalidEnumCaseException;
use Shopsys\FrameworkBundle\Component\Media\Enum\MediaConflictResolutionEnum;
use Shopsys\FrameworkBundle\Component\Media\Exception\InvalidMediaOperationException;
use Shopsys\FrameworkBundle\Component\Media\Exception\MediaItemAlreadyExistsException;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\Mime\MimeTypes;

class MediaFacade
{
    protected const int MAX_NAME_LENGTH_IN_BYTES = 255;

    public function __construct(
        protected readonly FilesystemOperator $filesystem,
        protected readonly MediaConfig $mediaConfig,
        protected readonly MediaConflictResolutionEnum $mediaConflictResolutionEnum,
    ) {
    }

    /**
     * @return \Shopsys\FrameworkBundle\Component\Media\MediaItem[]
     */
    public function getItems(string $directory): array
    {
        $directory = $this->normalizePath($directory);
        $this->assertDirectoryExists($directory);

        $items = [];

        foreach ($this->filesystem->listContents($directory, false) as $attributes) {
            $name = basename($attributes->path());

            if ($this->isHiddenName($name)) {
                continue;
            }

            $items[] = $this->createMediaItem($name, $attributes);
        }

        usort($items, static function (MediaItem $first, MediaItem $second): int {
            if ($first->isDirectory !== $second->isDirectory) {
                return $first->isDirectory ? -1 : 1;
            }

            return strnatcasecmp($first->name, $second->name);
        });

        return $items;
    }

    public function createDirectory(string $parentDirectory, string $name): string
    {
        $parentDirectory = $this->normalizePath($parentDirectory);
        $this->assertDirectoryExists($parentDirectory);
        $this->assertValidName($name);

        $path = $this->joinPath($parentDirectory, $name);
        $this->assertNotExists($path);

        $this->filesystem->createDirectory($path);

        return $path;
    }

    public function upload(string $directory, UploadedFile $uploadedFile, string $conflictResolution): string
    {
        $this->mediaConflictResolutionEnum->validateCase($conflictResolution);
        $directory = $this->normalizePath($directory);
        $this->assertDirectoryExists($directory);

        $name = $uploadedFile->getClientOriginalName();
        $this->assertValidName($name);
        $this->assertAllowedFileType($name);

        if (!$uploadedFile->isValid()) {
            throw new InvalidMediaOperationException(t('File "%name%" could not be uploaded.', ['%name%' => $name]));
        }

        if ($uploadedFile->getSize() > $this->mediaConfig->getMaxUploadSizeInBytes()) {
            throw new InvalidMediaOperationException(t('File "%name%" is too big.', ['%name%' => $name]));
        }

        $path = $this->resolveFilePath($directory, $name, $conflictResolution);

        $stream = fopen($uploadedFile->getPathname(), 'rb');

        try {
            $this->filesystem->writeStream($path, $stream);
        } finally {
            fclose($stream);
        }

        return $path;
    }

    public function rename(string $path, string $newName, string $conflictResolution): string
    {
        $this->mediaConflictResolutionEnum->validateCase($conflictResolution);
        $path = $this->normalizePath($path);
        $isDirectory = $this->getExistingItemIsDirectory($path);
        $this->assertValidName($newName);

        $parentDirectory = $this->getParentDirectory($path);

        if ($isDirectory) {
            $newPath = $this->joinPath($parentDirectory, $newName);

            if ($newPath !== $path) {
                $this->assertNotExists($newPath);
                $this->moveDirectory($path, $newPath);
            }

            return $newPath;
        }

        $this->assertAllowedFileType($newName);

        if ($this->joinPath($parentDirectory, $newName) === $path) {
            return $path;
        }

        $newPath = $this->resolveFilePath($parentDirectory, $newName, $conflictResolution);
        $this->moveFile($path, $newPath);

        return $newPath;
    }

    public function move(string $path, string $targetDirectory, string $conflictResolution): string
    {
        $this->mediaConflictResolutionEnum->validateCase($conflictResolution);
        $path = $this->normalizePath($path);
        $targetDirectory = $this->normalizePath($targetDirectory);
        $isDirectory = $this->getExistingItemIsDirectory($path);
        $this->assertDirectoryExists($targetDirectory);

        $name = basename($path);

        if ($targetDirectory === $this->getParentDirectory($path)) {
            return $path;
        }

        if ($isDirectory) {
            if ($targetDirectory === $path || str_starts_with($targetDirectory, $path . '/')) {
                throw new InvalidMediaOperationException(t('Folder "%name%" cannot be moved into itself.', ['%name%' => $name]));
            }

            $newPath = $this->joinPath($targetDirectory, $name);
            $this->assertNotExists($newPath);
            $this->moveDirectory($path, $newPath);

            return $newPath;
        }

        $newPath = $this->resolveFilePath($targetDirectory, $name, $conflictResolution);
        $this->moveFile($path, $newPath);

        return $newPath;
    }

    public function delete(string $path): void
    {
        $path = $this->normalizePath($path);

        if ($this->getExistingItemIsDirectory($path)) {
            $this->filesystem->deleteDirectory($path);
        } else {
            $this->filesystem->delete($path);
        }
    }

    /**
     * @return resource
     */
    public function readStream(string $path)
    {
        $path = $this->normalizePath($path);

        if ($path === '' || !$this->filesystem->fileExists($path)) {
            throw $this->createNotFoundException($path);
        }

        return $this->filesystem->readStream($path);
    }

    protected function createMediaItem(string $name, StorageAttributes $attributes): MediaItem
    {
        return new MediaItem(
            $name,
            $attributes->path(),
            $attributes->isDir(),
            $attributes instanceof FileAttributes ? $attributes->fileSize() : null,
            $attributes->lastModified(),
        );
    }

    protected function normalizePath(string $path): string
    {
        $path = trim($path, '/');

        if ($path === '') {
            return '';
        }

        foreach (explode('/', $path) as $name) {
            if (!$this->isValidName($name)) {
                throw new InvalidMediaOperationException(t('Path "%path%" is not valid.', ['%path%' => $path]));
            }
        }

        return $path;
    }

    protected function assertValidName(string $name): void
    {
        if (!$this->isValidName($name)) {
            throw new InvalidMediaOperationException(t('Name "%name%" is not valid. It must not be empty, start with a dot, contain a slash, a backslash or a control character, or be too long.', ['%name%' => $name]));
        }
    }

    protected function isValidName(string $name): bool
    {
        return $name !== ''
            && strlen($name) <= static::MAX_NAME_LENGTH_IN_BYTES
            && !$this->isHiddenName($name)
            && preg_match('~[/\\\\\p{C}]~u', $name) === 0;
    }

    protected function isHiddenName(string $name): bool
    {
        return str_starts_with($name, '.');
    }

    protected function assertAllowedFileType(string $name): void
    {
        $extension = strtolower(pathinfo($name, PATHINFO_EXTENSION));
        $mimeTypesByExtension = $extension === '' ? [] : MimeTypes::getDefault()->getMimeTypes($extension);

        if (array_intersect($mimeTypesByExtension, $this->mediaConfig->getAllowedMimeTypes()) === []) {
            throw new InvalidMediaOperationException(t('File type of "%name%" is not allowed.', ['%name%' => $name]));
        }
    }

    protected function assertDirectoryExists(string $directory): void
    {
        if ($directory !== '' && !$this->filesystem->directoryExists($directory)) {
            throw $this->createNotFoundException($directory);
        }
    }

    protected function assertNotExists(string $path): void
    {
        if ($this->exists($path)) {
            throw new InvalidMediaOperationException(t('"%name%" already exists.', ['%name%' => basename($path)]));
        }
    }

    protected function getExistingItemIsDirectory(string $path): bool
    {
        if ($path === '') {
            throw $this->createNotFoundException($path);
        }

        if ($this->filesystem->fileExists($path)) {
            return false;
        }

        if ($this->filesystem->directoryExists($path)) {
            return true;
        }

        throw $this->createNotFoundException($path);
    }

    protected function exists(string $path): bool
    {
        return $this->filesystem->fileExists($path) || $this->filesystem->directoryExists($path);
    }

    protected function resolveFilePath(string $directory, string $name, string $conflictResolution): string
    {
        $path = $this->joinPath($directory, $name);

        if ($this->filesystem->directoryExists($path)) {
            throw new InvalidMediaOperationException(t('Folder "%name%" already exists.', ['%name%' => $name]));
        }

        if (!$this->filesystem->fileExists($path)) {
            return $path;
        }

        return match ($conflictResolution) {
            MediaConflictResolutionEnum::OVERWRITE => $path,
            MediaConflictResolutionEnum::RENAME => $this->joinPath($directory, $this->getFreeName($directory, $name)),
            MediaConflictResolutionEnum::ASK => throw new MediaItemAlreadyExistsException($this->getFreeName($directory, $name)),
            default => throw new InvalidEnumCaseException(MediaConflictResolutionEnum::class, $conflictResolution),
        };
    }

    protected function getFreeName(string $directory, string $name): string
    {
        $existingNames = array_flip(array_map(
            static fn (StorageAttributes $attributes): string => basename($attributes->path()),
            $this->filesystem->listContents($directory, false)->toArray(),
        ));

        $extension = pathinfo($name, PATHINFO_EXTENSION);
        $baseName = pathinfo($name, PATHINFO_FILENAME);
        $suffix = 1;

        do {
            $ending = '-' . $suffix . ($extension === '' ? '' : '.' . $extension);
            $freeName = mb_strcut($baseName, 0, max(0, static::MAX_NAME_LENGTH_IN_BYTES - strlen($ending))) . $ending;
            $suffix++;
        } while (array_key_exists($freeName, $existingNames));

        return $freeName;
    }

    protected function moveFile(string $source, string $destination): void
    {
        $this->filesystem->move($source, $destination, [Config::OPTION_VISIBILITY => Visibility::PUBLIC]);
    }

    /**
     * Storages like S3 have no real folders, so the folder is moved file by file.
     */
    protected function moveDirectory(string $source, string $destination): void
    {
        $this->filesystem->createDirectory($destination);

        foreach ($this->filesystem->listContents($source, true)->toArray() as $attributes) {
            $newPath = $destination . substr($attributes->path(), strlen($source));

            if ($attributes->isDir()) {
                $this->filesystem->createDirectory($newPath);
            } else {
                $this->moveFile($attributes->path(), $newPath);
            }
        }

        $this->filesystem->deleteDirectory($source);
    }

    protected function getParentDirectory(string $path): string
    {
        $parentDirectory = dirname($path);

        return $parentDirectory === '.' ? '' : $parentDirectory;
    }

    protected function joinPath(string $directory, string $name): string
    {
        return $directory === '' ? $name : $directory . '/' . $name;
    }

    protected function createNotFoundException(string $path): InvalidMediaOperationException
    {
        return new InvalidMediaOperationException(t('"%path%" does not exist.', ['%path%' => $path]));
    }
}
