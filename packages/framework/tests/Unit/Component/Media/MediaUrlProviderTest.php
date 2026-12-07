<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Component\Media;

use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Component\Cdn\CdnFacade;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Media\MediaUrlProvider;
use Shopsys\FrameworkBundle\Component\Setting\Setting;
use Shopsys\FrameworkBundle\Model\Administrator\CurrentAdministrator;
use Tests\FrameworkBundle\Test\DomainConfigHelper;

final class MediaUrlProviderTest extends TestCase
{
    public function testUrlEncodesEachPathSegmentAsElFinderDid(): void
    {
        $mediaUrlProvider = $this->createMediaUrlProvider('');

        $url = $mediaUrlProvider->getUrl('akce/Letní akce 100%.jpg');

        $this->assertSame('https://example.com:8080/content/wysiwyg/akce/Letn%C3%AD%20akce%20100%25.jpg', $url);
    }

    public function testUrlPointsToCdnWhenItIsConfigured(): void
    {
        $mediaUrlProvider = $this->createMediaUrlProvider('https://cdn.example.com');

        $url = $mediaUrlProvider->getUrl('banner.png');

        $this->assertSame('https://cdn.example.com/content/wysiwyg/banner.png', $url);
    }

    public function testThumbnailUrlAsksImageResizerForImages(): void
    {
        $mediaUrlProvider = $this->createMediaUrlProvider('https://cdn.example.com');

        $thumbnailUrl = $mediaUrlProvider->getThumbnailUrl('photos/Banner.JPG');

        $this->assertSame('https://cdn.example.com/content/wysiwyg/photos/Banner.JPG?width=256', $thumbnailUrl);
    }

    public function testFilesOtherThanImagesHaveNoThumbnail(): void
    {
        $mediaUrlProvider = $this->createMediaUrlProvider('');

        $this->assertNull($mediaUrlProvider->getThumbnailUrl('terms.pdf'));
    }

    private function createMediaUrlProvider(string $cdnDomain): MediaUrlProvider
    {
        $domain = new Domain(
            [DomainConfigHelper::getDomainConfig()],
            $this->createStub(Setting::class),
            $this->createStub(CurrentAdministrator::class),
        );

        return new MediaUrlProvider('content/wysiwyg', new CdnFacade($cdnDomain, $domain), $domain);
    }
}
