<?php

declare(strict_types=1);

namespace Tests\App\Functional\Controller\Admin;

use Override;
use PHPUnit\Framework\Attributes\DataProvider;
use Shopsys\FrameworkBundle\Component\Media\Enum\MediaConflictResolutionEnum;
use Shopsys\FrameworkBundle\Component\Media\MediaFacade;
use Shopsys\FrameworkBundle\Component\Media\MediaItem;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Tests\App\Test\ApplicationTestCase;

final class MediaControllerTest extends ApplicationTestCase
{
    private const string MEDIA_PAGE_PATH = '/admin/media/';
    private const string MEDIA_PICKER_PATH = '/admin/media/picker';

    /**
     * @inject
     */
    private MediaFacade $mediaFacade;

    private string $directory;

    #[Override]
    protected function setUp(): void
    {
        parent::setUp();

        $this->directory = $this->mediaFacade->createDirectory('', uniqid('media-controller-test-'));
    }

    #[Override]
    protected function tearDown(): void
    {
        $this->mediaFacade->delete($this->directory);

        parent::tearDown();
    }

    public function testUploadedFileIsListedWithItsUrl(): void
    {
        $urls = $this->getManagerUrls();

        self::getCurrentClient()->xmlHttpRequest('POST', $urls['upload'], ['path' => $this->directory], ['file' => $this->createUploadedFile('Letní akce.txt')]);
        $this->assertResponseStatusCodeSame(200);
        $this->assertStringEndsWith('/wysiwyg/' . $this->directory . '/Letn%C3%AD%20akce.txt', self::getCurrentClient()->getResponseData()['url']);

        self::getCurrentClient()->xmlHttpRequest('GET', $urls['items'], ['path' => $this->directory]);

        $this->assertResponseStatusCodeSame(200);
        $items = self::getCurrentClient()->getResponseData();
        $this->assertCount(1, $items);
        $this->assertSame('Letní akce.txt', $items[0]['name']);
        $this->assertSame($this->directory . '/Letní akce.txt', $items[0]['path']);
        $this->assertStringEndsWith('/wysiwyg/' . $this->directory . '/Letn%C3%AD%20akce.txt', $items[0]['url']);
        $this->assertSame('all', $items[0]['iconType']);
        $this->assertSame(7, $items[0]['size']);
        $this->assertIsInt($items[0]['lastModified']);
    }

    public function testUploadOfExistingNameAnswersWithSuggestedName(): void
    {
        $urls = $this->getManagerUrls();
        self::getCurrentClient()->xmlHttpRequest('POST', $urls['upload'], ['path' => $this->directory], ['file' => $this->createUploadedFile('a.txt')]);

        self::getCurrentClient()->xmlHttpRequest('POST', $urls['upload'], ['path' => $this->directory], ['file' => $this->createUploadedFile('a.txt')]);

        $this->assertResponseStatusCodeSame(409);
        $this->assertSame(['suggestedName' => 'a-1.txt'], self::getCurrentClient()->getResponseData());
    }

    public function testRenamedFileHasNewName(): void
    {
        $urls = $this->getManagerUrls();
        self::getCurrentClient()->xmlHttpRequest('POST', $urls['upload'], ['path' => $this->directory], ['file' => $this->createUploadedFile('a.txt')]);

        self::getCurrentClient()->xmlHttpRequest('POST', $urls['rename'], [
            'path' => $this->directory . '/a.txt',
            'name' => 'Nový název.txt',
            'conflict' => MediaConflictResolutionEnum::ASK,
        ]);

        $this->assertResponseStatusCodeSame(204);
        $this->assertSame(['Nový název.txt'], $this->getStoredNames($this->directory));
    }

    public function testMovedFileIsInTargetFolder(): void
    {
        $urls = $this->getManagerUrls();
        $targetDirectory = $this->mediaFacade->createDirectory($this->directory, 'target');
        self::getCurrentClient()->xmlHttpRequest('POST', $urls['upload'], ['path' => $this->directory], ['file' => $this->createUploadedFile('a.txt')]);

        self::getCurrentClient()->xmlHttpRequest('POST', $urls['move'], [
            'path' => $this->directory . '/a.txt',
            'target' => $targetDirectory,
            'conflict' => MediaConflictResolutionEnum::ASK,
        ]);

        $this->assertResponseStatusCodeSame(204);
        $this->assertSame(['target'], $this->getStoredNames($this->directory));
        $this->assertSame(['a.txt'], $this->getStoredNames($targetDirectory));
    }

    public function testDeletedFileIsRemoved(): void
    {
        $urls = $this->getManagerUrls();
        self::getCurrentClient()->xmlHttpRequest('POST', $urls['upload'], ['path' => $this->directory], ['file' => $this->createUploadedFile('a.txt')]);

        self::getCurrentClient()->xmlHttpRequest('POST', $urls['delete'], ['path' => $this->directory . '/a.txt']);

        $this->assertResponseStatusCodeSame(204);
        $this->assertSame([], $this->getStoredNames($this->directory));
    }

    public function testDownloadedFileIsSentAsAttachment(): void
    {
        $urls = $this->getManagerUrls();
        self::getCurrentClient()->xmlHttpRequest('POST', $urls['upload'], ['path' => $this->directory], ['file' => $this->createUploadedFile('Letní akce.txt', 'summer')]);

        self::getCurrentClient()->request('GET', $urls['download'], ['path' => $this->directory . '/Letní akce.txt']);

        $this->assertResponseStatusCodeSame(200);
        $response = self::getCurrentClient()->getInternalResponse();
        $this->assertSame('summer', $response->getContent());
        $this->assertStringStartsWith('attachment;', $response->getHeader('Content-Disposition'));
        $this->assertSame('nosniff', $response->getHeader('X-Content-Type-Options'));
    }

