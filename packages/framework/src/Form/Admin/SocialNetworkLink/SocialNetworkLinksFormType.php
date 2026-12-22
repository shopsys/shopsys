<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Form\Admin\SocialNetworkLink;

use Override;
use Shopsys\FormTypesBundle\ActionBarType;
use Shopsys\FrameworkBundle\Form\GroupType;
use Shopsys\FrameworkBundle\Form\InteractiveCollectionType;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkTypeEnum;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints;
use Symfony\Component\Validator\Context\ExecutionContextInterface;

final class SocialNetworkLinksFormType extends AbstractType
{
    #[Override]
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $socialNetworksGroup = $builder->create('socialNetworksGroup', GroupType::class, [
            'label' => t('Social networks'),
        ]);

        $socialNetworksGroup->add('socialNetworkLinks', InteractiveCollectionType::class, [
            'entry_type' => SocialNetworkLinkFormType::class,
            'sortable' => true,
            'add_label' => t('Add link'),
            'empty_message' => t('No links have been added yet'),
            'label' => false,
            'required' => false,
            'constraints' => [
                new Constraints\Callback($this->validateEachSocialNetworkIsUsedOnce(...)),
            ],
        ]);

        $builder
            ->add($socialNetworksGroup)
            ->add('actionBar', ActionBarType::class, [
                'save_label' => t('Save changes'),
            ]);
    }

    #[Override]
    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults([
            'attr' => ['novalidate' => 'novalidate'],
        ]);
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLinkData[] $socialNetworkLinksData
     */
    public function validateEachSocialNetworkIsUsedOnce(
        array $socialNetworkLinksData,
        ExecutionContextInterface $executionContext,
    ): void {
        $usedTypes = [];

        foreach ($socialNetworkLinksData as $index => $socialNetworkLinkData) {
            $canBeUsedRepeatedly = in_array($socialNetworkLinkData->type, [null, SocialNetworkTypeEnum::CUSTOM], true);

            if ($canBeUsedRepeatedly) {
                continue;
            }

            if (in_array($socialNetworkLinkData->type, $usedTypes, true)) {
                $executionContext->buildViolation(t('Each social network can be added only once'))
                    ->atPath(sprintf('[%s].type', $index))
                    ->addViolation();
            }

            $usedTypes[] = $socialNetworkLinkData->type;
        }
    }
}
