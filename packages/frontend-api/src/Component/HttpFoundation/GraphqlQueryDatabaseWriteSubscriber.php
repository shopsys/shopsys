<?php

declare(strict_types=1);

namespace Shopsys\FrontendApiBundle\Component\HttpFoundation;

use Doctrine\ORM\Event\OnFlushEventArgs;
use Doctrine\ORM\PersistentCollection;
use Doctrine\ORM\UnitOfWork;
use Overblog\GraphQLBundle\Event\Events;
use Overblog\GraphQLBundle\Event\ExecutorArgumentsEvent;
use Override;
use Psr\Log\LoggerInterface;
use Shopsys\FrameworkBundle\Component\Environment\EnvironmentType;
use Shopsys\FrameworkBundle\Component\HttpFoundation\TransactionalMasterRequestListener;
use Shopsys\FrontendApiBundle\Model\Error\GraphqlQueryDatabaseWriteUserError;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;

class GraphqlQueryDatabaseWriteSubscriber implements EventSubscriberInterface
{
    protected const string QUERY_OPERATION = 'query';

    protected ?ExecutorArgumentsEvent $executorArgumentsOfOperationWithoutTransaction = null;

    public function __construct(
        protected readonly GraphqlOperationTypeResolver $graphqlOperationTypeResolver,
        protected readonly TransactionalMasterRequestListener $transactionalMasterRequestListener,
        protected readonly LoggerInterface $logger,
        protected readonly string $environment,
    ) {
    }

    /**
     * @return array<string, string>
     */
    #[Override]
    public static function getSubscribedEvents(): array
    {
        return [
            Events::PRE_EXECUTOR => 'onPreExecutor',
            Events::POST_EXECUTOR => 'onPostExecutor',
        ];
    }

    public function onPreExecutor(ExecutorArgumentsEvent $event): void
    {
        $this->executorArgumentsOfOperationWithoutTransaction = $this->transactionalMasterRequestListener->isInTransaction() ? null : $event;
    }

    public function onPostExecutor(): void
    {
        $this->executorArgumentsOfOperationWithoutTransaction = null;
    }

    public function onFlush(OnFlushEventArgs $onFlushEventArgs): void
    {
        if ($this->executorArgumentsOfOperationWithoutTransaction === null) {
            return;
        }

        $changedEntityClasses = $this->getChangedEntityClasses($onFlushEventArgs->getObjectManager()->getUnitOfWork());

        if ($changedEntityClasses === []) {
            return;
        }

        $operationType = $this->graphqlOperationTypeResolver->resolveOperationTypeFromExecutorArguments($this->executorArgumentsOfOperationWithoutTransaction);

        if ($operationType !== static::QUERY_OPERATION) {
            return;
        }

        $this->reportDatabaseWrite($changedEntityClasses);
    }

    /**
     * @param class-string[] $changedEntityClasses
     */
    protected function reportDatabaseWrite(array $changedEntityClasses): void
    {
        $message = sprintf(
            'GraphQL query writes to the database (%s). Queries run without a database transaction, move the write to a mutation.',
            implode(', ', $changedEntityClasses),
        );

        if ($this->environment !== EnvironmentType::PRODUCTION) {
            throw new GraphqlQueryDatabaseWriteUserError($message);
        }

        $this->logger->error($message);
    }

    /**
     * @return class-string[]
     */
    protected function getChangedEntityClasses(UnitOfWork $unitOfWork): array
    {
        $changedCollections = [
            ...$unitOfWork->getScheduledCollectionUpdates(),
            ...$unitOfWork->getScheduledCollectionDeletions(),
        ];
        $changedCollectionOwners = array_map(
            static fn (PersistentCollection $changedCollection): ?object => $changedCollection->getOwner(),
            $changedCollections,
        );
        $changedEntities = [
            ...$unitOfWork->getScheduledEntityInsertions(),
            ...$unitOfWork->getScheduledEntityUpdates(),
            ...$unitOfWork->getScheduledEntityDeletions(),
            ...array_filter($changedCollectionOwners),
        ];

        return array_unique(array_map(get_class(...), $changedEntities));
    }
}
