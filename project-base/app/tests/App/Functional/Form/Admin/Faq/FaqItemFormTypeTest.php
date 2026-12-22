<?php

declare(strict_types=1);

namespace Tests\App\Functional\Form\Admin\Faq;

use App\DataFixtures\Demo\AdministratorDataFixture;
use App\Model\Administrator\Administrator;
use Override;
use Shopsys\AdministrationBundle\Model\Faq\FaqItemCrudHandler;
use Shopsys\FrameworkBundle\Component\Domain\AdminDomainTabsFacade;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Form\Admin\Faq\FaqItemFormType;
use Symfony\Component\Form\FormFactoryInterface;
use Symfony\Component\Security\Core\Authentication\Token\Storage\TokenStorageInterface;
use Symfony\Component\Security\Core\Authentication\Token\UsernamePasswordToken;
use Tests\App\Test\TransactionFunctionalTestCase;

final class FaqItemFormTypeTest extends TransactionFunctionalTestCase
{
    /**
     * @inject
     */
    private FaqItemCrudHandler $handler;

    /**
     * @inject
     */
    private AdminDomainTabsFacade $domainTabs;

    /**
     * @inject
     */
    private FormFactoryInterface $formFactory;

    /**
     * @inject
     */
    private TokenStorageInterface $tokenStorage;

    #[Override]
    protected function setUp(): void
    {
        parent::setUp();
        $this->createRequest();
        $administrator = $this->getReference(AdministratorDataFixture::SUPERADMINISTRATOR, Administrator::class);
        $this->tokenStorage->setToken(new UsernamePasswordToken($administrator, 'administration', $administrator->getRoles()));
    }

    public function testCreateKeepsFormDomainAfterSwitchInAnotherTab(): void
    {
        $options = [
            'faq_item' => null,
            'csrf_protection' => false,
        ];

        $this->domainTabs->setSelectedDomainId(Domain::FIRST_DOMAIN_ID);
        $form = $this->formFactory->create(FaqItemFormType::class, $this->handler->createData(), $options);
        $settings = $form->get('settings');
        $submittedSettings = [];

        foreach ($settings as $field) {
            $submittedSettings[$field->getName()] = $field->getViewData();
        }
        $submittedSettings['question'] = 'Question from the first tab';
        $submittedSettings['answer'] = 'Answer from the first tab';

        $this->domainTabs->setSelectedDomainId(Domain::SECOND_DOMAIN_ID);
        $data = $this->handler->createData();
        self::assertSame(Domain::SECOND_DOMAIN_ID, $data->domainId);
        $submittedForm = $this->formFactory->create(FaqItemFormType::class, $data, $options);
        $submittedForm->submit(['settings' => $submittedSettings]);

        self::assertTrue($submittedForm->isValid(), (string)$submittedForm->getErrors(true));
        self::assertSame(Domain::FIRST_DOMAIN_ID, $this->handler->create($data)->getDomainId());
    }
}
