<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Command;

use Override;
use Shopsys\FrameworkBundle\Model\Administrator\AdministratorFacade;
use Shopsys\FrameworkBundle\Model\Administrator\AdministratorTwoFactorAuthenticationFacade;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand(
    name: 'shopsys:administrator:reset-two-factor-authentication',
    description: 'Turn off two-factor authentication of administrator who lost access to the codes and log the administrator out.',
)]
class ResetAdminTwoFactorAuthenticationCommand extends Command
{
    protected const string ARG_USERNAME = 'username';

    public function __construct(
        protected readonly AdministratorFacade $administratorFacade,
        protected readonly AdministratorTwoFactorAuthenticationFacade $administratorTwoFactorAuthenticationFacade,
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
            ->addArgument(static::ARG_USERNAME, InputArgument::REQUIRED, 'Existing administrator username');
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $username = $input->getArgument(static::ARG_USERNAME);

        $this->administratorTwoFactorAuthenticationFacade->resetTwoFactorAuthentication(
            $this->administratorFacade->getByUserName($username),
        );

        $io->success(sprintf('Two-factor authentication of administrator "%s" was turned off', $username));

        return Command::SUCCESS;
    }
}
