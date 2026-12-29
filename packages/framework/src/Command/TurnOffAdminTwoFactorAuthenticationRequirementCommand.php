<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Command;

use Override;
use Shopsys\FrameworkBundle\Model\Administrator\TwoFactorAuthentication\AdministratorTwoFactorAuthenticationRequirementFacade;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand(
    name: 'shopsys:administrator:turn-off-two-factor-authentication-requirement',
    description: 'Make two-factor authentication optional for administrators again, those who use it keep it.',
)]
class TurnOffAdminTwoFactorAuthenticationRequirementCommand extends Command
{
    public function __construct(
        protected readonly AdministratorTwoFactorAuthenticationRequirementFacade $administratorTwoFactorAuthenticationRequirementFacade,
    ) {
        parent::__construct();
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);

        $this->administratorTwoFactorAuthenticationRequirementFacade->setRequiredFrom(null);

        $io->success('Two-factor authentication is optional for administrators now');

        return Command::SUCCESS;
    }
}
