<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Component\Image\Processing;

use League\Flysystem\FilesystemOperator;
use Override;
use PHPUnit\Framework\Attributes\TestWith;
use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Component\Image\Processing\Exception\FileIsNotSupportedImageException;
use Shopsys\FrameworkBundle\Component\Image\Processing\ImageProcessor;

class ImageProcessorTest extends TestCase
{
    public function testPngIsPreservedForStorageAndPreview(): void
    {
        $encodedPng = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAAAAAA6fptVAAAACklEQVR4nGNgAAAAAgABSK+kcQAAAABJRU5ErkJggg==';
        $png = base64_decode($encodedPng, true);
        $filesystem = $this->createMock(FilesystemOperator::class);
        $filesystem->method('read')->with('tmp/logo.png')->willReturn($png);
        $filesystem->method('mimeType')->willReturn('image/png');
        $filesystem->expects($this->once())->method('write')->with('tmp/logo.png', $png);
        $processor = new ImageProcessor($filesystem);

        $this->assertNull($processor->getValidatedImageContent($png, 'jpg'));
        $this->assertSame('data:image/png;base64,' . $encodedPng, $processor->getEncodedImageUri('tmp/logo.png'));
        $this->assertSame('logo.png', $processor->convertToShopFormatAndGetNewFilename('tmp/logo.png'));
    }

    public function testPreviewAndStorageUseTheSameSanitizedSvg(): void
    {
        $svg = '<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg"><circle r="8"/></svg>';
        $filesystem = $this->createMock(FilesystemOperator::class);
        $filesystem->method('read')->with('tmp/logo.SVG')->willReturn($svg);
        $filesystem->method('mimeType')->willReturn('application/xml');
        $processor = new ImageProcessor($filesystem);

        $uri = $processor->getEncodedImageUri('tmp/logo.SVG');
        $this->assertStringStartsWith('data:image/svg+xml;base64,', $uri);
        $clean = base64_decode(explode(',', $uri, 2)[1], true);
        $this->assertStringNotContainsString('<?xml', $clean);
        $this->assertXmlStringEqualsXmlString($svg, $clean);
        $filesystem->expects($this->once())->method('write')->with('tmp/logo.svg', $clean);
        $this->assertSame('logo.svg', $processor->convertToShopFormatAndGetNewFilename('tmp/logo.SVG'));
    }

    public function testStaticLogoPreservesLocalGradientsAndClipping(): void
    {
        $svg = '<svg xmlns="http://www.w3.org/2000/svg" version="1.1" viewBox="0 0 20 20"><defs>'
            . '<linearGradient id="brand"><stop offset="0" stop-color="#fff"/></linearGradient>'
            . '<clipPath id="frame"><circle cx="10" cy="10" r="8"/></clipPath></defs>'
            . '<g clip-path="url(#frame)"><path d="M0 0 L20 20" stroke="url(#brand)"/></g></svg>';
        $processor = new ImageProcessor($this->createStub(FilesystemOperator::class));

        $this->assertXmlStringEqualsXmlString($svg, $processor->getValidatedImageContent($svg, 'svg'));
    }

    public function testOversizedSvgIsRejectedBeforePreview(): void
    {
        $filesystem = $this->createStub(FilesystemOperator::class);
        $filesystem->method('read')->willReturn('<svg xmlns="http://www.w3.org/2000/svg">' . str_repeat(' ', 2_000_000) . '</svg>');

        $this->expectException(FileIsNotSupportedImageException::class);
        (new ImageProcessor($filesystem))->getEncodedImageUri('tmp/logo.svg');
    }

    #[TestWith(['<circle fill="url(https://example.org/colors.svg#blue)"/>'])]
    #[TestWith(['<g xml:base="https://example.org/"><path fill="url(#brand)"/></g>'])]
    #[TestWith(['<style/>'])]
    #[TestWith(['<path xmlns="urn:other"/>'])]
    public function testUnsupportedLogoContentIsRejected(string $element): void
    {
        $processor = new ImageProcessor($this->createStub(FilesystemOperator::class));

        $this->assertNull($processor->getValidatedImageContent('<svg xmlns="http://www.w3.org/2000/svg">' . $element . '</svg>', 'svg'));
    }

    public function testPreviewAndStorageRespectProjectValidation(): void
    {
        $filesystem = $this->createMock(FilesystemOperator::class);
        $filesystem->method('read')->willReturn('original');
        $filesystem->method('mimeType')->willReturn('image/png');
        $filesystem->expects($this->once())->method('write')->with('tmp/logo.png', 'project output');
        $processor = new class($filesystem) extends ImageProcessor {
            #[Override]
            public function getValidatedImageContent(string $contents, string $extension): string
            {
                return 'project output';
            }
        };

        $this->assertSame('data:image/png;base64,' . base64_encode('project output'), $processor->getEncodedImageUri('tmp/logo.png'));
        $this->assertSame('logo.png', $processor->convertToShopFormatAndGetNewFilename('tmp/logo.png'));
    }

    #[TestWith(['image/svg+xml'])]
    #[TestWith(['image/png'])]
    public function testSvgWithRasterExtensionIsRejectedForPreview(string $mimeType): void
    {
        $filesystem = $this->createStub(FilesystemOperator::class);
        $filesystem->method('mimeType')->willReturn($mimeType);
        $filesystem->method('read')->willReturn('<svg xmlns="http://www.w3.org/2000/svg"/>');

        $this->expectException(FileIsNotSupportedImageException::class);
        (new ImageProcessor($filesystem))->getEncodedImageUri('tmp/logo.png');
    }

    public function testInvalidSvgIsRejectedBeforeWriting(): void
    {
        $filesystem = $this->createMock(FilesystemOperator::class);
        $filesystem->method('read')->willReturn('<svg xmlns="http://www.w3.org/2000/svg"><foreignObject/></svg>');
        $filesystem->expects($this->never())->method('write');
        $filesystem->expects($this->never())->method('delete');

        $this->expectException(FileIsNotSupportedImageException::class);
        (new ImageProcessor($filesystem))->convertToShopFormatAndGetNewFilename('tmp/logo.svg');
    }

    public function testSvgWithRasterExtensionIsRejectedBeforeStorage(): void
    {
        $filesystem = $this->createMock(FilesystemOperator::class);
        $filesystem->method('mimeType')->willReturn('image/png');
        $filesystem->method('read')->willReturn('<svg xmlns="http://www.w3.org/2000/svg"/>');
        $filesystem->expects($this->never())->method('delete');
        $filesystem->expects($this->never())->method('write');

        $this->expectException(FileIsNotSupportedImageException::class);
        (new ImageProcessor($filesystem))->convertToShopFormatAndGetNewFilename('tmp/logo.png');
    }
}
