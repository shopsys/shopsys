<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Form\Admin\SocialNetworkLink;

use Override;
use Shopsys\FormTypesBundle\ActionBarType;
use Shopsys\FrameworkBundle\Form\Admin\SocialNetworkLink\SocialNetworkLinkFormType;
use Shopsys\FrameworkBundle\Form\Admin\SocialNetworkLink\SocialNetworkLinksFormType;
use Shopsys\FrameworkBundle\Form\CollectionTypeExtension;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLinkData;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLinkDataFactory;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkTypeEnum;
use Symfony\Component\EventDispatcher\EventDispatcherInterface;
use Symfony\Component\Form\Extension\Core\Type\CollectionType;
use Symfony\Component\Form\Extension\Validator\ValidatorExtension;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\Form\PreloadedExtension;
use Symfony\Component\Form\Test\TypeTestCase;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;
use Symfony\Component\Validator\Validation;
use Tests\FrameworkBundle\Test\SetTranslatorTrait;

class SocialNetworkLinksFormTypeTest extends TypeTestCase
{
    use SetTranslatorTrait;

    public function testLinksKeepSubmittedOrderAfterReorderingAddingAndRemoving(): void
    {
        $form = $this->submitLinks([
            2 => [
                'type' => SocialNetworkTypeEnum::YOUTUBE,
                'url' => 'https://example.com/youtube',
            ],
            3 => [
                'type' => SocialNetworkTypeEnum::X,
                'url' => 'https://example.com/x',
            ],
            0 => [
                'type' => SocialNetworkTypeEnum::FACEBOOK,
                'url' => 'https://example.com/facebook-changed',
            ],
        ]);

        $this->assertTrue($form->isValid(), (string)$form->getErrors(true));
        $this->assertSame(
            [
                [SocialNetworkTypeEnum::YOUTUBE, 'https://example.com/youtube'],
                [SocialNetworkTypeEnum::X, 'https://example.com/x'],
                [SocialNetworkTypeEnum::FACEBOOK, 'https://example.com/facebook-changed'],
            ],
            $this->getTypesAndUrls($form),
        );
    }

    public function testErrorStaysWithItsLinkAfterReordering(): void
    {
        $form = $this->submitLinks([
            2 => ['type' => SocialNetworkTypeEnum::YOUTUBE, 'url' => 'https://example.com/youtube'],
            0 => ['type' => SocialNetworkTypeEnum::FACEBOOK, 'url' => 'not a url'],
            1 => ['type' => SocialNetworkTypeEnum::INSTAGRAM, 'url' => 'https://example.com/instagram'],
        ]);

        $this->assertFalse($form->isValid());

        $linksForm = $form->get('socialNetworksGroup')->get('socialNetworkLinks');
        $this->assertSame(
            [SocialNetworkTypeEnum::YOUTUBE, SocialNetworkTypeEnum::FACEBOOK, SocialNetworkTypeEnum::INSTAGRAM],
            array_map(
                static fn (FormInterface $linkForm): string => $linkForm->get('type')->getViewData(),
                array_values($linksForm->all()),
            ),
        );
        $this->assertCount(0, $linksForm->get('0')->getErrors(true));
        $this->assertCount(1, $linksForm->get('1')->get('url')->getErrors());
        $this->assertCount(0, $linksForm->get('2')->getErrors(true));
    }

    public function testRepeatedSocialNetworkIsReportedOnTheRepeatedLink(): void
    {
        $form = $this->submitLinks([
            ['type' => SocialNetworkTypeEnum::FACEBOOK, 'url' => 'https://example.com/facebook'],
            ['type' => SocialNetworkTypeEnum::FACEBOOK, 'url' => 'https://example.com/facebook-again'],
        ]);

        $linksForm = $form->get('socialNetworksGroup')->get('socialNetworkLinks');

        $this->assertCount(0, $linksForm->get('0')->getErrors(true));
        $this->assertCount(1, $linksForm->get('1')->get('type')->getErrors());
    }

    public function testCustomLinkCanBeAddedRepeatedly(): void
    {
        $form = $this->submitLinks([
            ['type' => SocialNetworkTypeEnum::CUSTOM, 'name' => 'Our blog', 'url' => 'https://example.com/blog'],
            ['type' => SocialNetworkTypeEnum::CUSTOM, 'name' => 'Our podcast', 'url' => 'https://example.com/podcast'],
        ]);

        $this->assertTrue($form->isValid(), (string)$form->getErrors(true));
        $this->assertSame(
            ['Our blog', 'Our podcast'],
            array_column($form->getData()['socialNetworkLinks'], 'name'),
        );
    }

