<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Model\PriceList;

use Override;
use Shopsys\FrameworkBundle\Model\AdminNavigation\ConfigureMenuEvent;
use Shopsys\FrameworkBundle\Model\AdminNavigation\SideMenuBuilder;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;

class PriceListMenuSubscriber implements EventSubscriberInterface
{
    /**
     * {@inheritdoc}
     */
    #[Override]
    public static function getSubscribedEvents(): array
    {
        return [
            // after the list of price lists is added by CrudMenuSubscriber
            ConfigureMenuEvent::SIDE_MENU_ROOT => ['onConfigureMenu', -210],
        ];
    }

    public function onConfigureMenu(ConfigureMenuEvent $event): void
    {
        $listMenuItem = $event->getMenu()->getChild(SideMenuBuilder::ROOT_PRICING)?->getChild('admin_crud_price_list_list');

        $listMenuItem?->addChild('admin_crud_price_list_import', [
            'route' => 'admin_crud_price_list_import',
            'label' => t('Import price list'),
            'display' => false,
        ]);
    }
}
