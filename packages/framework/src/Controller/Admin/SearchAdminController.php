<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Controller\Admin;

use Knp\Menu\ItemInterface;
use Normalizer;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Security\Attribute\RequireRole;
use Shopsys\FrameworkBundle\Component\Security\Role\AdminRoleConstant;
use Shopsys\FrameworkBundle\Component\Security\Role\SystemRole;
use Shopsys\FrameworkBundle\Model\AdminNavigation\SideMenuBuilder;
use Shopsys\FrameworkBundle\Model\Customer\BillingAddressRepository;
use Shopsys\FrameworkBundle\Model\Customer\User\CustomerUserRepository;
use Shopsys\FrameworkBundle\Model\Order\OrderRepository;
use Shopsys\FrameworkBundle\Model\Product\ProductRepository;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

class SearchAdminController extends AdminBaseController
{
    public function __construct(
        protected readonly SideMenuBuilder $sideMenuBuilder,
        protected readonly ProductRepository $productRepository,
        protected readonly OrderRepository $orderRepository,
        protected readonly CustomerUserRepository $customerUserRepository,
        protected readonly BillingAddressRepository $billingAddressRepository,
        protected readonly Domain $domain,
    ) {
    }

    #[Route(path: '/search/')]
    #[RequireRole(SystemRole::ADMIN)]
    public function searchAction(Request $request): Response
    {
        $searchString = trim($request->query->getString('search'));
        $results = $searchString === '' ? [] : $this->getEntityResults($searchString);

        if (mb_strlen($searchString) >= 3) {
            $this->buildResultsList($results, $this->sideMenuBuilder->createMenu(), $searchString);
        }

        return $this->render(
            '@ShopsysAdministration/partial/search_result.html.twig',
            [
                'results' => $results,
            ],
        );
    }

    /**
     * @return array<int, array{uri: string, pathLabels: string[], label: string}>
     */
    protected function getEntityResults(string $searchString): array
    {
        $results = [];

        if ($this->accessChecker->canView(AdminRoleConstant::ROLE_PRODUCT)) {
            foreach ($this->productRepository->findAllByCatnumOrEan($searchString) as $product) {
                $results[] = [
                    'uri' => $this->generateUrl('admin_product_edit', ['id' => $product->getId()]),
                    'pathLabels' => [t('Products'), $product->getCatnum() ?: $searchString],
                    'label' => $product->getFullName() ?: $searchString,
                ];
            }
        }

        if ($this->accessChecker->canView(AdminRoleConstant::ROLE_ORDER)) {
            $order = $this->orderRepository->findByNumber($searchString);

            if ($order !== null) {
                $results[] = [
                    'uri' => $this->generateUrl('admin_order_edit', ['id' => $order->getId()]),
                    'pathLabels' => [t('Orders'), $this->domain->getDomainConfigById($order->getDomainId())->getName()],
                    'label' => $order->getNumber(),
                ];
            }
        }

        if ($this->accessChecker->canView(AdminRoleConstant::ROLE_CUSTOMER)) {
            foreach ($this->customerUserRepository->findAllByEmail($searchString) as $user) {
                $results[] = [
                    'uri' => $this->generateUrl('admin_customer_edit', ['id' => $user->getId()]),
                    'pathLabels' => [t('Customers'), $this->domain->getDomainConfigById($user->getDomainId())->getName()],
                    'label' => $user->getEmail(),
                ];
            }

            foreach ($this->billingAddressRepository->findCustomersByCompanyNumberOrTaxNumber($searchString) as $customer) {
                $domain = $this->domain->getDomainConfigById($customer['domainId']);
                $companyName = $customer['companyName'] ?: $searchString;
                $uri = $domain->isB2b()
                    ? $this->generateUrl('admin_billing_address_edit', ['id' => $customer['addressId']])
                    : $this->generateUrl('admin_customer_edit', ['id' => $customer['userId']]);

                $results[$uri] = [
                    'uri' => $uri,
                    'pathLabels' => [t('Customers'), $domain->getName()],
                    'label' => $domain->isB2b() ? $companyName : $companyName . ' – ' . $customer['email'],
                ];
            }
        }

        return array_values($results);
    }

    protected function buildResultsList(array &$results, ItemInterface $item, string $searchString): void
    {
        if ($item->getExtra('pinned_duplicate', false)) {
            return;
        }

        if ($item->getLabel() && $item->getUri() && $this->containsLabelSearchString($item->getLabel(), $searchString)) {
            $results[] = [
                'uri' => $item->getUri(),
                'pathLabels' => $this->buildPathByItem($item),
                'label' => $item->getLabel(),
            ];
        }

        foreach ($item->getChildren() as $child) {
            $this->buildResultsList($results, $child, $searchString);
        }
    }

    protected function containsLabelSearchString(string $label, string $searchString): bool
    {
        return str_contains($this->convertStringWithDiacritics($label), $this->convertStringWithDiacritics($searchString));
    }

    protected function convertStringWithDiacritics(string $string): string
    {
        return $string
            |> (fn ($v) => Normalizer::normalize($v, Normalizer::FORM_D))
            |> (fn ($v) => preg_replace('~[\p{M}-]+~u', '', $v))
            |> strtolower(...);
    }

    protected function buildPathByItem(ItemInterface $item): array
    {
        $itemLabels = [$item->getLabel()];

        while ($item->getParent()) {
            $item = $item->getParent();

            if ($item->getLabel() !== 'root') {
                $itemLabels = array_merge([$item->getLabel()], $itemLabels);
            }
        }

        return $itemLabels;
    }
}