    public function testCustomLinkRequiresName(): void
    {
        $form = $this->submitLinks([
            ['type' => SocialNetworkTypeEnum::FACEBOOK, 'name' => '', 'url' => 'https://example.com/facebook'],
            ['type' => SocialNetworkTypeEnum::CUSTOM, 'name' => ' ', 'url' => 'https://example.com/blog'],
        ]);

        $linksForm = $form->get('socialNetworksGroup')->get('socialNetworkLinks');

        $this->assertCount(0, $linksForm->get('0')->getErrors(true));
        $this->assertCount(1, $linksForm->get('1')->get('name')->getErrors());
    }

    public function testNameIsValidatedOnlyForCustomLink(): void
    {
        $tooLongName = str_repeat('a', 101);
        $form = $this->submitLinks([
            ['type' => SocialNetworkTypeEnum::FACEBOOK, 'name' => $tooLongName, 'url' => 'https://example.com/facebook'],
            ['type' => SocialNetworkTypeEnum::CUSTOM, 'name' => $tooLongName, 'url' => 'https://example.com/blog'],
        ]);

        $linksForm = $form->get('socialNetworksGroup')->get('socialNetworkLinks');

        $this->assertCount(0, $linksForm->get('0')->getErrors(true));
        $this->assertCount(1, $linksForm->get('1')->get('name')->getErrors());
    }

    public function testAddedBlankLinkIsReportedOnItsFields(): void
    {
        $form = $this->submitLinks([
            ['type' => SocialNetworkTypeEnum::FACEBOOK, 'name' => '', 'url' => 'https://example.com/facebook'],
            ['type' => SocialNetworkTypeEnum::INSTAGRAM, 'name' => '', 'url' => 'https://example.com/instagram'],
            ['type' => SocialNetworkTypeEnum::YOUTUBE, 'name' => '', 'url' => 'https://example.com/youtube'],
            ['type' => '', 'name' => '', 'url' => ''],
        ]);

        $blankLinkForm = $form->get('socialNetworksGroup')->get('socialNetworkLinks')->get('3');

        $this->assertCount(1, $blankLinkForm->get('type')->getErrors());
        $this->assertCount(0, $blankLinkForm->get('name')->getErrors());
        $this->assertCount(1, $blankLinkForm->get('url')->getErrors());
    }

    public function testAllLinksCanBeRemoved(): void
    {
        $form = $this->submitLinks([]);

        $this->assertTrue($form->isValid());
        $this->assertSame([], $form->getData()['socialNetworkLinks']);
    }

    #[Override]
    protected function setUp(): void
    {
        $this->dispatcher = $this->createStub(EventDispatcherInterface::class);

        $this->setTranslator();

        parent::setUp();
    }

    #[Override]
    protected function getExtensions(): array
    {
        return [
            new ValidatorExtension(Validation::createValidator()),
            new PreloadedExtension(
                [
                    new SocialNetworkLinkFormType(new SocialNetworkTypeEnum(), new SocialNetworkLinkDataFactory()),
                    new ActionBarType($this->createStub(UrlGeneratorInterface::class)),
                ],
                [CollectionType::class => [new CollectionTypeExtension()]],
            ),
        ];
    }

    /**
     * @param array<int, array{type: string, name?: string, url: string}> $submittedLinks
     */
    private function submitLinks(array $submittedLinks): FormInterface
    {
        $form = $this->factory->create(SocialNetworkLinksFormType::class, [
            'socialNetworkLinks' => [
                $this->createLinkData(SocialNetworkTypeEnum::FACEBOOK, 'https://example.com/facebook'),
                $this->createLinkData(SocialNetworkTypeEnum::INSTAGRAM, 'https://example.com/instagram'),
                $this->createLinkData(SocialNetworkTypeEnum::YOUTUBE, 'https://example.com/youtube'),
            ],
        ]);

        return $form->submit(['socialNetworksGroup' => ['socialNetworkLinks' => $submittedLinks]]);
    }

    private function createLinkData(string $type, string $url): SocialNetworkLinkData
    {
        $socialNetworkLinkData = new SocialNetworkLinkData();
        $socialNetworkLinkData->type = $type;
        $socialNetworkLinkData->url = $url;

        return $socialNetworkLinkData;
    }

    /**
     * @return array<int, array{string|null, string|null}>
     */
    private function getTypesAndUrls(FormInterface $form): array
    {
        return array_map(
            static fn (SocialNetworkLinkData $socialNetworkLinkData): array => [
                $socialNetworkLinkData->type,
                $socialNetworkLinkData->url,
            ],
            $form->getData()['socialNetworkLinks'],
        );
    }
}
