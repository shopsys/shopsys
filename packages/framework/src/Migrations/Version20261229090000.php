<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Override;
use Shopsys\MigrationBundle\Component\Doctrine\Migrations\AbstractMigration;

final class Version20261229090000 extends AbstractMigration
{
    #[Override]
    public function up(Schema $schema): void
    {
        $this->sql('ALTER TABLE administrators ADD email_authentication_code_valid_through TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL');
        $this->sql('ALTER TABLE administrators ADD last_used_two_factor_authentication_codes JSON DEFAULT NULL');
        $this->sql('ALTER TABLE administrators ADD failed_two_factor_authentication_attempts INT NOT NULL DEFAULT 0');
        $this->sql('ALTER TABLE administrators ALTER failed_two_factor_authentication_attempts DROP DEFAULT');
        $this->sql('ALTER TABLE administrators ADD failed_two_factor_authentication_attempts_since TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL');
    }
}
