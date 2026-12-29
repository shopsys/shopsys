<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Form\Admin\Superadmin;

use DateTimeInterface;
use Override;
use Shopsys\FormTypesBundle\ActionBarType;
use Shopsys\FrameworkBundle\Form\DatePickerType;
use Shopsys\FrameworkBundle\Model\Administrator\CurrentAdministrator;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints;
use Symfony\Component\Validator\Context\ExecutionContextInterface;

final class AdministratorTwoFactorAuthenticationRequirementFormType extends AbstractType
{
    public function __construct(
        private readonly CurrentAdministrator $currentAdministrator,
    ) {
    }

    #[Override]
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('requiredFrom', DatePickerType::class, [
                'required' => false,
                'label' => 'Two-factor authentication required from',
                'help' => t('Administrators without two-factor authentication are warned until this day. From this day on, they cannot do anything until they set it up. Leave empty to keep it optional.'),
                'constraints' => [
                    new Constraints\Callback($this->validateOwnTwoFactorAuthentication(...)),
                ],
            ])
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

    private function validateOwnTwoFactorAuthentication(
        ?DateTimeInterface $requiredFrom,
        ExecutionContextInterface $context,
    ): void {
        if ($requiredFrom !== null && !$this->currentAdministrator->getCurrentlyLoggedAdministrator()->isEnabledTwoFactorAuth()) {
            $context->addViolation(t('Enable two-factor authentication of your own account first, so that you do not lock yourself out.'));
        }
    }
}
