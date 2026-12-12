<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Component\Media;

use Override;
use Shopsys\FrameworkBundle\Component\Media\MediaAccessChecker;
use Shopsys\FrameworkBundle\Model\AdminNavigation\ConfigureMenuEvent;
use Shopsys\FrameworkBundle\Model\AdminNavigation\SideMenuBuilder;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;

class MediaMenuSubscriber implements EventSubscriberInterface
{
    public function __construct(
        protected readonly MediaAccessChecker $mediaAccessChecker,
    ) {
    }

    #[Override]
    public static function getSubscribedEvents(): array
    {
        return [
            ConfigureMenuEvent::SIDE_MENU_ROOT => 'onConfigureMenu',
        ];
    }

    public function onConfigureMenu(ConfigureMenuEvent $event): void
    {
        if (!$this->mediaAccessChecker->hasAccess()) {
            return;
        }

        $event->getMenu()->getChild(SideMenuBuilder::ROOT_FILE)?->addChild('media', [
            'route' => 'admin_media_list',
            'label' => t('Content media'),
        ]);
    }
}
