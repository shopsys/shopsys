<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Customer\User\Role;

use Doctrine\ORM\QueryBuilder;
use Override;
use Shopsys\FrameworkBundle\Component\Context\FrontendApiContext;
use Shopsys\FrameworkBundle\Component\Grid\Grid;
use Shopsys\FrameworkBundle\Component\Grid\GridFactory;
use Shopsys\FrameworkBundle\Component\Grid\GridFactoryInterface;
use Shopsys\FrameworkBundle\Component\Grid\QueryBuilderDataSourceFactory;
use Shopsys\FrameworkBundle\Component\Security\Role\RoleIdentifierHelper;
use Shopsys\FrameworkBundle\Component\Security\Role\RoleRegistryInterface;
use Shopsys\FrameworkBundle\Model\Localization\Localization;

class CustomerUserRoleGroupGridFactory implements GridFactoryInterface
{
    public function __construct(
        protected readonly CustomerUserRoleGroupRepository $customerUserRoleGroupRepository,
        protected readonly GridFactory $gridFactory,
        protected readonly Localization $localization,
        protected readonly QueryBuilderDataSourceFactory $queryBuilderDataSourceFactory,
        protected readonly RoleRegistryInterface $roleRegistry,
    ) {
    }

    #[Override]
    public function create(?string $roleConstant): Grid
    {
        $queryBuilder = $this->getGridQueryBuilder();

        $dataSource = $this->queryBuilderDataSourceFactory->create($queryBuilder, 'cug.id');

        $grid = $this->gridFactory->create('customerUserRoleGroupsList', $dataSource, $roleConstant);
        $grid->setDefaultOrder('name');

        $grid->addColumn('name', 'cugt.name', t('Role group name'), true);
        $grid->addColumn('roles', 'cug.roles', t('Permissions'));

        $grid->setTheme('@ShopsysAdministration/content/customer/roleGroup/listGrid.html.twig', [
            'roleLabels' => $this->getRoleLabels(),
        ]);

        $grid->addEditActionColumn('admin_superadmin_customer_user_role_group_edit', ['id' => 'cug.id']);
        $grid->addDeleteActionColumn('admin_superadmin_customer_user_role_group_delete', ['id' => 'cug.id'])
            ->setConfirmMessage(t('Do you really want to remove this customer user role group?'));

        return $grid;
    }

    /**
     * @return array<string, string>
     */
    protected function getRoleLabels(): array
    {
        $labels = [];

        foreach ($this->roleRegistry->getRoles(FrontendApiContext::class) as $role) {
            $labels[$role->getConstant()] = $role->getName();

            foreach ($role->getAvailablePermissions() as $permission) {
                $identifier = RoleIdentifierHelper::getIdentifierWithPermission($role->getConstant(), $permission);
                $labels[$identifier] = sprintf('%s (%s)', $role->getName(), $permission->getName());
            }
        }

        return $labels;
    }

    protected function getGridQueryBuilder(): QueryBuilder
    {
        return $this->customerUserRoleGroupRepository->getAllQueryBuilderByLocale(
            $this->localization->getCurrentLocaleForTranslatableEntities(),
        );
    }
}
