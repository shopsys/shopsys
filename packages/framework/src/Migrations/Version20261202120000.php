<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Override;
use Shopsys\MigrationBundle\Component\Doctrine\Migrations\AbstractMigration;

final class Version20261202120000 extends AbstractMigration
{
    #[Override]
    public function up(Schema $schema): void
    {
        $this->sql('ALTER TABLE order_items ADD total_price_before_discount_with_vat NUMERIC(20, 6) DEFAULT NULL, ADD total_price_before_discount_without_vat NUMERIC(20, 6) DEFAULT NULL');
        $this->sql('ALTER TABLE order_items ADD checkout_total_price_with_vat NUMERIC(20, 6) DEFAULT NULL, ADD checkout_total_price_without_vat NUMERIC(20, 6) DEFAULT NULL');
    }
}
