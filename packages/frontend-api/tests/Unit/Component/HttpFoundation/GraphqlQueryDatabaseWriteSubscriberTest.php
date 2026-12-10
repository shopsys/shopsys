<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Unit\Component\HttpFoundation;

use ArrayObject;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Event\OnFlushEventArgs;
use Doctrine\ORM\Mapping\ManyToManyOwningSideMapping;
use Doctrine\ORM\PersistentCollection;
use Doctrine\ORM\UnitOfWork;
use GraphQL\Type\SchemaConfig;
use Overblog\GraphQLBundle\Definition\Type\ExtensibleSchema;
use Overblog\GraphQLBundle\Event\ExecutorArgumentsEvent;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\DoesNotPerformAssertions;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;
use Shopsys\FrameworkBundle\Component\Environment\EnvironmentType;
use Shopsys\FrameworkBundle\Component\HttpFoundation\TransactionalMasterRequestListener;
use Shopsys\FrontendApiBundle\Component\HttpFoundation\GraphqlOperationTypeResolver;
use Shopsys\FrontendApiBundle\Component\HttpFoundation\GraphqlQueryDatabaseWriteSubscriber;
use Shopsys\FrontendApiBundle\Model\Error\GraphqlQueryDatabaseWriteUserError;
use stdClass;

class GraphqlQueryDatabaseWriteSubscriberTest extends TestCase
{
    private const string QUERY = 'query { products { totalCount } }';
    private const string MUTATION = 'mutation { Logout }';

    /**
     * @param array<string, object[]> $scheduledChangesByUnitOfWorkMethod
     */
    #[DataProvider('reportedChangesDataProvider')]
    public function testQueryWritingWithoutTransactionThrowsUserErrorOutsideProduction(
        array $scheduledChangesByUnitOfWorkMethod,
        string $expectedReportedEntityClass,
    ): void {
        $subscriber = $this->createSubscriber(EnvironmentType::TEST, false, $this->createStub(LoggerInterface::class));
        $subscriber->onPreExecutor($this->createExecutorArgumentsEvent(self::QUERY));

        $this->expectException(GraphqlQueryDatabaseWriteUserError::class);
        $this->expectExceptionMessage(sprintf('GraphQL query writes to the database (%s)', $expectedReportedEntityClass));

        $subscriber->onFlush($this->createOnFlushEventArgs($scheduledChangesByUnitOfWorkMethod));
    }

    /**
     * @return iterable<string, array{scheduledChangesByUnitOfWorkMethod: array<string, object[]>, expectedReportedEntityClass: string}>
     */
    public static function reportedChangesDataProvider(): iterable
    {
        yield 'inserted entity' => [
            'scheduledChangesByUnitOfWorkMethod' => [
                'getScheduledEntityInsertions' => [new stdClass()],
            ],
            'expectedReportedEntityClass' => stdClass::class,
        ];

        yield 'updated entity' => [
            'scheduledChangesByUnitOfWorkMethod' => ['getScheduledEntityUpdates' => [new stdClass()]],
            'expectedReportedEntityClass' => stdClass::class,
        ];

        yield 'deleted entity' => [
            'scheduledChangesByUnitOfWorkMethod' => ['getScheduledEntityDeletions' => [new stdClass()]],
            'expectedReportedEntityClass' => stdClass::class,
        ];

        yield 'updated collection is reported by its owner' => [
            'scheduledChangesByUnitOfWorkMethod' => ['getScheduledCollectionUpdates' => [self::createCollectionOwnedByArrayObject()]],
            'expectedReportedEntityClass' => ArrayObject::class,
        ];

        yield 'deleted collection is reported by its owner' => [
            'scheduledChangesByUnitOfWorkMethod' => ['getScheduledCollectionDeletions' => [self::createCollectionOwnedByArrayObject()]],
            'expectedReportedEntityClass' => ArrayObject::class,
        ];
    }

    public function testQueryWritingWithoutTransactionIsLoggedInProduction(): void
    {
        $loggerMock = $this->createMock(LoggerInterface::class);
        $loggerMock->expects($this->once())
            ->method('error')
            ->with($this->stringContains('GraphQL query writes to the database (stdClass)'));

        $subscriber = $this->createSubscriber(EnvironmentType::PRODUCTION, false, $loggerMock);
        $subscriber->onPreExecutor($this->createExecutorArgumentsEvent(self::QUERY));

        $subscriber->onFlush($this->createOnFlushEventArgs(['getScheduledEntityInsertions' => [new stdClass()]]));
    }

