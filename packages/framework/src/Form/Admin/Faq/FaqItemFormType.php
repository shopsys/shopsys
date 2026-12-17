<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Form\Admin\Faq;

use FOS\CKEditorBundle\Form\Type\CKEditorType;
use Override;
use Shopsys\FormTypesBundle\ActionBarType;
use Shopsys\FormTypesBundle\YesNoType;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Form\DomainType;
use Shopsys\FrameworkBundle\Form\GroupType;
use Shopsys\FrameworkBundle\Model\Faq\FaqItem;
use Shopsys\FrameworkBundle\Model\Faq\FaqItemData;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints\Choice;
use Symfony\Component\Validator\Constraints\NotBlank;

final class FaqItemFormType extends AbstractType
{
    public function __construct(private readonly Domain $domain)
    {
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $settings = $builder->create('settings', GroupType::class, ['label' => 'Settings']);

        if ($options['faq_item'] === null) {
            $settings->add('domainId', DomainType::class, [
                'label' => 'Domain',
                'constraints' => [
                    new NotBlank(),
                    new Choice(choices: $this->domain->getAdminEnabledDomainIds()),
                ],
            ]);
        }

        $settings
            ->add('question', TextType::class, [
                'label' => 'Question',
                'constraints' => [new NotBlank()],
            ])
            ->add('answer', CKEditorType::class, [
                'label' => 'Answer',
                'sanitize_html' => true,
                'sanitizer' => 'shopsys.ckeditor_preview',
                'config_name' => 'faq',
                'constraints' => [new NotBlank()],
            ])
            ->add('hidden', YesNoType::class, [
                'label' => 'Hide',
            ]);

        $builder
            ->add($settings)
            ->add('actionBar', ActionBarType::class, [
                'back_route' => 'admin_crud_faq_item_list',
                'entity' => $options['faq_item'],
            ]);
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver
            ->setRequired(['faq_item'])
            ->addAllowedTypes('faq_item', [FaqItem::class, 'null'])
            ->setDefaults([
                'data_class' => FaqItemData::class,
                'attr' => ['novalidate' => 'novalidate'],
            ]);
    }
}
