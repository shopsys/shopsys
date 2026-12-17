<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Migrations;

use Doctrine\Bundle\DoctrineBundle\Attribute\AsDoctrineListener;
use Doctrine\Migrations\Event\MigrationsVersionEventArgs;
use Doctrine\Migrations\Events;
use Shopsys\FrameworkBundle\Component\Router\DomainRouterFactory;

#[AsDoctrineListener(event: Events::onMigrationsVersionExecuting)]
class FaqMigrationListener
{
    public function __construct(protected readonly DomainRouterFactory $domainRouterFactory)
    {
    }

    public function onMigrationsVersionExecuting(MigrationsVersionEventArgs $event): void
    {
        $migration = $event->getPlan()->getMigration();

        if ($migration instanceof Version20261211120000) {
            $migration->setDomainRouterFactory($this->domainRouterFactory);
        }
    }
}
