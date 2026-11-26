<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Form\Admin\Mcp;

use Override;
use Shopsys\FormTypesBundle\ActionBarType;
use Shopsys\FormTypesBundle\MultidomainType;
use Shopsys\FormTypesBundle\YesNoType;
use Shopsys\FrameworkBundle\Form\GroupType;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\FormBuilderInterface;

final class StorefrontMcpSettingFormType extends AbstractType
{
    public const string FIELD_ENABLED = 'enabled';

    #[Override]
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $group = $builder->create('customerMcpGroup', GroupType::class, [
            'label' => 'Customers can connect their AI assistants',
        ]);

        $group->add(self::FIELD_ENABLED, MultidomainType::class, [
            'label' => false,
            'entry_type' => YesNoType::class,
        ]);

        $builder
            ->add($group)
            ->add('actionBar', ActionBarType::class, [
                'save_label' => t('Save changes'),
            ]);
    }
}
