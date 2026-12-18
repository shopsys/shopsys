<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Administrator\McpToken\Grid;

use Doctrine\ORM\QueryBuilder;
use Psr\Clock\ClockInterface;
use Shopsys\FrameworkBundle\Component\Grid\ActionColumn;
use Shopsys\FrameworkBundle\Component\Grid\DataSourceInterface;
use Shopsys\FrameworkBundle\Component\Grid\Grid;
use Shopsys\FrameworkBundle\Component\Grid\GridFactory;
use Shopsys\FrameworkBundle\Component\Grid\QueryBuilderDataSourceFactory;
use Shopsys\FrameworkBundle\Component\Security\Role\SystemRole;
use Shopsys\FrameworkBundle\Model\Administrator\Administrator;
use Shopsys\McpBundle\Component\Routing\McpRouteName;
use Shopsys\McpBundle\Model\Administrator\McpToken\AdministratorMcpTokenRepository;

class McpTokenGridFactory
{
    public function __construct(
        protected readonly AdministratorMcpTokenRepository $administratorMcpTokenRepository,
        protected readonly GridFactory $gridFactory,
        protected readonly QueryBuilderDataSourceFactory $queryBuilderDataSourceFactory,
        protected readonly ClockInterface $clock,
    ) {
    }

    public function createActiveTokenGrid(Administrator $administrator): Grid
    {
        $queryBuilder = $this->administratorMcpTokenRepository->createActiveTokensByAdministratorQueryBuilder(
            $administrator,
            $this->clock->now(),
        );
        $grid = $this->createGrid('mcpActiveTokenList', $queryBuilder);

        $grid->addActionColumn(
            ActionColumn::TYPE_DELETE,
            t('Revoke access'),
            McpRouteName::ADMIN_MCP_TOKEN_REVOKE,
            ['id' => 'amt.id'],
        )->setConfirmMessage(t('Do you really want to revoke this MCP token?'));

        return $grid;
    }

    public function createInactiveTokenGrid(Administrator $administrator): Grid
    {
        $queryBuilder = $this->administratorMcpTokenRepository->createInactiveTokensByAdministratorQueryBuilder(
            $administrator,
            $this->clock->now(),
        );
        $grid = $this->createGrid('mcpInactiveTokenList', $queryBuilder);

        $grid->addColumn('status', 'amt.id', t('Status'));
        $grid->reorderColumns(['status']);
        $grid->enablePaging();
        $grid->enableScrollToGridOnNavigation();

        return $grid;
    }

    protected function createGrid(string $gridId, QueryBuilder $queryBuilder): Grid
    {
        $dataSource = $this->queryBuilderDataSourceFactory->create($queryBuilder, 'amt.id');

        $grid = $this->gridFactory->create($gridId, $dataSource, SystemRole::ADMIN);
        $grid->setDefaultOrder('createdAt', DataSourceInterface::ORDER_DESC);

        $grid->addColumn('type', 'amt.type', t('Type'), true);
        $grid->addColumn('label', 'amt.label', t('Label'), true);
        $grid->addColumn('createdAt', 'amt.createdAt', t('Created at'), true);
        $grid->addColumn('lastUsedAt', 'amt.lastUsedAt', t('Last used at'), true);
        $grid->addColumn('expiresAt', 'amt.expiresAt', t('Expires at'), true);

        $grid->setTheme('@ShopsysMcp/content/superadmin/listGrid.html.twig');

        return $grid;
    }
}
