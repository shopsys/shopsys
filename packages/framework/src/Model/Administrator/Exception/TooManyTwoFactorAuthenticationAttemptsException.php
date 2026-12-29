<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Administrator\Exception;

use Override;
use Symfony\Component\Security\Core\Exception\AuthenticationException;

class TooManyTwoFactorAuthenticationAttemptsException extends AuthenticationException
{
    public const string MESSAGE_KEY = 'too_many_attempts';

    #[Override]
    public function getMessageKey(): string
    {
        return self::MESSAGE_KEY;
    }
}
