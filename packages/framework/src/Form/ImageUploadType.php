<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Form;

use League\Flysystem\FilesystemOperator;
use Override;
use Shopsys\FrameworkBundle\Component\FileUpload\ImageUploadData;
use Shopsys\FrameworkBundle\Component\Image\Config\ImageConfig;
use Shopsys\FrameworkBundle\Component\Image\ImageFacade;
use Shopsys\FrameworkBundle\Component\Image\Processing\ImageProcessor;
use Shopsys\FrameworkBundle\Form\Locale\LocalizedType;
use Shopsys\FrameworkBundle\Form\Transformers\ImagesIdsToImagesTransformer;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\CollectionType;
use Symfony\Component\Form\Extension\Core\Type\FileType;
use Symfony\Component\Form\Extension\Core\Type\HiddenType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\Form\FormEvent;
use Symfony\Component\Form\FormEvents;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\Form\FormView;
use Symfony\Component\HttpFoundation\File\File;
use Symfony\Component\OptionsResolver\Options;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints;
use Symfony\Component\Validator\Context\ExecutionContextInterface;

final class ImageUploadType extends AbstractType
{
    public function __construct(
        private readonly ImageFacade $imageFacade,
        private readonly ImagesIdsToImagesTransformer $imagesIdsToImagesTransformer,
        private readonly ImageConfig $imageConfig,
        private readonly ImageProcessor $imageProcessor,
        private readonly FilesystemOperator $filesystem,
    ) {
    }

    #[Override]
    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults([
            'data_class' => ImageUploadData::class,
            'file_content_constraints' => [new Constraints\Callback($this->validateImageContent(...))],
            'entity' => null,
            'image_type' => null,
            'multiple' => null,
            'image_entity_class' => null,
            'hide_delete_button' => false,
        ]);

        $resolver->setNormalizer(
            'file_constraints',
            function (Options $options, $fileConstraints) {
                // ensure the image format is always validated, unless the formats are restricted by an own File constraint
                if ($this->getExtensionsFromFileConstraints($fileConstraints) !== []) {
                    return $fileConstraints;
                }

                return array_merge(
                    [
                        new Constraints\File(extensions: ImageProcessor::SUPPORTED_EXTENSIONS),
                    ],
                    $fileConstraints,
                );
            },
        );
    }

    public function validateImageContent(File $file, ExecutionContextInterface $context): void
    {
        if ($this->imageProcessor->getValidatedImageContent($this->filesystem->read($file->getPathname()), $file->getExtension()) === null) {
            $context->buildViolation('This file is not a valid image.')->addViolation();
        }
    }

    #[Override]
    public function buildView(FormView $view, FormInterface $form, array $options): void
    {
        $view->vars['entity'] = $options['entity'];
        $view->vars['images_by_id'] = $this->getImagesIndexedById($options);
        $view->vars['image_type'] = $options['image_type'];
        $view->vars['multiple'] = $this->isMultiple($options);
        $view->vars['hide_delete_button'] = $options['hide_delete_button'];
    }

    #[Override]
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder->resetModelTransformers();

        $builder->add(
            $builder->create('orderedImages', CollectionType::class, [
                'required' => false,
                'entry_type' => HiddenType::class,
                // a form loaded before images were deleted from another browser tab submits more IDs than there are stored images, the transformer skips the unknown ones
                'allow_add' => true,
            ])->addModelTransformer($this->imagesIdsToImagesTransformer),
        );
        $imagesIndexedById = $this->getImagesIndexedById($options);
        $builder->add(
            $builder->create('imagesToDelete', ChoiceType::class, [
                'required' => false,
                'multiple' => true,
                'expanded' => true,
                'choices' => $imagesIndexedById,
                'choice_label' => 'filename',
                'choice_value' => 'id',
            ])->addEventListener(
                FormEvents::PRE_SUBMIT,
                // an image already deleted from another browser tab is not a valid choice anymore, so it is dropped instead of failing the validation
                static fn (FormEvent $event) => $event->setData(
                    is_array($event->getData()) ? array_intersect($event->getData(), array_keys($imagesIndexedById)) : $event->getData(),
                ),
                // must run before the ChoiceType listener that validates the submitted values
                128,
            ),
        )
        ->add('file', FileType::class, $this->getFileFieldOptions($options));

        $builder
            ->add('uploadedFilenames', CollectionType::class, [
                'entry_type' => LocalizedType::class,
                'allow_add' => true,
                'entry_options' => [
                    'label' => '',
                    'entry_options' => [
                        'constraints' => [
                            new Constraints\Length(
                                max: 245,
                                maxMessage: 'File name cannot be longer than {{ limit }} characters',
                            ),
                        ],
                    ],
                ],
            ])->add(
                $builder->create('namesIndexedByImageIdAndLocale', CollectionType::class, [
                    'required' => false,
                    // names of images that were deleted from another browser tab in the meantime are ignored
                    'allow_extra_fields' => true,
                    'entry_type' => LocalizedType::class,
                    'label' => false,
                    'entry_options' => [
                        'label' => false,
                        'entry_options' => [
                            'constraints' => [
                                new Constraints\Length(
                                    max: 245,
                                    maxMessage: 'File name cannot be longer than {{ limit }} characters',
                                ),
                            ],
                        ],
                    ],
                ]),
            );
    }

    /**
     * @param array<string, mixed> $options
     * @return array<string, mixed>
     */
    private function getFileFieldOptions(array $options): array
    {
        $extensions = [];

        // File::$extensions supports both a plain list and the associative "extension => mime type(s)" form
        foreach ($this->getExtensionsFromFileConstraints($options['file_constraints']) as $extension => $mimeTypes) {
            $extensions[] = is_string($extension) ? $extension : $mimeTypes;
        }

        return [
            'multiple' => $this->isMultiple($options),
            'mapped' => false,
            'attr' => [
                // hint the browser's file picker with the same extensions the validation allows
                'accept' => '.' . implode(',.', $extensions),
            ],
        ];
    }

    /**
     * @param array<\Symfony\Component\Validator\Constraint> $fileConstraints
     * @return array<int|string, string|array<string>>
     */
    private function getExtensionsFromFileConstraints(array $fileConstraints): array
    {
        foreach ($fileConstraints as $fileConstraint) {
            if ($fileConstraint instanceof Constraints\File && (array)$fileConstraint->extensions !== []) {
                return (array)$fileConstraint->extensions;
            }
        }

        return [];
    }

    /**
     * @return \Shopsys\FrameworkBundle\Component\Image\Image[]
     */
    private function getImagesIndexedById(array $options): array
    {
        if ($options['entity'] === null) {
            return [];
        }

        return $this->imageFacade->getImagesByEntityIndexedById($options['entity'], $options['image_type']);
    }

    private function isMultiple(array $options): bool
    {
        if ($options['multiple'] !== null) {
            return $options['multiple'];
        }

        if ($options['image_entity_class'] === null) {
            return false;
        }

        $imageEntityConfig = $this->imageConfig->getImageEntityConfigByClass($options['image_entity_class']);

        return $imageEntityConfig->isMultiple($options['image_type']);
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getParent(): string
    {
        return AbstractFileUploadType::class;
    }
}
