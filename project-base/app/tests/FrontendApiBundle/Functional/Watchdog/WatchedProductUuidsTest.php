<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\Watchdog;

use App\DataFixtures\Demo\ProductDataFixture;
use Shopsys\FrameworkBundle\Model\Watchdog\WatchdogDataFactory;
use Shopsys\FrameworkBundle\Model\Watchdog\WatchdogFacade;
use Symfony\Component\Clock\DatePoint;
use Tests\FrontendApiBundle\Test\GraphQlWithLoginTestCase;

class WatchedProductUuidsTest extends GraphQlWithLoginTestCase
{
    /**
     * @inject
     */
    private WatchdogDataFactory $watchdogDataFactory;

    /**
     * @inject
     */
    private WatchdogFacade $watchdogFacade;

    public function testOnlyActiveWatchdogsForCurrentEmailAndDomainAreReturned(): void
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1');
        $watchdogData = $this->watchdogDataFactory->createByDomainId($this->domain->getId());
        $watchdogData->email = mb_strtoupper(self::DEFAULT_USER_EMAIL);
        $watchdogData->product = $product;
        $this->watchdogFacade->create($watchdogData);

        $watchdogData->product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '3');
        $watchdogData->email = 'other@example.com';
        $this->watchdogFacade->create($watchdogData);

        $watchdogData->email = self::DEFAULT_USER_EMAIL;
        $watchdogData->domainId = 2;
        $this->watchdogFacade->create($watchdogData);

        $watchdogData->domainId = $this->domain->getId();
        $watchdogData->validUntil = new DatePoint('-1 day');
        $this->watchdogFacade->create($watchdogData);

        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/WatchedProductUuidsQuery.graphql');
        $data = $this->getResponseDataForGraphQlType($response, 'currentCustomerUser');

        $this->assertSame([$product->getUuid()], $data['watchedProductUuids']);
    }
}
