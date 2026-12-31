<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Model\SearchSynonym;

use Override;
use Shopsys\FrameworkBundle\Model\AdminNavigation\ConfigureMenuEvent;
use Shopsys\FrameworkBundle\Model\AdminNavigation\SideMenuBuilder;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;

class SearchSynonymGroupMenuSubscriber implements EventSubscriberInterface
{
    /**
     * {@inheritdoc}
     */
    #[Override]
    public static function getSubscribedEvents(): array
    {
        return [
            // after the list of search synonym groups is added by CrudMenuSubscriber
            ConfigureMenuEvent::SIDE_MENU_ROOT => ['onConfigureMenu', -210],
        ];
    }

    public function onConfigureMenu(ConfigureMenuEvent $event): void
    {
        $listMenuItem = $event->getMenu()->getChild(SideMenuBuilder::ROOT_CONTENT)?->getChild('admin_crud_search_synonym_group_list');

        $listMenuItem?->addChild('admin_crud_search_synonym_group_import', [
            'route' => 'admin_crud_search_synonym_group_import',
            'label' => t('Import search synonyms'),
            'display' => false,
        ]);
    }
}
