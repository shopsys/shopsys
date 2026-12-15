<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\ContentEditor\Wysiwyg;

use Override;
use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;
use Shopsys\FrameworkBundle\Component\Translation\Translator;
use Shopsys\FrameworkBundle\Form\Transformers\WysiwygCdnDataTransformer;
use Shopsys\FrameworkBundle\Twig\CsrfExtension;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\TextareaType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\Form\FormView;
use Symfony\Component\OptionsResolver\OptionsResolver;

final class WysiwygType extends AbstractType
{
    /**
     * @param array<string, array{toolbar: string[], styles: array<int, array{name: string, title: string, element: string, class_name: string}>}> $modes
     * @param int[] $imageWidths
     * @param string[] $imageAllowedSizes
     */
    public function __construct(
        protected readonly WysiwygCdnDataTransformer $wysiwygCdnDataTransformer,
        protected readonly CsrfExtension $csrfExtension,
        protected readonly array $modes,
        protected readonly array $imageWidths,
        protected readonly int $imageDefaultWidth,
        protected readonly array $imageAllowedSizes,
    ) {
    }

    #[Override]
    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver
            ->setDefaults([
                'mode' => 'default',
                'inline' => false,
                'available_variables' => [],
                'contains_html' => true,
            ])
            ->setAllowedValues('mode', array_keys($this->modes))
            ->setAllowedTypes('inline', 'bool')
            ->setAllowedTypes('available_variables', 'array');
    }

    #[Override]
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder->addModelTransformer($this->wysiwygCdnDataTransformer);
    }

    #[Override]
    public function buildView(FormView $view, FormInterface $form, array $options): void
    {
        $view->vars['mode'] = $this->getModeDefinition($options['mode']);
        $view->vars['inline'] = $options['inline'];
        $view->vars['image_widths'] = $this->imageWidths;
        $view->vars['image_default_width'] = $this->imageDefaultWidth;
        $view->vars['image_allowed_sizes'] = array_map('intval', $this->imageAllowedSizes);
        $view->vars['media_upload_url'] = $this->csrfExtension->protectedUrl('admin_media_upload');

        if (count($options['available_variables']) === 0) {
            return;
        }

        $variablesHtml = $this->buildVariablesHelpHtml($options['available_variables']);
        $view->vars['help'] = ($view->vars['help'] ?? '') . $variablesHtml;
        $view->vars['help_html'] = true;
    }

    #[Override]
    public function getParent(): string
    {
        return TextareaType::class;
    }

    /**
     * @return array{toolbar: string[], styles: array<int, array{name: string, title: string, element: string, class_name: string}>}
     */
    protected function getModeDefinition(string $mode): array
    {
        $definition = $this->modes[$mode];

        return [
            'toolbar' => $definition['toolbar'],
            'styles' => array_map(
                fn (array $style) => ['title' => $this->translateStyleTitle($style['title'])] + $style,
                $definition['styles'],
            ),
        ];
    }

    protected function translateStyleTitle(string $title): string
    {
        return match ($title) {
            'Border' => t('Border'),
            'Shadow' => t('Shadow'),
            default => ExtendedClassNameResolver::resolve(Translator::class)::staticTrans($title),
        };
    }

    /**
     * @param array<string, string> $variables
     */
    protected function buildVariablesHelpHtml(array $variables): string
    {
        $items = [];

        foreach ($variables as $variable => $description) {
            $items[] = sprintf(
                '<li><code>%s</code> &ndash; %s</li>',
                htmlspecialchars($variable, ENT_QUOTES, 'UTF-8'),
                htmlspecialchars($description, ENT_QUOTES, 'UTF-8'),
            );
        }

        return sprintf(
            '<div><h5>%s</h5><ul class="list-unstyled">%s</ul></div>',
            t('Available placeholders'),
            implode('', $items),
        );
    }
}
