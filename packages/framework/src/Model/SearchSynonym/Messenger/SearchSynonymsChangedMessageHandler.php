<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SearchSynonym\Messenger;

use Psr\Log\LoggerInterface;
use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;
use Shopsys\FrameworkBundle\Component\Elasticsearch\IndexDefinitionLoader;
use Shopsys\FrameworkBundle\Component\Elasticsearch\IndexFacade;
use Shopsys\FrameworkBundle\Model\Product\Elasticsearch\ProductIndex;
use Symfony\Component\Console\Output\NullOutput;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;

#[AsMessageHandler]
class SearchSynonymsChangedMessageHandler
{
    public function __construct(
        protected readonly LoggerInterface $logger,
        protected readonly IndexFacade $indexFacade,
        protected readonly IndexDefinitionLoader $indexDefinitionLoader,
    ) {
    }

    /**
     * Synonyms are part of the index settings, so the index is migrated to a new version with the current synonyms;
     * the migration is a no-op when an earlier message has already applied them
     */
    public function __invoke(SearchSynonymsChangedMessage $searchSynonymsChangedMessage): void
    {
        $indexDefinition = $this->indexDefinitionLoader->getIndexDefinition(
            ExtendedClassNameResolver::resolve(ProductIndex::class)::getName(),
            $searchSynonymsChangedMessage->domainId,
        );

        $this->indexFacade->migrate($indexDefinition, new NullOutput());

        $this->logger->info('Search synonyms applied to Elasticsearch', [
            'domainId' => $searchSynonymsChangedMessage->domainId,
        ]);
    }
}