    public function testCreatedFolderIsListed(): void
    {
        $urls = $this->getManagerUrls();

        self::getCurrentClient()->xmlHttpRequest('POST', $urls['createDirectory'], ['path' => $this->directory, 'name' => 'Nová složka']);
        $this->assertResponseStatusCodeSame(204);

        self::getCurrentClient()->xmlHttpRequest('GET', $urls['items'], ['path' => $this->directory]);

        $this->assertResponseStatusCodeSame(200);
        $items = self::getCurrentClient()->getResponseData();
        $this->assertCount(1, $items);
        $this->assertSame('Nová složka', $items[0]['name']);
        $this->assertSame($this->directory . '/Nová složka', $items[0]['path']);
        $this->assertTrue($items[0]['isDirectory']);
        $this->assertNull($items[0]['size']);
        $this->assertNull($items[0]['url']);
        $this->assertNull($items[0]['thumbnailUrl']);
        $this->assertNull($items[0]['iconType']);
    }

    public function testInvalidOperationAnswersWithMessage(): void
    {
        $urls = $this->getManagerUrls();

        self::getCurrentClient()->xmlHttpRequest('POST', $urls['createDirectory'], ['path' => $this->directory, 'name' => '.hidden']);

        $this->assertResponseStatusCodeSame(422);
        $this->assertArrayHasKey('message', self::getCurrentClient()->getResponseData());
        $this->assertSame([], $this->getStoredNames($this->directory));
    }

    public function testRequestWithoutCsrfTokenIsRejected(): void
    {
        $urls = $this->getManagerUrls();
        self::getCurrentClient()->xmlHttpRequest('POST', $urls['upload'], ['path' => $this->directory], ['file' => $this->createUploadedFile('a.txt')]);
        $deleteUrlWithoutToken = strtok($urls['delete'], '?');

        self::getCurrentClient()->xmlHttpRequest('POST', $deleteUrlWithoutToken, ['path' => $this->directory . '/a.txt']);

        $this->assertResponseStatusCodeSame(400);
        $this->assertSame(['a.txt'], $this->getStoredNames($this->directory));
    }

    public function testAdministratorWithoutCreateOrEditPermissionIsDenied(): void
    {
        $urls = $this->getManagerUrls();
        $this->configureCurrentClient('viewer', 'admin123');

        self::getCurrentClient()->xmlHttpRequest('GET', $urls['items'], ['path' => $this->directory]);

        $this->assertResponseStatusCodeSame(403);
    }

    public function testPickerRendersManagerInPickerMode(): void
    {
        $client = $this->configureCurrentClient('admin', 'admin123');

        $crawler = $client->request('GET', self::MEDIA_PICKER_PATH);

        $this->assertResponseStatusCodeSame(200);
        $manager = $crawler->filter('[data-controller="media-manager"]');
        $this->assertSame('picker', $manager->attr('data-media-manager-mode-value'));
        $this->assertCount(1, $manager->filter('[data-media-manager-target="selectButton"]'));
    }

    /**
     * @return iterable<string, array{username: string, isMenuItemShown: bool}>
     */
    public static function getMenuItemVisibilityData(): iterable
    {
        yield 'administrator with create and edit permissions' => ['username' => 'admin', 'isMenuItemShown' => true];

        yield 'administrator with view permissions only' => ['username' => 'viewer', 'isMenuItemShown' => false];
    }

    #[DataProvider('getMenuItemVisibilityData')]
    public function testMenuItemIsShownOnlyToAdministratorsWithAccess(string $username, bool $isMenuItemShown): void
    {
        $client = $this->configureCurrentClient($username, 'admin123');

        $crawler = $client->request('GET', '/admin/dashboard/');

        $this->assertResponseStatusCodeSame(200);
        $this->assertSame($isMenuItemShown, $crawler->filter(sprintf('a[href$="%s"]', self::MEDIA_PAGE_PATH))->count() > 0);
    }

    /**
     * @return array<string, string>
     */
    private function getManagerUrls(): array
    {
        $client = $this->configureCurrentClient('admin', 'admin123');
        $crawler = $client->request('GET', self::MEDIA_PAGE_PATH);
        $this->assertResponseStatusCodeSame(200);
        $manager = $crawler->filter('[data-controller="media-manager"]');

        return [
            'items' => $manager->attr('data-media-manager-items-url-value'),
            'upload' => $manager->attr('data-media-manager-upload-url-value'),
            'createDirectory' => $manager->attr('data-media-manager-create-directory-url-value'),
            'rename' => $manager->attr('data-media-manager-rename-url-value'),
            'move' => $manager->attr('data-media-manager-move-url-value'),
            'delete' => $manager->attr('data-media-manager-delete-url-value'),
            'download' => $manager->attr('data-media-manager-download-url-value'),
        ];
    }

    private function createUploadedFile(string $name, string $content = 'content'): UploadedFile
    {
        $temporaryPath = tempnam(sys_get_temp_dir(), 'media_controller_test_');
        file_put_contents($temporaryPath, $content);

        return new UploadedFile($temporaryPath, $name, null, null, true);
    }

    /**
     * @return string[]
     */
    private function getStoredNames(string $directory): array
    {
        return array_map(static fn (MediaItem $item): string => $item->name, $this->mediaFacade->getItems($directory));
    }
}
