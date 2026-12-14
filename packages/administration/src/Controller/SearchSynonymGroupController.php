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
use Shopsys\AdministrationBundle\Component\Config\CrudListDomainControl;
use Shopsys\AdministrationBundle\Component\Crud\Form\CrudFormConfigurator;
use Shopsys\AdministrationBundle\Component\Crud\Template\CrudTemplateParameters;
use Shopsys\AdministrationBundle\Component\Datagrid\Datagrid;
use Shopsys\AdministrationBundle\Model\SearchSynonym\SearchSynonymGroupCrudHandler;
use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;
use Shopsys\FrameworkBundle\Component\Elasticsearch\IndexMigrationChecker;
use Shopsys\FrameworkBundle\Component\HttpFoundation\CsvResponse;
use Shopsys\FrameworkBundle\Component\Security\Attribute\CanCreate;
use Shopsys\FrameworkBundle\Component\Security\Attribute\CanDelete;
use Shopsys\FrameworkBundle\Component\Security\Attribute\CanEdit;
use Shopsys\FrameworkBundle\Component\Security\Attribute\CanView;
use Shopsys\FrameworkBundle\Component\String\DatabaseSearchingHelper;
use Shopsys\FrameworkBundle\Component\Utils\Presentable;
use Shopsys\FrameworkBundle\Form\Admin\QuickSearch\QuickSearchFormData;
use Shopsys\FrameworkBundle\Form\Admin\QuickSearch\QuickSearchFormType;
use Shopsys\FrameworkBundle\Form\Admin\SearchSynonym\ImportSearchSynonymGroupsFormType;
use Shopsys\FrameworkBundle\Form\Admin\SearchSynonym\SearchSynonymGroupFormType;
use Shopsys\FrameworkBundle\Model\AdminNavigation\SideMenuBuilder;
use Shopsys\FrameworkBundle\Model\Product\Elasticsearch\ProductIndex;
use Shopsys\FrameworkBundle\Model\SearchSynonym\Import\SearchSynonymGroupCsvImporter;
use Shopsys\FrameworkBundle\Model\SearchSynonym\Import\SearchSynonymGroupImportModeEnum;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymEnabledChecker;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroup;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupFacade;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymPhrase;
use SortDirection;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[CrudController(SearchSynonymGroup::class)]
class SearchSynonymGroupController extends AbstractCrudController
{
    protected const string IMPORT_RESULT_SESSION_KEY = 'searchSynonymGroupImportResult';

    protected ?FormInterface $quickSearchForm = null;

    public function __construct(
        protected readonly SearchSynonymEnabledChecker $searchSynonymEnabledChecker,
        protected readonly IndexMigrationChecker $indexMigrationChecker,
        protected readonly SearchSynonymGroupFacade $searchSynonymGroupFacade,
        protected readonly DatabaseSearchingHelper $databaseSearchingHelper,
        protected readonly RequestStack $requestStack,
        protected readonly SearchSynonymGroupCsvImporter $searchSynonymGroupCsvImporter,
    ) {
    }

    #[Override]
    public function configure(CrudConfig $config): void
    {
        $config
            ->setMenuSection(SideMenuBuilder::ROOT_CMS, null, ['after' => SideMenuBuilder::AUTOCOMPLETE_SETTING])
            ->setListDomainControl(CrudListDomainControl::SWITCHER)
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
            Action::create('import', t('Import CSV'), 'upload')
                ->linkToRoute('admin_crud_search_synonym_group_import'),
        );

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

        $searchText = $this->getQuickSearchForm()->getData()->text;

        if ($searchText === null || $searchText === '') {
            return;
        }

