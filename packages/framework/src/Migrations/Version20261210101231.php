<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Override;
use Shopsys\MigrationBundle\Component\Doctrine\Migrations\AbstractMigration;

final class Version20261210101231 extends AbstractMigration
{
    #[Override]
    public function up(Schema $schema): void
    {
        $this->sql(
            'INSERT INTO personal_data_access_request (email, created_at, hash, domain_id, type)
            SELECT
                display_request.email,
                MAX(display_request.created_at),
                REPLACE(gen_random_uuid()::text, \'-\', \'\'),
                display_request.domain_id,
                \'export\'
            FROM personal_data_access_request display_request
            WHERE display_request.type = \'display\'
                AND display_request.created_at >= (NOW() AT TIME ZONE \'UTC\') - INTERVAL \'1 day\'
                AND NOT EXISTS (
                    SELECT 1
                    FROM personal_data_access_request export_request
                    WHERE export_request.type = \'export\'
                        AND export_request.email = display_request.email
                        AND export_request.domain_id = display_request.domain_id
                        AND export_request.created_at >= display_request.created_at
                )
            GROUP BY display_request.email, display_request.domain_id',
        );
    }
}
