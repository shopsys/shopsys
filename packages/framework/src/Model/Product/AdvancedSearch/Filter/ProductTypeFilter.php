<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Product\AdvancedSearch\Filter;

use Doctrine\ORM\QueryBuilder;
use Override;
use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;
use Shopsys\FrameworkBundle\Component\String\DatabaseSearchingHelper;
use Shopsys\FrameworkBundle\Model\AdvancedSearch\Filter\AbstractAdvancedSearchFilter;
use Shopsys\FrameworkBundle\Model\Product\AdvancedSearch\ProductAdvancedSearchFacade;
use Shopsys\FrameworkBundle\Model\Product\ProductTypeEnum;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;

class ProductTypeFilter extends AbstractAdvancedSearchFilter
{
    public const string NAME = 'productType';

    public function __construct(
        DatabaseSearchingHelper $databaseSearchingHelper,
        protected readonly ProductTypeEnum $productTypeEnum,
    ) {
        parent::__construct($databaseSearchingHelper);
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getName(): string
    {
        return self::NAME;
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getLabel(): string
    {
        return t('Product type');
    }

    /**
     * @return string[]
     */
    #[Override]
    public function getAllowedOperators(): array
    {
        return [
            self::OPERATOR_IS,
            self::OPERATOR_IS_NOT,
        ];
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getValueFormType(): string
    {
        return ChoiceType::class;
    }

    /**
     * @return array{choices: array<string, string>}
     */
    #[Override]
    public function getValueFormOptions(): array
    {
        return [
            'choices' => $this->productTypeEnum->getAllIndexedByTranslations(),
        ];
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function extendQueryBuilder(QueryBuilder $queryBuilder, array $rulesData): void
    {
        foreach ($rulesData as $index => $ruleData) {
            $operator = $this->getDqlOperator($ruleData->operator);
            $parameterName = 'productTypeFilter_' . $index;
            $queryBuilder
                ->andWhere('p.productType ' . $operator . ' :' . $parameterName)
                ->setParameter($parameterName, $ruleData->value);
        }
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public static function getEntityType(): string
    {
        return ExtendedClassNameResolver::resolve(ProductAdvancedSearchFacade::class)::getEntityType();
    }
}
