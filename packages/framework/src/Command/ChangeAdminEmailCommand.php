<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Command;

use Override;
use Shopsys\FrameworkBundle\Model\Administrator\AdministratorDataFactory;
use Shopsys\FrameworkBundle\Model\Administrator\AdministratorFacade;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\Validator\Constraints\Email;
use Symfony\Component\Validator\Constraints\NotBlank;
use Symfony\Component\Validator\Validator\ValidatorInterface;

#[AsCommand(
    name: 'shopsys:administrator:change-email',
    description: 'Set new email for administrator.',
)]
class ChangeAdminEmailCommand extends Command
{
    protected const string ARG_USERNAME = 'username';
    protected const string ARG_EMAIL = 'email';

    public function __construct(
        protected readonly AdministratorFacade $administratorFacade,
        protected readonly AdministratorDataFactory $administratorDataFactory,
        protected readonly ValidatorInterface $validator,
    ) {
        parent::__construct();
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    protected function configure(): void
    {
        $this
            ->addArgument(static::ARG_USERNAME, InputArgument::REQUIRED, 'Existing administrator username')
            ->addArgument(static::ARG_EMAIL, InputArgument::REQUIRED, 'New email');
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);

        $username = $input->getArgument(static::ARG_USERNAME);
        $email = $input->getArgument(static::ARG_EMAIL);

        $violations = $this->validator->validate($email, [new NotBlank(), new Email()]);

        if (count($violations) > 0) {
            $io->error((string)$violations->get(0)->getMessage());

            return Command::FAILURE;
        }

        $administrator = $this->administratorFacade->getByUserName($username);
        $administratorData = $this->administratorDataFactory->createFromAdministrator($administrator);
        $administratorData->email = $email;
        $this->administratorFacade->edit($administrator->getId(), $administratorData);

        $io->success(sprintf('Email for administrator "%s" was successfully changed', $username));

        return Command::SUCCESS;
    }
}
