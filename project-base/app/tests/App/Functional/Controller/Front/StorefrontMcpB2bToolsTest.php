<?php

declare(strict_types=1);

namespace Tests\App\Functional\Controller\Front;

use App\DataFixtures\Demo\CompanyDataFixture;
use App\DataFixtures\Demo\ProductDataFixture;
use App\Model\Customer\User\CustomerUserFacade;
use App\Model\Product\Product;
use Override;
use Shopsys\FrameworkBundle\Component\Money\HiddenMoney;
use Tests\App\Test\StorefrontMcpTestCase;

class StorefrontMcpB2bToolsTest extends StorefrontMcpTestCase
{
    /**
     * @inject
     */
    protected CustomerUserFacade $customerUserFacade;

    #[Override]
    protected function setUp(): void
    {
        parent::setUp();

        $b2bDomain = $this->domain->findFirstB2bDomain();

        if ($b2bDomain === null) {
            $this->markTestSkipped('No B2B domain found');
        }

        $this->domain->switchDomainById($b2bDomain->getId());
    }

    public function testAgentOfCustomerWithoutRoleToSeePricesGetsHiddenPrices(): void
    {
        $catalogUser = $this->customerUserFacade->findCustomerUserByEmailAndDomain(CompanyDataFixture::B2B_COMPANY_CATALOG_USER_EMAIL, $this->domain->getId());
        $this->assertNotNull($catalogUser);
        $this->connectAgent($catalogUser);
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);

        $result = $this->callTool('get_product', ['uuid' => $product->getUuid()]);

        $this->assertFalse($result['isError'], $result['content'][0]['text']);
        $this->assertSame(HiddenMoney::HIDDEN_FORMAT, $this->getToolResultContent($result)['product']['price']['priceWithVat']);
    }

    public function testAgentOfCustomerWithoutRoleToSeeComplaintsGetsAccessDenied(): void
    {
        $catalogUser = $this->customerUserFacade->findCustomerUserByEmailAndDomain(CompanyDataFixture::B2B_COMPANY_CATALOG_USER_EMAIL, $this->domain->getId());
        $this->assertNotNull($catalogUser);
        $this->connectAgent($catalogUser);

        $result = $this->callTool('list_complaints', []);

        $this->assertTrue($result['isError']);
        $this->assertStringContainsString('Access denied', $result['content'][0]['text']);
        $this->assertStringContainsString('The account of the customer does not have this right in the e-shop.', $result['content'][0]['text']);
    }

    public function testAgentOfCustomerWithoutRoleToCreateCartIsToldThatAccountDoesNotHaveThisRight(): void
    {
        $catalogUser = $this->customerUserFacade->findCustomerUserByEmailAndDomain(CompanyDataFixture::B2B_COMPANY_CATALOG_USER_EMAIL, $this->domain->getId());
        $this->assertNotNull($catalogUser);
        $this->connectAgent($catalogUser);
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);

        $result = $this->callTool('add_to_cart', ['productUuid' => $product->getUuid(), 'quantity' => 1]);

        $this->assertTrue($result['isError']);
        $this->assertStringContainsString('The account of the customer does not have this right in the e-shop.', $result['content'][0]['text']);
    }
}
