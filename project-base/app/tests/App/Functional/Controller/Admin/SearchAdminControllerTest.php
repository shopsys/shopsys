<?php

declare(strict_types=1);

namespace Tests\App\Functional\Controller\Admin;

use App\DataFixtures\Demo\AdministratorDataFixture;
use App\DataFixtures\Demo\CustomerUserDataFixture;
use App\DataFixtures\Demo\OrderDataFixture;
use App\DataFixtures\Demo\ProductDataFixture;
use App\Model\Administrator\Administrator;
use App\Model\Administrator\AdministratorDataFactory;
use App\Model\Customer\User\CustomerUser;
use App\Model\Order\Order;
use App\Model\Product\Product;
use PHPUnit\Framework\Attributes\DataProvider;
use Shopsys\FrameworkBundle\Model\Administrator\AdministratorFacade;
use Tests\App\Test\ApplicationTestCase;

final class SearchAdminControllerTest extends ApplicationTestCase
{
    /**
     * @inject
     */
    private AdministratorDataFactory $administratorDataFactory;

    /**
     * @inject
     */
    private AdministratorFacade $administratorFacade;

    public function testExactMatchesWithViewPermission(): void
    {
        $order = $this->getReference(OrderDataFixture::ORDER_WITH_GOPAY_PAYMENT_1, Order::class);
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . 1, Product::class);
        $user = $this->getReference(CustomerUserDataFixture::CUSTOMER_PREFIX . 6, CustomerUser::class);
        $companyUser = $this->getReference(CustomerUserDataFixture::CUSTOMER_PREFIX . 18, CustomerUser::class);

        $this->assertSearchResult($product->getCatnum(), '/admin/product/edit/' . $product->getId());
        $this->assertSearchResult($product->getEan(), '/admin/product/edit/' . $product->getId());
        $this->assertSearchResult($order->getNumber(), '/admin/order/edit/' . $order->getId());
        $this->assertSearchResult(strtoupper($user->getEmail()), '/admin/customer/edit/' . $user->getId());
        $companyAddress = $companyUser->getCustomer()->getBillingAddress();
        $this->assertSearchResult($companyAddress->getCompanyNumber(), '/admin/billing-address/edit/' . $companyAddress->getId());
        $this->assertSearchResult('CZ65432123', '/admin/customer/edit/' . $user->getId());
    }

    public function testPartialIdentifiersDoNotMatch(): void
    {
        $this->assertSearchResult('917775', null);
        $this->assertSearchResult('vitek@shopsys', null);
        $this->assertSearchResult('CZ65432', null);
    }

    public static function getSectionPermissions(): iterable
    {
        yield 'no section access' => [[], false];

        yield 'product access only' => [['ROLE_PRODUCT_VIEW'], true];
    }

    /**
     * @param string[] $roles
     */
    #[DataProvider('getSectionPermissions')]
    public function testSectionsWithoutViewPermissionAreExcluded(array $roles, bool $canViewProducts): void
    {
        $viewer = $this->getReference(AdministratorDataFixture::VIEWER, Administrator::class);
        $data = $this->administratorDataFactory->createFromAdministrator($viewer);
        $data->roleGroup = null;
        $data->roles = $roles;
        $this->administratorFacade->edit($viewer->getId(), $data);

        $order = $this->getReference(OrderDataFixture::ORDER_WITH_GOPAY_PAYMENT_1, Order::class);
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . 1, Product::class);
        $this->assertSearchResult($product->getCatnum(), $canViewProducts ? '/admin/product/edit/' . $product->getId() : null);
        $this->assertSearchResult($order->getNumber(), null);
        $this->assertSearchResult('vitek@shopsys.com', null);
        $this->assertSearchResult('12345678', null);
    }

    private function assertSearchResult(string $search, ?string $expectedPath): void
    {
        $client = $this->configureCurrentClient('viewer', 'admin123');
        $crawler = $client->request('GET', '/admin/search/', ['search' => $search]);
        $this->assertResponseIsSuccessful();

        if ($expectedPath === null) {
            $this->assertCount(0, $crawler->filter('.js-search-item'));

            return;
        }

        $this->assertCount(1, $crawler->filter(sprintf('a[href="%s"]', $expectedPath)), $search);
    }
}
