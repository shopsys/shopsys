<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Override;
use Shopsys\MigrationBundle\Component\Doctrine\Migrations\AbstractMigration;

final class Version20261228131500 extends AbstractMigration
{
    #[Override]
    public function up(Schema $schema): void
    {
        $this->sql('CREATE INDEX products_ean_idx ON products (ean)');
        $this->sql('CREATE INDEX billing_addresses_company_number_idx ON billing_addresses (company_number)');
        $this->sql('CREATE INDEX billing_addresses_company_tax_number_idx ON billing_addresses (company_tax_number)');
    }
}
