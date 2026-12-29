<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Store;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class ListStoresTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'list_stores';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns brick-and-mortar stores of the e-shop with their addresses and today opening hours, call get_store for the opening hours of the whole week. '
            . 'When searchText is a known city or postcode, all stores are returned sorted by their distance in meters from it, otherwise only stores in a matching city or postcode are returned.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/ListStores.graphql';
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            ...$this->getPaginationVariableDescriptions(),
            'searchText' => 'City or postcode',
        ];
    }

    /**
     * Opening hours of the whole week make the list too long for an agent, get_store returns them
     */
    #[Override]
    protected function transformData(array $data): array
    {
        foreach ($data['stores']['edges'] as $index => $edge) {
            if ($edge['node'] === null) {
                continue;
            }

            $openingHours = $edge['node']['openingHours'];
            $todayOpeningHoursRanges = [];

            foreach ($openingHours['openingHoursOfDays'] as $openingHoursOfDay) {
                if ($openingHoursOfDay['dayOfWeek'] === $openingHours['dayOfWeek']) {
                    $todayOpeningHoursRanges = $openingHoursOfDay['openingHoursRanges'];
                }
            }

            $data['stores']['edges'][$index]['node']['openingHours'] = [
                'status' => $openingHours['status'],
                'todayOpeningHoursRanges' => $todayOpeningHoursRanges,
            ];
        }

        return $data;
    }
}