    /**
     * @param object[] $scheduledEntityInsertions
     */
    #[DataProvider('flushIsNotReportedDataProvider')]
    #[DoesNotPerformAssertions]
    public function testFlushIsNotReported(
        string $requestString,
        bool $isInTransaction,
        array $scheduledEntityInsertions,
        bool $isExecutorFinished,
    ): void {
        $subscriber = $this->createSubscriber(EnvironmentType::TEST, $isInTransaction, $this->createStub(LoggerInterface::class));
        $subscriber->onPreExecutor($this->createExecutorArgumentsEvent($requestString));

        if ($isExecutorFinished) {
            $subscriber->onPostExecutor();
        }

        $subscriber->onFlush($this->createOnFlushEventArgs(['getScheduledEntityInsertions' => $scheduledEntityInsertions]));
    }

    /**
     * @return iterable<string, array{requestString: string, isInTransaction: bool, scheduledEntityInsertions: object[], isExecutorFinished: bool}>
     */
    public static function flushIsNotReportedDataProvider(): iterable
    {
        yield 'query flushing without changes' => [
            'requestString' => self::QUERY,
            'isInTransaction' => false,
            'scheduledEntityInsertions' => [],
            'isExecutorFinished' => false,
        ];

        yield 'mutation' => [
            'requestString' => self::MUTATION,
            'isInTransaction' => false,
            'scheduledEntityInsertions' => [new stdClass()],
            'isExecutorFinished' => false,
        ];

        yield 'query inside the request transaction' => [
            'requestString' => self::QUERY,
            'isInTransaction' => true,
            'scheduledEntityInsertions' => [new stdClass()],
            'isExecutorFinished' => false,
        ];

        yield 'flush after the query was executed' => [
            'requestString' => self::QUERY,
            'isInTransaction' => false,
            'scheduledEntityInsertions' => [new stdClass()],
            'isExecutorFinished' => true,
        ];
    }

    private function createSubscriber(
        string $environment,
        bool $isInTransaction,
        LoggerInterface $logger,
    ): GraphqlQueryDatabaseWriteSubscriber {
        $transactionalMasterRequestListenerStub = $this->createStub(TransactionalMasterRequestListener::class);
        $transactionalMasterRequestListenerStub->method('isInTransaction')
            ->willReturn($isInTransaction);

        return new GraphqlQueryDatabaseWriteSubscriber(
            new GraphqlOperationTypeResolver(),
            $transactionalMasterRequestListenerStub,
            $logger,
            $environment,
        );
    }

    private function createExecutorArgumentsEvent(string $requestString): ExecutorArgumentsEvent
    {
        return ExecutorArgumentsEvent::create(
            'default',
            new ExtensibleSchema(SchemaConfig::create([])),
            $requestString,
            new ArrayObject(),
        );
    }

    /**
     * @return \Doctrine\ORM\PersistentCollection<int, object>
     */
    private static function createCollectionOwnedByArrayObject(): PersistentCollection
    {
        $collection = new PersistentCollection(null, null, new ArrayCollection());
        $collection->setOwner(new ArrayObject(), new ManyToManyOwningSideMapping('items', ArrayObject::class, stdClass::class));

        return $collection;
    }

    /**
     * @param array<string, object[]> $scheduledChangesByUnitOfWorkMethod
     */
    private function createOnFlushEventArgs(array $scheduledChangesByUnitOfWorkMethod): OnFlushEventArgs
    {
        $unitOfWorkStub = $this->createStub(UnitOfWork::class);

        foreach ($scheduledChangesByUnitOfWorkMethod as $unitOfWorkMethod => $scheduledChanges) {
            $unitOfWorkStub->method($unitOfWorkMethod)
                ->willReturn($scheduledChanges);
        }

        $entityManagerStub = $this->createStub(EntityManagerInterface::class);
        $entityManagerStub->method('getUnitOfWork')
            ->willReturn($unitOfWorkStub);

        return new OnFlushEventArgs($entityManagerStub);
    }
}
