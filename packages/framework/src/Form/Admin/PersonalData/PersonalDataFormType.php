<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Form\Admin\PersonalData;

use Override;
use Shopsys\FormTypesBundle\ActionBarType;
use Shopsys\FrameworkBundle\Component\ContentEditor\Wysiwyg\WysiwygType;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\FormBuilderInterface;

final class PersonalDataFormType extends AbstractType
{
    #[Override]
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('personalDataDisplaySiteContent', WysiwygType::class, [
                'mode' => 'simple',
                'required' => false,
            ])
            ->add('personalDataExportSiteContent', WysiwygType::class, [
                'mode' => 'simple',
                'required' => false,
            ])
            ->add('actionBar', ActionBarType::class, [
                'save_label' => t('Save changes'),
            ]);
    }
}
