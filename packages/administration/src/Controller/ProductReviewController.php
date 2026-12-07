<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Controller;

use Doctrine\ORM\QueryBuilder;
use Override;
use Shopsys\AdministrationBundle\Component\Action\Action;
use Shopsys\AdministrationBundle\Component\Attributes\CrudController;
use Shopsys\AdministrationBundle\Component\Config\ActionsConfig;
use Shopsys\AdministrationBundle\Component\Config\ActionType;
use Shopsys\AdministrationBundle\Component\Config\CrudConfig;
use Shopsys\AdministrationBundle\Component\Crud\Form\CrudFormConfigurator;
use Shopsys\AdministrationBundle\Component\Datagrid\Datagrid;
use Shopsys\AdministrationBundle\Component\Datagrid\DomainControl\DomainControlType;
use Shopsys\AdministrationBundle\Component\Datagrid\Expression\ExpressionOperatorEnum;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\ChoiceFilter;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\ProductFilter;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\TextFilter;
use Shopsys\AdministrationBundle\Component\Datagrid\Search\Searchable;
use Shopsys\AdministrationBundle\Component\Security\Role\AdminRoleSectionsProvider;
use Shopsys\AdministrationBundle\Model\ProductReview\ProductReviewEditHandler;
use Shopsys\FrameworkBundle\Component\Router\Security\Attribute\CsrfProtection;
use Shopsys\FrameworkBundle\Component\Security\Attribute\CanEdit;
use Shopsys\FrameworkBundle\Component\Utils\Presentable;
use Shopsys\FrameworkBundle\Form\Admin\ProductReview\ProductReviewFormType;
use Shopsys\FrameworkBundle\Model\AdminNavigation\SideMenuBuilder;
use Shopsys\FrameworkBundle\Model\ProductReview\Exception\ProductReviewCannotBeApprovedException;
use Shopsys\FrameworkBundle\Model\ProductReview\ProductReview;
use Shopsys\FrameworkBundle\Model\ProductReview\ProductReviewEnabledChecker;
use Shopsys\FrameworkBundle\Model\ProductReview\ProductReviewFacade;
use Shopsys\FrameworkBundle\Model\ProductReview\ProductReviewStatusEnum;
use SortDirection;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[CrudController(ProductReview::class)]
class ProductReviewController extends AbstractCrudController
{
    public function __construct(
        protected readonly ProductReviewEnabledChecker $productReviewEnabledChecker,
        protected readonly ProductReviewFacade $productReviewFacade,
        protected readonly ProductReviewStatusEnum $productReviewStatusEnum,
    ) {
    }

    #[Override]
    public function configure(CrudConfig $config): void
    {
        $enabledDomainIds = $this->productReviewEnabledChecker->getEnabledDomainIds();

        $config
            ->setMenuSection(SideMenuBuilder::ROOT_PRODUCT, null, ['after' => SideMenuBuilder::LIST_PRODUCT])
            ->setListDomainControl(DomainControlType::FILTER, $enabledDomainIds)
            ->setCustomRoleSection(AdminRoleSectionsProvider::PRODUCTS_CATALOG)
            ->registerHandler(ProductReviewEditHandler::class)
            ->setTemplate(ActionType::EDIT, '@ShopsysAdministration/content/productReview/edit.html.twig')
            ->disable(!$this->productReviewEnabledChecker->isEnabledOnAnyDomain());
    }

    #[Override]
    protected function configureActions(ActionsConfig $actions): void
    {
        $actions->add(
            ActionType::EDIT,
            Action::create('approveReview', t('Approve review'))
                ->setIcon('checked')
                ->setAttribute('class', 'btn-success', true)
                ->displayIf(fn (ProductReview $productReview) => $productReview->getStatus() === ProductReviewStatusEnum::STATUS_PENDING)
                ->linkToRoute('admin_crud_product_review_approve', fn (ProductReview $productReview) => [
                    'id' => $productReview->getId(),
                ]),
        );
    }

    #[Override]
    protected function configureQuery(QueryBuilder $queryBuilder): void
    {
        $queryBuilder->addSelect('CASE WHEN o.text IS NULL OR o.text = \'\' THEN false ELSE true END as hasTextReview');
        $queryBuilder->addSelect('CASE WHEN o.status = :pendingStatus THEN 2 WHEN o.status = :approvedStatus THEN 1 ELSE 0 END AS statusPriority');
        $queryBuilder->addOrderBy('statusPriority', SortDirection::Descending);
        $queryBuilder->addOrderBy('createdAt', SortDirection::Descending);

        $queryBuilder
            ->setParameter('pendingStatus', ProductReviewStatusEnum::STATUS_PENDING)
            ->setParameter('approvedStatus', ProductReviewStatusEnum::STATUS_APPROVED);
    }

