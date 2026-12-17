<?php

declare(strict_types=1);

namespace Shopsys\FrontendApiBundle\Model\Resolver\Products\Search;

use DateTimeImmutable;
use GraphQL\Executor\Promise\Promise;
use Overblog\GraphQLBundle\Definition\Argument;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Veverka\SearchEvent;
use Shopsys\FrameworkBundle\Component\Veverka\SearchEventCollector;
use Shopsys\FrameworkBundle\Component\Veverka\VeverkaConfig;
use Shopsys\FrontendApiBundle\Model\Product\Connection\ProductConnection;
use Shopsys\FrontendApiBundle\Model\Resolver\AbstractQuery;

class ProductSearchQuery extends AbstractQuery
{
    protected const int MAX_SEARCH_EVENT_QUERY_LENGTH = 1000;
    protected const int MAX_SEARCH_EVENT_SESSION_ID_LENGTH = 64;

    public function __construct(
        protected readonly ProductSearchResultsProviderResolver $productSearchResultsProviderResolver,
        protected readonly Domain $domain,
        protected readonly SearchEventCollector $searchEventCollector,
        protected readonly VeverkaConfig $veverkaConfig,
    ) {
    }

    public function productsSearchQuery(Argument $argument): ProductConnection|Promise
    {
        $this->pageSizeValidator->checkMaxPageSize($argument);
        $this->setDefaultFirstOffsetIfNecessary($argument);

        $productSearchResultsProvider = $this->productSearchResultsProviderResolver->getSearchResultsProviderByDomainIdAndEntityName($this->domain->getId(), 'product');

        $productConnection = $productSearchResultsProvider->getProductsSearchResults($argument);

        if (!$this->shouldCollectSearchEvent($argument)) {
            return $productConnection;
        }

        // Luigi's Box resolves the connection later and sets its total count in an earlier then() of the same promise
        if ($productConnection instanceof Promise) {
            return $productConnection->then(function (ProductConnection $resolvedProductConnection) use ($argument): ProductConnection {
                $this->collectSearchEvent($argument, $resolvedProductConnection);

                return $resolvedProductConnection;
            });
        }

        $this->collectSearchEvent($argument, $productConnection);

        return $productConnection;
    }

    /**
     * Only a new search is collected (the first page of the results without a filter) and only when Veverka is enabled
     */
    protected function shouldCollectSearchEvent(Argument $argument): bool
    {
        return $this->veverkaConfig->isWritingEnabled()
            && trim($argument['searchInput']['search'] ?? '') !== ''
            && ($argument['after'] ?? '') === ''
            && $argument['filter'] === null;
    }

    protected function collectSearchEvent(Argument $argument, ProductConnection $productConnection): void
    {
        $sessionId = $argument['searchInput']['sessionId'];

        $this->searchEventCollector->add(new SearchEvent(
            $argument['searchInput']['isAutocomplete'] === true ? SearchEvent::TYPE_AUTOCOMPLETE : SearchEvent::TYPE_SEARCH,
            mb_substr(trim($argument['searchInput']['search']), 0, static::MAX_SEARCH_EVENT_QUERY_LENGTH),
            $productConnection->getTotalCount(),
            new DateTimeImmutable(),
            $this->domain->getId(),
            $this->domain->getUrl(),
            $sessionId !== null && mb_strlen($sessionId) <= static::MAX_SEARCH_EVENT_SESSION_ID_LENGTH ? $sessionId : null,
        ));
    }
}
