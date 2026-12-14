# Front-end Product Searching

We use the same method for searching and for autocomplete, so results are always the same.

Understanding Elasticsearch searching is difficult.
But if we simplify, we can say that the search term is searched in attributes and is prioritized in following order:

- ean - exact match
- name - match any of words
- name - match any of words ignoring diacritics
- catnum - exact match
- name - match any of words in root form
- partno - exact match
- name - match in first couple of letters of any word
- name - match in first couple of letters of any word ignoring diacritics
- ean - exact match in first characters
- catnum - exact match in first characters
- partno - exact match in first characters
- short description - match anywhere
- description - match anywhere

If you want to improve searching, you can learn more in [Elasticsearch analysis](https://www.elastic.co/guide/en/elasticsearch/reference/current/analysis.html).

## Change searching behavior

Searching is performed directly in Elasticsearch with a query that is represented by the `Shopsys\FrameworkBundle\Model\Product\Search\FilterQuery` object.
The searched products are read from the search result (see `FilterQueryFactory::createListableProductsBySearchTextWithPriceAndStockFilter()` and `ProductElasticsearchBatchProvider`).

The searched fields and their priority are defined directly in the `FilterQuery::search()` method,
so to change the search behavior is enough to extend the `FilterQuery` class and use your implementation in `services.yaml` file

```yaml
Shopsys\FrameworkBundle\Model\Product\Search\FilterQuery:
    alias: App\Model\Product\Search\FilterQuery
```

## Search synonyms

Administrators manage groups of equivalent phrases per domain in _Content > Search synonym groups_.
Searching for any phrase of a group finds the products of all phrases of the group, so the groups are useful for synonyms, abbreviations and common misspellings (e.g. `philips, phillips`).
The groups can be exported to CSV and imported back, either as a smart update (missing phrases are added to the existing groups, the other rows create new groups) or by replacing all groups of the domain.

The synonyms are applied at search time by the `search_synonyms` filter of type [`synonym_graph`](https://www.elastic.co/guide/en/elasticsearch/reference/7.17/analysis-synonym-graph-tokenfilter.html) in the product index definitions (`app/src/Resources/definition/product/*.json`).
The filter is used only by the search analyzers (`*_synonyms`) of the searched fields, so the indexed data stay the same.
The [`IndexDefinitionModifier`]({{github.link}}/packages/framework/src/Component/Elasticsearch/IndexDefinitionModifier.php) fills the filter with the synonyms of the domain whenever the definition is loaded, and since the synonyms are part of the index settings, they change the hash of the index definition.

Each change of the groups dispatches the `SearchSynonymsChangedMessage`, and its handler migrates the product index of the domain to a new version with the current synonyms.
The message is routed to the `product_recalculation_priority_high` transport, so no product export runs during the migration when there is a single consumer of the product recalculations.
Until the migration is finished, the administration shows that the changes are being applied, see [`IndexMigrationChecker`]({{github.link}}/packages/framework/src/Component/Elasticsearch/IndexMigrationChecker.php).

!!! note

    With more consumers of the product recalculation transports, a product export processed during the migration can be lost, because the reindex copies the data of the previous index from the moment it started.
    The alias of the index is moved atomically, so concurrent migrations do not break the index, a failed migration is retried by the messenger.

### Use synonyms in your own fields

To apply the synonyms to another searched field, set its `search_analyzer` to one of the `*_synonyms` analyzers, or create your own analyzer with the `search_synonyms` filter.
The filter has to be in the definition of each domain where the synonyms should be applied, the `IndexDefinitionModifier` fills only an existing filter.

!!! note

    Put the `search_synonyms` filter after the `lowercase` filter and before the stemmer, so the phrases match the searched words and not their stems.

### Domains with Luigi's Box

Luigi's Box has its own synonyms management, so the section is not available on the domains where Luigi's Box is enabled.
The domains are excluded by the `SearchSynonymEnabledChecker` service, which collects the disabled domains from all services implementing `SearchSynonymDisabledDomainIdsProviderInterface` (they are tagged automatically).
The Luigi's Box bundle provides `LuigisBoxSearchSynonymDisabledDomainIdsProvider` that returns its domains.
