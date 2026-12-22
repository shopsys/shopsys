<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Form\Admin\Slider;

use Override;
use Shopsys\FormTypesBundle\ActionBarType;
use Shopsys\FormTypesBundle\YesNoType;
use Shopsys\FrameworkBundle\Component\Image\Processing\ImageProcessor;
use Shopsys\FrameworkBundle\Component\Translation\Translator;
use Shopsys\FrameworkBundle\Form\ColorPickerType;
use Shopsys\FrameworkBundle\Form\Constraints\MustUploadFile;
use Shopsys\FrameworkBundle\Form\DateTimeType;
use Shopsys\FrameworkBundle\Form\DisplayOnlyType;
use Shopsys\FrameworkBundle\Form\DomainType;
use Shopsys\FrameworkBundle\Form\GroupType;
use Shopsys\FrameworkBundle\Form\ImageUploadType;
use Shopsys\FrameworkBundle\Form\NumberSliderType;
use Shopsys\FrameworkBundle\Model\Slider\SliderItem;
use Shopsys\FrameworkBundle\Model\Slider\SliderItemData;
use Shopsys\FrameworkBundle\Model\Slider\SliderItemFacade;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\TextareaType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints;
use Symfony\Component\Validator\Context\ExecutionContextInterface;

final class SliderItemFormType extends AbstractType
{
    public const string SCENARIO_CREATE = 'create';
    public const string SCENARIO_EDIT = 'edit';

    private const int BUTTON_TEXT_MAX_LENGTH = 60;

    #[Override]
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builderSettingsGroup = $builder->create('settings', GroupType::class, [
            'label' => 'Settings',
        ]);

        if ($options['scenario'] === self::SCENARIO_EDIT) {
            $builderSettingsGroup
                ->add('id', DisplayOnlyType::class, [
                    'data' => $options['slider_item']->getId(),
                    'label' => 'ID',
                ])
                ->add('domainId', DomainType::class, [
                    'required' => true,
                    'attr' => ['readonly' => 'readonly'],
                    'label' => 'Domain',
                ]);
        }

        if ($options['scenario'] === self::SCENARIO_CREATE) {
            $builderSettingsGroup->add('domainId', DomainType::class, [
                'required' => true,
                'label' => 'Domain',
            ]);
        }

        $builderSettingsGroup
            ->add('name', TextType::class, [
                'required' => true,
                'constraints' => [
                    new Constraints\NotBlank(message: 'Please enter name'),
                ],
                'label' => 'Name',
            ])
            ->add('link', TextType::class, [
                'required' => true,
                'constraints' => [
                    new Constraints\NotBlank(message: 'Please enter link'),
                ],
                'label' => 'Link',
            ])
            ->add('description', TextareaType::class, [
                'required' => false,
                'label' => 'Description',
            ])
            ->add('buttonText', TextType::class, [
                'required' => false,
                'label' => 'Button text',
                'constraints' => [
                    new Constraints\Length(max: self::BUTTON_TEXT_MAX_LENGTH),
                ],
                'attr' => [
                    'maxlength' => self::BUTTON_TEXT_MAX_LENGTH,
                    'placeholder' => t('Show more'),
                ],
            ])
            ->add('rgbBackgroundColor', ColorPickerType::class, [
                'required' => true,
                'constraints' => [
                    new Constraints\NotBlank(message: 'Please enter description box background color'),
                ],
                'label' => 'Description background color',
            ])
            ->add('opacity', NumberSliderType::class, [
                'required' => true,
                'scale' => 2,
                'constraints' => [
                    new Constraints\NotBlank(message: 'Please enter description box opacity'),
                    new Constraints\Range(
                        min: 0,
                        max: 1,
                        notInRangeMessage: 'Opacity must be between {{ min }} and {{ max }}',
                    ),
                ],
                'label' => 'Description opacity',
            ])
            ->add('hidden', YesNoType::class, [
                'label' => 'Hide',
            ])
            ->add('datetimeVisibleFrom', DateTimeType::class, [
                'required' => false,
                'label' => 'Display date FROM',
            ])
            ->add('datetimeVisibleTo', DateTimeType::class, [
                'required' => false,
                'label' => 'Display date TO',
            ]);

        $builderImageGroup = $builder->create('image', GroupType::class, [
            'label' => 'Image',
        ]);

        $commonImageOptions = [
            'required' => $options['scenario'] === self::SCENARIO_CREATE,
            'constraints' => [
                new MustUploadFile(message: 'Please choose image'),
            ],
            'image_entity_class' => SliderItem::class,
            'file_constraints' => [
                new Constraints\File(
                    maxSize: '15M',
                    maxSizeMessage: 'Uploaded image is too large ({{ size }} {{ suffix }}). '
                        . 'Maximum size of an image is {{ limit }} {{ suffix }}.',
                    extensions: [ImageProcessor::EXTENSION_JPG, ImageProcessor::EXTENSION_JPEG, ImageProcessor::EXTENSION_PNG],
                ),
            ],
            'entity' => $options['slider_item'],
            'info_text' => t('You can upload following formats: PNG, JPG'),
            'hide_delete_button' => true,
        ];

        $builderImageGroup
            ->add('image', ImageUploadType::class, [
                ...$commonImageOptions,
                'image_type' => SliderItemFacade::IMAGE_TYPE_WEB,
                'label' => 'Upload image',
            ])
            ->add('mobileImage', ImageUploadType::class, [
                ...$commonImageOptions,
                'image_type' => SliderItemFacade::IMAGE_TYPE_MOBILE,
                'label' => 'Upload image for mobile devices',
            ]);

        $builder
            ->add($builderSettingsGroup)
            ->add($builderImageGroup)
            ->add('actionBar', ActionBarType::class, [
                'back_route' => 'admin_crud_slider_list',
                'entity' => $options['slider_item'],
            ]);
    }

    #[Override]
    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver
            ->setRequired(['scenario', 'slider_item'])
            ->addAllowedTypes('slider_item', [SliderItem::class, 'null'])
            ->addAllowedValues('scenario', [self::SCENARIO_CREATE, self::SCENARIO_EDIT])
            ->setDefaults([
                'data_class' => SliderItemData::class,
                'attr' => ['novalidate' => 'novalidate'],
                'constraints' => [
                    new Constraints\Callback(callback: [$this, 'checkDateValidity']),
                ],
            ]);
    }

    public function checkDateValidity(SliderItemData $sliderItemData, ExecutionContextInterface $context): void
    {
        if ($sliderItemData->datetimeVisibleFrom !== null
            && $sliderItemData->datetimeVisibleTo !== null
            && $sliderItemData->datetimeVisibleTo <= $sliderItemData->datetimeVisibleFrom
        ) {
            $context->buildViolation(t('"Display date TO" must be later than "Display date FROM"', [], Translator::VALIDATOR_TRANSLATION_DOMAIN))
                ->atPath('datetimeVisibleTo')
                ->addViolation();
        }
    }
}
