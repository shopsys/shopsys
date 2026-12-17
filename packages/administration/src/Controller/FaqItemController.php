<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Controller;

use Doctrine\ORM\QueryBuilder;
use Override;
use Shopsys\AdministrationBundle\Component\Attributes\CrudController;
use Shopsys\AdministrationBundle\Component\Config\ActionType;
use Shopsys\AdministrationBundle\Component\Config\CrudConfig;
use Shopsys\AdministrationBundle\Component\Config\CrudListDomainControl;
use Shopsys\AdministrationBundle\Component\Crud\Form\CrudFormConfigurator;
use Shopsys\AdministrationBundle\Component\Crud\Template\CrudTemplateParameters;
use Shopsys\AdministrationBundle\Component\Datagrid\Datagrid;
use Shopsys\AdministrationBundle\Model\Faq\FaqItemCrudHandler;
use Shopsys\FrameworkBundle\Component\Utils\Presentable;
use Shopsys\FrameworkBundle\Form\Admin\Faq\FaqItemFormType;
use Shopsys\FrameworkBundle\Model\AdminNavigation\SideMenuBuilder;
use Shopsys\FrameworkBundle\Model\Faq\FaqItem;

#[CrudController(FaqItem::class)]
class FaqItemController extends AbstractCrudController
{
    #[Override]
    public function configure(CrudConfig $config): void
    {
        $config
            ->setEntityNameSingular(t('FAQ question'))
            ->setEntityNamePlural(t('Questions and answers'))
            ->setMenuSection(SideMenuBuilder::ROOT_CMS)
            ->setListDomainControl(CrudListDomainControl::SWITCHER)
            ->setTemplate(ActionType::LIST, '@ShopsysAdministration/content/faq/list.html.twig')
            ->registerHandler(FaqItemCrudHandler::class);
    }

    #[Override]
    protected function configureTemplateParameters(CrudTemplateParameters $templateParameters): void
    {
        if ($templateParameters->isAction(ActionType::LIST)) {
            $templateParameters->set('domainId', $this->adminDomainTabsFacade->getSelectedDomainId());
        }
    }

    #[Override]
    protected function configureQuery(QueryBuilder $queryBuilder): void
    {
        $queryBuilder->addSelect('CASE WHEN o.hidden = false THEN true ELSE false END AS visibility');
    }

    #[Override]
    protected function configureDatagrid(Datagrid $datagrid): void
    {
        $datagrid
            ->add('question', ['label' => t('Question')])
            ->add('visible', [
                'label' => t('Visibility'),
                'virtual' => true,
                'property' => 'visibility',
            ])
            ->enableDragAndDrop('position');
    }

    #[Override]
    protected function configureForm(CrudFormConfigurator $formConfigurator, ?Presentable $entity = null): void
    {
        $formConfigurator->useFormType(FaqItemFormType::class, [
            'faq_item' => $entity,
        ]);
    }
}
