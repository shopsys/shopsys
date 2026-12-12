<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Form\Admin\Product;

use Override;
use Shopsys\FrameworkBundle\Model\Product\MassAction\ProductMassActionData;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\SubmitType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;

final class ProductMassActionFormType extends AbstractType
{
    #[Override]
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('selectType', ChoiceType::class, [
                'required' => true,
                'choices' => [
                    t('Only checked products') => ProductMassActionData::SELECT_TYPE_CHECKED,
                    t('All search results') => ProductMassActionData::SELECT_TYPE_ALL_RESULTS,
                ],
            ])
            ->add('action', ChoiceType::class, [
                'required' => true,
                'choices' => [
                    t('Set') => ProductMassActionData::ACTION_SET,
                ],
            ])
            ->add('subject', ChoiceType::class, [
                'required' => true,
                'choices' => [
                    t('Hiding product') => ProductMassActionData::SUBJECT_PRODUCT_HIDDEN,
                ],
            ])
            ->add('value', ChoiceType::class, [
                'required' => true,
                'choices' => [
                    t('Hide') => ProductMassActionData::VALUE_PRODUCT_HIDE,
                    t('Display') => ProductMassActionData::VALUE_PRODUCT_SHOW,
                ],
                'choice_attr' => static fn (int $value): array => [
                    'data-confirm-action' => match ($value) {
                        ProductMassActionData::VALUE_PRODUCT_HIDE => 'hide',
                        ProductMassActionData::VALUE_PRODUCT_SHOW => 'display',
                    },
                ],
            ])
            ->add('submit', SubmitType::class);
    }

    #[Override]
    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults([
            'attr' => [
                'novalidate' => 'novalidate',
            ],
            'data_class' => ProductMassActionData::class,
        ]);
    }
}
