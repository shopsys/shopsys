<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Form\Admin\Advert;

use Override;
use Shopsys\FormTypesBundle\ActionBarType;
use Shopsys\FormTypesBundle\YesNoType;
use Shopsys\FrameworkBundle\Component\Domain\AdminDomainTabsFacade;
use Shopsys\FrameworkBundle\Component\Translation\Translator;
use Shopsys\FrameworkBundle\Form\CategoriesType;
use Shopsys\FrameworkBundle\Form\Constraints\MustUploadFile;
use Shopsys\FrameworkBundle\Form\DateTimeType;
use Shopsys\FrameworkBundle\Form\DisplayOnlyType;
use Shopsys\FrameworkBundle\Form\GroupType;
use Shopsys\FrameworkBundle\Form\ImageUploadType;
use Shopsys\FrameworkBundle\Form\ValidationGroup;
use Shopsys\FrameworkBundle\Model\Advert\Advert;
use Shopsys\FrameworkBundle\Model\Advert\AdvertData;
use Shopsys\FrameworkBundle\Model\Advert\AdvertFacade;
use Shopsys\FrameworkBundle\Model\Advert\AdvertPositionRegistry;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\TextareaType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints;
use Symfony\Component\Validator\Context\ExecutionContextInterface;

final class AdvertFormType extends AbstractType
{
    public const string VALIDATION_GROUP_TYPE_IMAGE = 'typeImage';
    public const string VALIDATION_GROUP_TYPE_CODE = 'typeCode';
    public const string SCENARIO_CREATE = 'create';
    public const string SCENARIO_EDIT = 'edit';

    public function __construct(
        private readonly AdvertPositionRegistry $advertPositionRegistry,
        private readonly AdminDomainTabsFacade $adminDomainTabsFacade,
    ) {
    }

    #[Override]
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builderSettingsGroup = $builder->create('settings', GroupType::class, [
            'label' => 'Settings',
        ]);

        $builderSettingsGroup
            ->add('domain', DisplayOnlyType::class, [
                'data' => $this->adminDomainTabsFacade->getSelectedDomainConfig()->getName(),
                'label' => 'Domain',
            ]);

        if ($options['scenario'] === self::SCENARIO_EDIT) {
            $builderSettingsGroup
                ->add('id', DisplayOnlyType::class, [
                    'data' => $options['advert']->getId(),
                    'label' => 'ID',
                ]);
        }

        $builderSettingsGroup
            ->add('name', TextType::class, [
                'required' => true,
                'constraints' => [
                    new Constraints\NotBlank(message: 'Please enter name of advertisement area'),
                ],
                'label' => 'Name',
                'help' => t('Name serves only for internal use within the administration.'),
            ])
            ->add('type', ChoiceType::class, [
                'required' => true,
                'choices' => [
                    t('HTML code') => Advert::TYPE_CODE,
                    t('Image with link') => Advert::TYPE_IMAGE,
                ],
                'expanded' => true,
                'multiple' => false,
                'constraints' => [
                    new Constraints\NotBlank(message: 'Please choose advertisement type'),
                ],
                'label' => 'Type',
            ])
            ->add('positionName', ChoiceType::class, [
                'required' => true,
                'choices' => array_flip($this->advertPositionRegistry->getAllLabelsIndexedByNames()),
                'placeholder' => '-- Choose area --',
                'constraints' => [
                    new Constraints\NotBlank(message: 'Please choose advertisement area'),
                ],
                'label' => 'Area',
            ])
            ->add('categories', CategoriesType::class, [
                'required' => false,
                'domain_id' => $this->adminDomainTabsFacade->getSelectedDomainId(),
                'label' => 'Assign to category',
                'row_attr' => [
                    'data-js-advert-categories' => null,
                ],
            ])
            ->add('hidden', YesNoType::class, [
                'label' => 'Hide advertisement',
            ])
            ->add('code', TextareaType::class, [
                'label' => 'Code',
                'required' => true,
                'contains_html' => true,
                'constraints' => [
                    new Constraints\NotBlank(
                        message: 'Please enter HTML code for advertisement area',
                        groups: [self::VALIDATION_GROUP_TYPE_CODE],
                    ),
                ],
                'row_attr' => [
                    'data-js-advert-type-content' => 'code',
                ],
            ]);