    #[Override]
    protected function configureDatagrid(Datagrid $datagrid): void
    {
        $datagrid
            ->add('createdAt', [
                'label' => t('Date and time'),
                'filterable' => true,
            ])
            ->add('product', [
                'label' => t('Product'),
                'property' => ['productName', 'catnum', 'product.id'],
                'template' => '@ShopsysAdministration/content/productReview/grid/product.html.twig',
                'searchable' => new Searchable(paths: ['productName', 'catnum'], label: t('Product name or catalog number')),
            ])
            ->add('reviewer', [
                'label' => t('Reviewer'),
                'property' => ['lastName', 'firstName', 'customerUser.id'],
                'template' => '@ShopsysAdministration/content/productReview/grid/reviewer.html.twig',
                'searchable' => new Searchable(paths: ['lastName', 'firstName'], label: t('Reviewer name')),
            ])
            ->add('rating', [
                'label' => t('Rating'),
                'template' => '@ShopsysAdministration/content/productReview/grid/rating.html.twig',
            ])
            ->add('isVerifiedPurchase', [
                'label' => t('Verified purchase'),
                'filterable' => true,
            ])
            ->add('statusValue', [
                'visible' => false,
                'property' => 'status',
            ])
            ->add('status', [
                'label' => t('Status'),
                'template' => '@ShopsysAdministration/content/productReview/grid/status.html.twig',
                'virtual' => true,
                'property' => 'statusPriority',
            ])
            ->add('text', [
                'label' => t('Text review'),
                'virtual' => true,
                'property' => 'hasTextReview',
            ])
            ->add('uuid', [
                'label' => t('UUID'),
                'visible' => false,
                'searchable' => true,
            ]);

        $datagrid->filters()
            ->add(ChoiceFilter::new('status', t('Status'))->setChoices($this->productReviewStatusEnum->getAllIndexedByTranslations()))
            ->add(ChoiceFilter::new('rating', t('Rating'))->setChoices(array_combine(range(1, 5), range(1, 5))))
            ->add(ProductFilter::new('product', t('Product')))
            ->add(TextFilter::new('lastName', t('Reviewer last name')))
            ->add(TextFilter::new('firstName', t('Reviewer first name')))
            ->add(TextFilter::new('text', t('Text review'))->setOperators([
                ExpressionOperatorEnum::IS_NOT_NULL,
                ExpressionOperatorEnum::IS_NULL,
                ExpressionOperatorEnum::CONTAINS,
            ]));
    }

    #[Override]
    protected function configureForm(CrudFormConfigurator $formConfigurator, ?Presentable $entity = null): void
    {
        $formConfigurator->useFormType(ProductReviewFormType::class, [
            'productReview' => $entity,
        ]);
    }

    #[Route(path: '/product-review/approve/{id}', name: 'admin_crud_product_review_approve', requirements: ['id' => '\d+'], methods: ['GET'])]
    #[CanEdit]
    #[CsrfProtection]
    public function approveAction(int $id): Response
    {
        /** @var \Shopsys\AdministrationBundle\Model\ProductReview\ProductReviewEditHandler $handler */
        $handler = $this->definition->getHandlerForAction(ActionType::EDIT);
        $productReview = $handler->getById($id);

        try {
            $this->productReviewFacade->approve($productReview);

            $this->addSuccessFlashTwig(
                t('Review <strong><a href="{{ url }}">{{ reviewName }}</a></strong> was approved.'),
                [
                    'reviewName' => $productReview->toHumanReadable(),
                    'url' => $this->generateUrl('admin_crud_product_review_edit', ['id' => $id]),
                ],
            );
        } catch (ProductReviewCannotBeApprovedException) {
            $this->addErrorFlashTwig(
                t('Review <strong><a href="{{ url }}">{{ reviewName }}</a></strong> is no longer pending, so it cannot be approved.'),
                [
                    'reviewName' => $productReview->toHumanReadable(),
                    'url' => $this->generateUrl('admin_crud_product_review_edit', ['id' => $id]),
                ],
            );
        }

        return $this->redirectToRoute('admin_crud_product_review_list');
    }
}
