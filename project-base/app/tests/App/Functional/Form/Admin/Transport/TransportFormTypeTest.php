<?php

declare(strict_types=1);

namespace Tests\App\Functional\Form\Admin\Transport;

use App\DataFixtures\Demo\AdministratorDataFixture;
use App\DataFixtures\Demo\TransportDataFixture;
use App\Model\Administrator\Administrator;
use App\Model\Transport\Transport;
use PHPUnit\Framework\Attributes\DataProvider;
use Shopsys\FrameworkBundle\Form\Admin\Transport\TransportFormType;
use Shopsys\FrameworkBundle\Model\Transport\TransportDataFactory;
use Symfony\Component\Form\FormFactoryInterface;
use Symfony\Component\Security\Core\Authentication\Token\Storage\TokenStorageInterface;
use Symfony\Component\Security\Core\Authentication\Token\UsernamePasswordToken;
use Tests\App\Test\FunctionalTestCase;

final class TransportFormTypeTest extends FunctionalTestCase
{
    /**
     * @inject
     */
    private FormFactoryInterface $formFactory;

    /**
     * @inject
     */
    private TransportDataFactory $transportDataFactory;

    /**
     * @inject
     */
    private TokenStorageInterface $tokenStorage;

    #[DataProvider('deliveryGroupDataProvider')]
    public function testDeliveryGroupVisibility(?string $transportReference, bool $expectedVisibility): void
    {
        $this->createRequest();
        $administrator = $this->getReference(AdministratorDataFixture::SUPERADMINISTRATOR, Administrator::class);
        $this->tokenStorage->setToken(new UsernamePasswordToken($administrator, 'administration', $administrator->getRoles()));
        $transport = $transportReference === null ? null : $this->getReference($transportReference, Transport::class);
        $transportData = $transport === null
            ? $this->transportDataFactory->create()
            : $this->transportDataFactory->createFromTransport($transport);

        $form = $this->formFactory->create(TransportFormType::class, $transportData, ['transport' => $transport]);

        self::assertSame($expectedVisibility, $form->has('delivery'));
    }

    /**
     * @return iterable<string, array{string|null, bool}>
     */
    public static function deliveryGroupDataProvider(): iterable
    {
        yield 'email' => [TransportDataFixture::TRANSPORT_EMAIL, false];

        yield 'carrier' => [TransportDataFixture::TRANSPORT_PPL, true];

        yield 'personal pickup' => [TransportDataFixture::TRANSPORT_PERSONAL, true];

        yield 'new transport' => [null, true];
    }
}
