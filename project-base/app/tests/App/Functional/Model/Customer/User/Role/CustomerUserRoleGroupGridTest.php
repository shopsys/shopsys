<?php

declare(strict_types=1);

namespace Tests\App\Functional\Model\Customer\User\Role;

use Shopsys\FrameworkBundle\Model\Customer\User\Role\CustomerUserRole;
use Shopsys\FrameworkBundle\Model\Customer\User\Role\CustomerUserRoleGroupGridFactory;
use Tests\App\Test\FunctionalTestCase;

final class CustomerUserRoleGroupGridTest extends FunctionalTestCase
{
    /**
     * @inject
     */
    private CustomerUserRoleGroupGridFactory $gridFactory;

    public function testAllRolesIsTheOnlyLabelForLegacyGroupWithIndividualRoles(): void
    {
        $this->createRequest();
        $gridView = $this->gridFactory->create('ROLE_SUPERADMIN')->createViewWithoutRows();
        $html = $gridView->renderBlock('grid_value_cell_id_roles', [
            'value' => [CustomerUserRole::ROLE_API_CUSTOMER_SEES_PRICES, CustomerUserRole::ROLE_API_ALL],
        ], false);

        self::assertNotNull($html);
        self::assertSame(t('All roles'), trim(strip_tags($html)));
    }
}
