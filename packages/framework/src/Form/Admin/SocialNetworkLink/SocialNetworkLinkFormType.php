<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Form\Admin\SocialNetworkLink;

use Override;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLinkData;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLinkDataFactory;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkTypeEnum;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\Extension\Core\Type\UrlType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints;
use Symfony\Component\Validator\Context\ExecutionContextInterface;

final class SocialNetworkLinkFormType extends AbstractType
{
    public function __construct(
        private readonly SocialNetworkTypeEnum $socialNetworkTypeEnum,
        private readonly SocialNetworkLinkDataFactory $socialNetworkLinkDataFactory,
    ) {
    }

    #[Override]
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('type', ChoiceType::class, [
                'choices' => $this->socialNetworkTypeEnum->getAllIndexedByLabels(),
                'choice_translation_domain' => false,
                'placeholder' => t('-- Choose social network --'),
                'label' => t('Social network'),
                'constraints' => [
                    new Constraints\NotBlank(message: 'Please choose social network'),
                ],
            ])
            ->add('name', TextType::class, [
                'label' => t('Link name'),
                'required' => false,
            ])
            ->add('url', UrlType::class, [
                'default_protocol' => 'https',
                'label' => t('URL'),
                'constraints' => [
                    new Constraints\NotBlank(message: 'Please enter URL'),
                    new Constraints\Url(
                        message: 'Please enter valid URL',
                        protocols: ['http', 'https'],
                        requireTld: true,
                        tldMessage: 'Please enter valid URL',
                    ),
                ],
            ]);
    }

    #[Override]
    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults([
            'data_class' => SocialNetworkLinkData::class,
            'empty_data' => fn (): SocialNetworkLinkData => $this->socialNetworkLinkDataFactory->create(),
            'constraints' => [
                new Constraints\Callback($this->validateNameOfCustomLink(...)),
            ],
        ]);
    }

    private function validateNameOfCustomLink(
        SocialNetworkLinkData $socialNetworkLinkData,
        ExecutionContextInterface $executionContext,
    ): void {
        if ($socialNetworkLinkData->type !== SocialNetworkTypeEnum::CUSTOM) {
            return;
        }

        $executionContext->getValidator()
            ->inContext($executionContext)
            ->atPath('name')
            ->validate($socialNetworkLinkData->name, [
                new Constraints\NotBlank(message: 'Please enter link name'),
                new Constraints\Length(
                    max: 100,
                    maxMessage: 'Link name cannot be longer than {{ limit }} characters',
                ),
            ]);
    }
}
