<?php

declare(strict_types=1);

namespace Shopsys\FrontendApiBundle\Component\HttpFoundation;

use Overblog\GraphQLBundle\Request\ParserInterface;
use Override;
use Shopsys\FrameworkBundle\Component\HttpFoundation\TransactionalMasterRequestConditionProviderInterface;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;

class TransactionalMasterRequestConditionProvider implements TransactionalMasterRequestConditionProviderInterface
{
    protected const QUERY_TYPE = 'query';
    protected const string GRAPHQL_ENDPOINT_ROUTE = 'overblog_graphql_endpoint';

    public function __construct(
        protected readonly GraphqlOperationTypeResolver $graphqlOperationTypeResolver,
        protected readonly ParserInterface $requestParser,
    ) {
    }

    #[Override]
    public function shouldBeginTransaction(RequestEvent $event): bool
    {
        return !$this->isRequestGraphQlQuery($event);
    }

    protected function isRequestGraphQlQuery(RequestEvent $requestEvent): bool
    {
        $request = $requestEvent->getRequest();

        if ($request->attributes->get('_route') !== static::GRAPHQL_ENDPOINT_ROUTE) {
            return false;
        }

        try {
            $payload = $this->requestParser->parse($request);
        } catch (BadRequestHttpException) {
            return false;
        }

        $operationType = $this->graphqlOperationTypeResolver->resolveOperationTypeFromPayload($payload);

        return $operationType === static::QUERY_TYPE;
    }
}
