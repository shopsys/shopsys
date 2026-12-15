<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Component\ContentEditor\Wysiwyg;

use Override;
use Shopsys\FrameworkBundle\Component\Cdn\CdnFacade;
use Shopsys\FrameworkBundle\Component\ContentEditor\Wysiwyg\WysiwygType;
use Shopsys\FrameworkBundle\Component\Translation\Translator;
use Shopsys\FrameworkBundle\Form\Transformers\WysiwygCdnDataTransformer;
use Shopsys\FrameworkBundle\Twig\CsrfExtension;
use Symfony\Component\OptionsResolver\Exception\InvalidOptionsException;
use Tests\FrameworkBundle\Unit\Form\AbstractHtmlContentFieldTestCase;

final class WysiwygTypeTest extends AbstractHtmlContentFieldTestCase
{
    private const array MODES = [
        'default' => [
            'toolbar' => ['bold', '|', 'image'],
            'styles' => [
                ['name' => 'imageBorder', 'title' => 'Border', 'element' => 'image', 'class_name' => 'image-border'],
            ],
        ],
        'perex' => [
            'toolbar' => ['image', 'link', 'superscript'],
            'styles' => [
                ['name' => 'lead', 'title' => 'Lead', 'element' => 'paragraph', 'class_name' => 'lead'],
            ],
        ],
    ];

    #[Override]
    protected function setUp(): void
    {
        parent::setUp();

        $translator = $this->createStub(Translator::class);
        $translator->method('trans')->willReturnCallback(static fn (string $id) => 'translated ' . $id);
        Translator::injectSelf($translator);
    }

    public function testSubmittedContentUsesCdnUrls(): void
    {
        $form = $this->factory->create(WysiwygType::class);
        $form->submit('<img src="https://shop.test/content/wysiwyg/a.jpg">');

        $this->assertSame('<img src="https://cdn.test/content/wysiwyg/a.jpg">', $form->getData());
    }

    public function testViewContainsDefaultModeWithTranslatedStyleTitles(): void
    {
        $view = $this->factory->create(WysiwygType::class)->createView();

        $this->assertSame([
            'toolbar' => ['bold', '|', 'image'],
            'styles' => [
                ['title' => 'translated Border', 'name' => 'imageBorder', 'element' => 'image', 'class_name' => 'image-border'],
            ],
        ], $view->vars['mode']);
        $this->assertFalse($view->vars['inline']);
    }

    public function testViewContainsProjectMode(): void
    {
        $view = $this->factory->create(WysiwygType::class, null, ['mode' => 'perex'])->createView();

        $this->assertSame(['image', 'link', 'superscript'], $view->vars['mode']['toolbar']);
        $this->assertSame('translated Lead', $view->vars['mode']['styles'][0]['title']);
    }

    public function testUnknownModeIsRefused(): void
    {
        $this->expectException(InvalidOptionsException::class);

        $this->factory->create(WysiwygType::class, null, ['mode' => 'unknown']);
    }

    public function testViewContainsInline(): void
    {
        $view = $this->factory->create(WysiwygType::class, null, ['inline' => true])->createView();

        $this->assertTrue($view->vars['inline']);
    }

    public function testViewContainsImageSettingsUploadUrlAndAvailableVariables(): void
    {
        $view = $this->factory->create(WysiwygType::class, null, [
            'available_variables' => [
                '{order_number}' => 'Order number',
            ],
        ])->createView();

        $this->assertSame([480, 768], $view->vars['image_widths']);
        $this->assertSame(768, $view->vars['image_default_width']);
        $this->assertSame([256, 480, 768, 1024], $view->vars['image_allowed_sizes']);
        $this->assertSame('https://shop.test/admin/media/upload?routeCsrfToken=token', $view->vars['media_upload_url']);
        $this->assertStringContainsString('<code>{order_number}</code> &ndash; Order number', $view->vars['help']);
        $this->assertTrue($view->vars['help_html']);
    }

    public function testDisabledFieldKeepsItsValueOnSubmit(): void
    {
        $form = $this->factory->create(WysiwygType::class, '<p>stored</p>', [
            'disabled' => true,
        ]);
        $form->submit('<p>changed</p>');

        $this->assertSame('<p>stored</p>', $form->getData());
    }

    #[Override]
    protected function getTestedFormTypeClass(): string
    {
        return WysiwygType::class;
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    protected function getPreloadedFormTypes(): array
    {
        $cdnFacade = $this->createStub(CdnFacade::class);
        $cdnFacade->method('replaceUrlsByCdnForAssets')->willReturnCallback(
            static fn (?string $content) => str_replace('https://shop.test/', 'https://cdn.test/', (string)$content),
        );

        $csrfExtension = $this->createStub(CsrfExtension::class);
        $csrfExtension->method('protectedUrl')->willReturnMap([
            ['admin_media_upload', [], false, 'https://shop.test/admin/media/upload?routeCsrfToken=token'],
        ]);

        return [
            new WysiwygType(
                new WysiwygCdnDataTransformer($cdnFacade),
                $csrfExtension,
                self::MODES,
                [480, 768],
                768,
                ['256', '480', '768', '1024'],
            ),
        ];
    }
}
