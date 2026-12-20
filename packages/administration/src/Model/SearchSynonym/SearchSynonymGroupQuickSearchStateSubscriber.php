<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Model\SearchSynonym;

use Override;
use Shopsys\AdministrationBundle\Component\Datagrid\Path\PathValueTypeEnum;
use Shopsys\AdministrationBundle\Component\Datagrid\Search\QuickSearch;
use Shopsys\AdministrationBundle\Component\Datagrid\Search\QuickSearchFormFactory;
use Shopsys\AdministrationBundle\Component\Datagrid\Search\SearchedPath;
use Shopsys\AdministrationBundle\Component\Datagrid\State\DatagridStateEvent;
use Shopsys\FrameworkBundle\Component\Domain\AdminDomainTabsFacade;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymEnabledChecker;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;

/**
 * The phrases of a group are in a collection, which no field of the datagrid can be searched through,
 * so the quick search of the groups is added to the state of their datagrid here.
 */
class SearchSynonymGroupQuickSearchStateSubscriber implements EventSubscriberInterface
{
    protected const string GRID_ID = 'SearchSynonymGroup';
    protected const string FORM_NAME_SUFFIX = '_search';

    public function __construct(
        protected readonly QuickSearchFormFactory $quickSearchFormFactory,
        protected readonly SearchSynonymEnabledChecker $searchSynonymEnabledChecker,
        protected readonly AdminDomainTabsFacade $adminDomainTabsFacade,
    ) {
    }

    /**
     * @return array<string, string>
     */
    #[Override]
    public static function getSubscribedEvents(): array
    {
        return [
            DatagridStateEvent::class => 'onDatagridState',
        ];
    }

    public function onDatagridState(DatagridStateEvent $event): void
    {
        if ($event->config->gridId !== static::GRID_ID) {
            return;
        }

        if (!$this->searchSynonymEnabledChecker->isEnabledForDomain($this->adminDomainTabsFacade->getSelectedDomainId())) {
            return;
        }

        $formName = $event->config->createFormName(static::FORM_NAME_SUFFIX);
        $query = $event->getQuery($formName);

        $event->addPart(new QuickSearch(
            $formName,
            $query === null ? null : $this->quickSearchFormFactory->getTerm($formName, $query),
            [new SearchedPath('phrases.phrase', t('Phrases'), PathValueTypeEnum::STRING)],
        ));
    }
}
