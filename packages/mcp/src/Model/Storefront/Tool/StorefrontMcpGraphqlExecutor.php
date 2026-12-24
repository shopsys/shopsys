<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool;

use GraphQL\Type\Schema;
use Overblog\GraphQLBundle\Request\Executor;
use Overblog\GraphQLBundle\Request\ParserInterface;
use Shopsys\FrameworkBundle\Component\EntityLog\Detection\DetectionFacade;
use Shopsys\FrontendApiBundle\Model\GraphqlConfigurator;

/**
 * Tools run inside the MCP request instead of a sub-request, because the firewall does not authenticate sub-requests
 */
class StorefrontMcpGraphqlExecutor
{
    public function __construct(
        protected readonly Executor $requestExecutor,
        protected readonly GraphqlConfigurator $graphqlConfigurator,
        protected readonly DetectionFacade $detectionFacade,
    ) {
    }

    /**
     * @param array<string, mixed> $variables
     * @return array<string, mixed>
     */
    public function execute(string $graphqlDocument, array $variables): array
    {
        $this->detectionFacade->setFrontendApiSourceAndUserIdentifier();
        $this->graphqlConfigurator->applyExtraConfiguration();

        return $this->requestExecutor->execute(null, [
            ParserInterface::PARAM_QUERY => $graphqlDocument,
            ParserInterface::PARAM_VARIABLES => $variables,
        ])->toArray();
    }

    public function getSchema(): Schema
    {
        $this->graphqlConfigurator->applyExtraConfiguration();

        return $this->requestExecutor->getSchema();
    }
}
