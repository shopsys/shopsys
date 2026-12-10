<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Controller;

use Doctrine\ORM\QueryBuilder;
use Override;
use Psr\Clock\ClockInterface;
use Shopsys\AdministrationBundle\Component\Action\AbstractAction;
use Shopsys\AdministrationBundle\Component\Action\RowAction;
use Shopsys\AdministrationBundle\Component\Attributes\CrudController;
use Shopsys\AdministrationBundle\Component\Config\ActionsConfig;
use Shopsys\AdministrationBundle\Component\Config\ActionType;
use Shopsys\AdministrationBundle\Component\Config\CrudConfig;
use Shopsys\AdministrationBundle\Component\Crud\Form\CrudFormConfigurator;
use Shopsys\AdministrationBundle\Component\Datagrid\Datagrid;
use Shopsys\AdministrationBundle\Component\Datagrid\DomainControl\DomainControlType;
use Shopsys\AdministrationBundle\Model\Slider\SliderItemCrudHandler;
use Shopsys\FrameworkBundle\Component\Security\Attribute\ForRole;
use Shopsys\FrameworkBundle\Component\Security\Role\AdminRoleConstant;
use Shopsys\FrameworkBundle\Component\Utils\Presentable;
use Shopsys\FrameworkBundle\Form\Admin\Slider\SliderItemFormType;
use Shopsys\FrameworkBundle\Model\AdminNavigation\SideMenuBuilder;
use Shopsys\FrameworkBundle\Model\Slider\SliderItem;

#[CrudController(SliderItem::class)]
#[ForRole(AdminRoleConstant::ROLE_SLIDER_ITEM)]
class SliderController extends AbstractCrudController
{
    public function __construct(
        protected readonly ClockInterface $clock,
    ) {
    }

    #[Override]
    public function configure(CrudConfig $config): void
    {
        $config
            ->setEntityNameSingular(t('Banner'))
            ->setEntityNamePlural(t('Banners'))
            ->setMenuSection(SideMenuBuilder::ROOT_CONTENT, SideMenuBuilder::SECTION_HOMEPAGE, 'first')
            ->setListDomainControl(DomainControlType::SWITCHER)
            ->registerHandler(SliderItemCrudHandler::class);
    }

    #[Override]
    protected function configureActions(ActionsConfig $actions): void
    {
        $actions->update(
            ActionType::LIST,
            ActionType::CREATE->value,
            static fn (AbstractAction $action): AbstractAction => $action->setLabel(t('Create new banner')),
        );
    }

    #[Override]
    protected function configureQuery(QueryBuilder $queryBuilder): void
    {
        $queryBuilder
            ->addSelect('CASE WHEN (o.hidden = FALSE AND (o.datetimeVisibleFrom IS NULL OR o.datetimeVisibleFrom <= :now) AND (o.datetimeVisibleTo IS NULL OR o.datetimeVisibleTo >= :now)) THEN TRUE ELSE FALSE END AS active')
            ->setParameter('now', $this->clock->now()->format('Y-m-d 00:00:00'));
    }

    #[Override]
    protected function configureDatagrid(Datagrid $datagrid): void
    {
        $datagrid
            ->add('name', [
                'label' => t('Name'),
                'template' => '@ShopsysAdministration/content/slider/grid/name.html.twig',
            ])
            ->add('link', [
                'label' => t('Link'),
            ])
            ->add('active', [
                'label' => t('Active'),
                'virtual' => true,
                'property' => 'active',
            ]);

        $datagrid->enableDragAndDrop('position');

        $datagrid->actions()->update(
            'delete',
            fn (RowAction $rowAction) => $rowAction->setConfirmMessage(t('Do you really want to remove this page?')),
        );
    }

    #[Override]
    protected function configureForm(CrudFormConfigurator $formConfigurator, ?Presentable $entity = null): void
    {
        $formConfigurator->useFormType(SliderItemFormType::class, [
            'scenario' => $entity === null ? SliderItemFormType::SCENARIO_CREATE : SliderItemFormType::SCENARIO_EDIT,
            'slider_item' => $entity,
        ]);
    }
}
