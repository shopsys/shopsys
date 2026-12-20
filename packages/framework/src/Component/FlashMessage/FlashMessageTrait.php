<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\FlashMessage;

/**
 * The meaning of the `$persistent` parameter is described at {@see \Shopsys\FrameworkBundle\Component\FlashMessage\FlashMessageService}
 *
 * @property \Shopsys\FrameworkBundle\Component\FlashMessage\FlashMessageService $flashMessageService
 */
trait FlashMessageTrait
{
    public function addSuccessFlashTwig(string $template, array $parameters = [], bool $persistent = false): void
    {
        $this->flashMessageService->addSuccessFlashTwig($template, $parameters, $persistent);
    }

    public function addErrorFlashTwig(string $template, array $parameters = []): void
    {
        $this->flashMessageService->addErrorFlashTwig($template, $parameters);
    }

    public function addInfoFlashTwig(string $template, array $parameters = [], bool $persistent = false): void
    {
        $this->flashMessageService->addInfoFlashTwig($template, $parameters, $persistent);
    }

    public function addWarningFlashTwig(string $template, array $parameters = [], bool $persistent = false): void
    {
        $this->flashMessageService->addWarningFlashTwig($template, $parameters, $persistent);
    }

    public function addErrorFlash(string $message): void
    {
        $this->flashMessageService->addErrorFlash($message);
    }

    public function addInfoFlash(string $message, bool $persistent = false): void
    {
        $this->flashMessageService->addInfoFlash($message, $persistent);
    }

    public function addSuccessFlash(string $message, bool $persistent = false): void
    {
        $this->flashMessageService->addSuccessFlash($message, $persistent);
    }

    public function addWarningFlash(string $message, bool $persistent = false): void
    {
        $this->flashMessageService->addWarningFlash($message, $persistent);
    }

    public function isFlashMessageBagEmpty(): bool
    {
        return $this->flashMessageService->isFlashMessageBagEmpty();
    }

    public function hasErrorMessages(): bool
    {
        return $this->flashMessageService->hasErrorMessages();
    }

    /**
     * @return string[]
     */
    public function getErrorMessages(): array
    {
        return $this->flashMessageService->getErrorMessages();
    }
}
