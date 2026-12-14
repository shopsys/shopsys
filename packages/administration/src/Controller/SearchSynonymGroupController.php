<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Controller;

use Doctrine\ORM\QueryBuilder;
use Override;
use Shopsys\AdministrationBundle\Component\Action\Action;
use Shopsys\AdministrationBundle\Component\Attributes\CrudController;
use Shopsys\AdministrationBundle\Component\Config\ActionsConfig;
use Shopsys\AdministrationBundle\Component\Config\ActionType;
use Shopsys\AdministrationBundle\Component\Config\CrudConfig;
use Shopsys\AdministrationBundle\Component\Crud\Form\CrudFormConfigurator;
use Shopsys\AdministrationBundle\Component\Crud\Template\CrudTemplateParameters;
use Shopsys\AdministrationBundle\Component\Datagrid\Datagrid;
use Shopsys\AdministrationBundle\Component\Datagrid\DomainControl\DomainControlType;
use Shopsys\AdministrationBundle\Model\SearchSynonym\SearchSynonymGroupCrudHandler;
use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;
use Shopsys\FrameworkBundle\Component\Domain\AdminDomainTabsFacade;
use Shopsys\FrameworkBundle\Component\Elasticsearch\IndexMigrationChecker;
use Shopsys\FrameworkBundle\Component\HttpFoundation\CsvResponse;
use Shopsys\FrameworkBundle\Component\Security\Attribute\CanView;
use Shopsys\FrameworkBundle\Component\Utils\Presentable;
use Shopsys\FrameworkBundle\Form\Admin\SearchSynonym\SearchSynonymGroupFormType;
use Shopsys\FrameworkBundle\Model\AdminNavigation\SideMenuBuilder;
use Shopsys\FrameworkBundle\Model\Product\Elasticsearch\ProductIndex;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymEnabledChecker;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroup;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupFacade;
use SortDirection;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[CrudController(SearchSynonymGroup::class)]
class SearchSynonymGroupController extends AbstractCrudController
{
    public function __construct(
        protected readonly SearchSynonymEnabledChecker $searchSynonymEnabledChecker,
        protected readonly IndexMigrationChecker $indexMigrationChecker,
        protected readonly SearchSynonymGroupFacade $searchSynonymGroupFacade,
        protected readonly AdminDomainTabsFacade $adminDomainTabsFacade,
    ) {
    }

    #[Override]
    public function configure(CrudConfig $config): void
    {
        $config
            ->setMenuSection(SideMenuBuilder::ROOT_CONTENT, null, ['after' => SideMenuBuilder::AUTOCOMPLETE_SETTING])
            ->setListDomainControl(DomainControlType::SWITCHER)
            ->registerHandler(SearchSynonymGroupCrudHandler::class)
            ->setTemplate(ActionType::LIST, '@ShopsysAdministration/content/searchSynonymGroup/list.html.twig')
            ->disable(!$this->searchSynonymEnabledChecker->isEnabledOnAnyDomain());
    }

    #[Override]
    protected function configureActions(ActionsConfig $actions): void
    {
        if (!$this->searchSynonymEnabledChecker->isEnabledForDomain($this->adminDomainTabsFacade->getSelectedDomainId())) {
            $actions->remove(ActionType::LIST, ActionType::CREATE->value);

            return;
        }

        $actions->add(
            ActionType::LIST,
            Action::create('export', t('Export CSV'), 'download')
                ->linkToRoute('admin_crud_search_synonym_group_export', fn (): array => [
                    'domainId' => $this->adminDomainTabsFacade->getSelectedDomainId(),
                ]),
        );
    }

    #[Override]
    protected function configureQuery(QueryBuilder $queryBuilder): void
    {
        $queryBuilder->addOrderBy('o.id', SortDirection::Descending);
    }

    #[Override]
    protected function configureDatagrid(Datagrid $datagrid): void
    {
        $datagrid->add('phrases.phrase', [
            'label' => t('Phrases'),
            'searchable' => true,
        ]);
    }

    #[Override]
    protected function configureForm(CrudFormConfigurator $formConfigurator, ?Presentable $entity = null): void
    {
        $formConfigurator->useFormType(SearchSynonymGroupFormType::class, [
            'searchSynonymGroup' => $entity,
        ]);
    }

    #[Override]
    protected function configureTemplateParameters(CrudTemplateParameters $templateParameters): void
    {
        if (!$templateParameters->isAction(ActionType::LIST)) {
            return;
        }

        $selectedDomainId = $this->adminDomainTabsFacade->getSelectedDomainId();
        $isEnabledOnSelectedDomain = $this->searchSynonymEnabledChecker->isEnabledForDomain($selectedDomainId);
        $templateParameters->set('isEnabledOnSelectedDomain', $isEnabledOnSelectedDomain);

        if (!$isEnabledOnSelectedDomain) {
            return;
        }

        // synonyms are applied by a background migration of the product index, until then the search uses the previous ones
        $productIndexName = ExtendedClassNameResolver::resolve(ProductIndex::class)::getName();
        $templateParameters->set('isMigrationPending', $this->indexMigrationChecker->isMigrationPending($productIndexName, $selectedDomainId));
    }

    /**
     * One row per group with its phrases in columns, the format of the CSV import
     */
    #[Route(path: '/search-synonym-group/export/{domainId}', name: 'admin_crud_search_synonym_group_export', requirements: ['domainId' => '\d+'])]
    #[CanView]
    public function exportAction(int $domainId): Response
    {
        if (!$this->searchSynonymEnabledChecker->isEnabledForDomain($domainId)) {
            throw $this->createNotFoundException('Search synonyms are disabled on domain with ID ' . $domainId . '.');
        }

        return new CsvResponse(
            array_values($this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain($domainId)),
            'search_synonyms_' . $domainId . '.csv',
            withHeaderRow: false,
        );
    }
}
