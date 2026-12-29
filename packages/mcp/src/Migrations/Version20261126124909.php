<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Override;
use Shopsys\FrameworkBundle\Migrations\DomainAwareInterface;
use Shopsys\FrameworkBundle\Migrations\MultidomainMigrationTrait;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpSettingFacade;
use Shopsys\MigrationBundle\Component\Doctrine\Migrations\AbstractMigration;

final class Version20261126124909 extends AbstractMigration implements DomainAwareInterface
{
    use MultidomainMigrationTrait;

    #[Override]
    public function up(Schema $schema): void
    {
        foreach ($this->getAllDomainIds() as $domainId) {
            $this->sql(
                'INSERT INTO setting_values (name, domain_id, value, type) VALUES (:settingName, :domainId, :settingValue, :settingType)',
                [
                    'settingName' => StorefrontMcpSettingFacade::STOREFRONT_MCP_ENABLED,
                    'domainId' => $domainId,
                    'settingValue' => 'false',
                    'settingType' => 'boolean',
                ],
            );
        }
    }
}