        $builderImageGroup = $builder->create('image_group', GroupType::class, [
            'label' => 'Images',
            'row_attr' => [
                'data-js-advert-type-content' => 'image',
            ],
        ]);

        $builderImageGroup
            ->add('link', TextType::class, [
                'required' => false,
                'label' => 'Link',
            ]);

        $imageConstraints = [
            new MustUploadFile(
                message: 'Choose image',
                groups: [self::VALIDATION_GROUP_TYPE_IMAGE],
            ),
        ];

        $builderImageGroup
            ->add('image', ImageUploadType::class, [
                'required' => false,
                'image_entity_class' => Advert::class,
                'image_type' => AdvertFacade::IMAGE_TYPE_WEB,
                'file_constraints' => [
                    new Constraints\File(
                        maxSize: '15M',
                        maxSizeMessage: 'Uploaded image is too large ({{ size }} {{ suffix }}). '
                            . 'Maximum size of an image is {{ limit }} {{ suffix }}.',
                    ),
                ],
                'constraints' => $imageConstraints,
                'label' => 'Upload new image',
                'entity' => $options['advert'],
                'info_text' => t('You can upload following formats: PNG, JPG, GIF'),
                'hide_delete_button' => true,
            ]);

        $builderImageGroup
            ->add('mobileImage', ImageUploadType::class, [
                'required' => false,
                'image_entity_class' => Advert::class,
                'image_type' => AdvertFacade::IMAGE_TYPE_MOBILE,
                'file_constraints' => [
                    new Constraints\File(
                        maxSize: '15M',
                        maxSizeMessage: 'Uploaded image is too large ({{ size }} {{ suffix }}). '
                            . 'Maximum size of an image is {{ limit }} {{ suffix }}.',
                    ),
                ],
                'constraints' => $imageConstraints,
                'label' => 'Upload image for mobile devices',
                'entity' => $options['advert'],
                'info_text' => t('You can upload following formats: PNG, JPG, GIF'),
                'hide_delete_button' => true,
            ]);

        $builder
            ->add($builderSettingsGroup)
            ->add($builderImageGroup)
            ->add('datetimeVisibleFrom', DateTimeType::class, [
                'required' => false,
                'label' => 'Display date FROM',
            ])
            ->add('datetimeVisibleTo', DateTimeType::class, [
                'required' => false,
                'label' => 'Display date TO',
            ])
            ->add('actionBar', ActionBarType::class, [
                'back_route' => 'admin_crud_advert_list',
                'entity' => $options['advert'],
            ]);
    }

    #[Override]
    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver
            ->setRequired(['scenario', 'advert'])
            ->setAllowedValues('scenario', [self::SCENARIO_CREATE, self::SCENARIO_EDIT])
            ->setAllowedTypes('advert', [Advert::class, 'null'])
            ->setDefaults([
                'data_class' => AdvertData::class,
                'attr' => ['novalidate' => 'novalidate'],
                'constraints' => [
                    new Constraints\Callback(callback: [$this, 'checkDateValidity']),
                ],
                'validation_groups' => function (FormInterface $form) {
                    $validationGroups = [ValidationGroup::VALIDATION_GROUP_DEFAULT];

                    /** @var \Shopsys\FrameworkBundle\Model\Advert\AdvertData $advertData */
                    $advertData = $form->getData();

                    if ($advertData->type === Advert::TYPE_CODE) {
                        $validationGroups[] = self::VALIDATION_GROUP_TYPE_CODE;
                    } elseif ($advertData->type === Advert::TYPE_IMAGE) {
                        $validationGroups[] = self::VALIDATION_GROUP_TYPE_IMAGE;
                    }

                    return $validationGroups;
                },
            ]);
    }

    public function checkDateValidity(AdvertData $advertData, ExecutionContextInterface $context): void
    {
        if ($advertData->datetimeVisibleFrom !== null
            && $advertData->datetimeVisibleTo !== null
            && $advertData->datetimeVisibleTo <= $advertData->datetimeVisibleFrom
        ) {
            $context->buildViolation(t('"Display date TO" must be later than "Display date FROM"', [], Translator::VALIDATOR_TRANSLATION_DOMAIN))
                ->atPath('datetimeVisibleTo')
                ->addViolation();
        }
    }
}