        $queryBuilder
            ->andWhere(sprintf(
                'EXISTS (SELECT 1 FROM %s ssp WHERE ssp.searchSynonymGroup = o AND NORMALIZED(ssp.phrase) LIKE NORMALIZED(:quickSearchText))',
                SearchSynonymPhrase::class,
            ))
            ->setParameter('quickSearchText', $this->databaseSearchingHelper->getFullTextLikeSearchString($searchText));
    }

    #[Override]
    protected function configureDatagrid(Datagrid $datagrid): void
    {
        $datagrid->add('phrases', [
            'label' => t('Phrases'),
            'virtual' => true,
            'sortable' => false,
            'transform' => function (mixed $value, array $row, array $results) use (&$phrasesIndexedByGroupId): string {
                $phrasesIndexedByGroupId ??= $this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIds(array_column($results, 'id'));

                return implode(', ', $phrasesIndexedByGroupId[$row['id']] ?? []);
            },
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

        $templateParameters->set('quickSearchForm', $this->getQuickSearchForm()->createView());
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

    #[Route(path: '/search-synonym-group/import', name: 'admin_crud_search_synonym_group_import')]
    #[CanCreate]
    #[CanEdit]
    #[CanDelete]
    public function importAction(Request $request): Response
    {
        $importResultParameters = $request->getSession()->remove(static::IMPORT_RESULT_SESSION_KEY) ?? [
            'importResult' => null,
            'successMessage' => null,
            'domainId' => $this->adminDomainTabsFacade->getSelectedDomainId(),
        ];
        $form = $this->createForm(ImportSearchSynonymGroupsFormType::class, [
            'domainId' => $importResultParameters['domainId'],
            'mode' => SearchSynonymGroupImportModeEnum::SMART_UPDATE,
        ]);
        $form->handleRequest($request);
        $data = $form->getData();

        if ($form->isSubmitted() && $form->isValid()) {
            $importResult = $this->searchSynonymGroupCsvImporter->import($data['domainId'], $data['csvFile'], $data['mode']);

            if ($data['mode'] === SearchSynonymGroupImportModeEnum::REPLACE_ALL) {
                $successMessage = t('All synonym groups of the domain were replaced. Created synonym groups: {{ createdCount }}.', [
                    '{{ createdCount }}' => $importResult->getCreatedCount(),
                ]);
            } else {
                $successMessage = t('Import finished. Created synonym groups: {{ createdCount }}, extended synonym groups: {{ extendedCount }}.', [
                    '{{ createdCount }}' => $importResult->getCreatedCount(),
                    '{{ extendedCount }}' => $importResult->getExtendedCount(),
                ]);
            }

            if (!$importResult->hasErrors() && !$importResult->hasWarnings()) {
                $this->addSuccessFlash($successMessage);

                return $this->redirectToRoute('admin_crud_search_synonym_group_list');
            }

            if (!$importResult->hasErrors()) {
                // the valid lines are saved, the result is displayed after a redirect, so reloading the page cannot import the file again
                $request->getSession()->set(static::IMPORT_RESULT_SESSION_KEY, [
                    'importResult' => $importResult,
                    'successMessage' => $successMessage,
                    'domainId' => $data['domainId'],
                ]);

                return $this->redirectToRoute('admin_crud_search_synonym_group_import');
            }

            $importResultParameters['importResult'] = $importResult;
        }

        if ($form->isSubmitted() && !$form->isValid()) {
            $this->addErrorFlash(t('Please check the correctness of all data filled.'));
        }

        return $this->render('@ShopsysAdministration/content/searchSynonymGroup/import.html.twig', [
            'form' => $form->createView(),
            'importResult' => $importResultParameters['importResult'],
            'successMessage' => $importResultParameters['successMessage'],
            'isReplaceAll' => $data['mode'] === SearchSynonymGroupImportModeEnum::REPLACE_ALL,
        ]);
    }

    protected function getQuickSearchForm(): FormInterface
    {
        if ($this->quickSearchForm === null) {
            $this->quickSearchForm = $this->formFactory->create(QuickSearchFormType::class, new QuickSearchFormData());
            $this->quickSearchForm->handleRequest($this->requestStack->getCurrentRequest());
        }

        return $this->quickSearchForm;
    }
}
