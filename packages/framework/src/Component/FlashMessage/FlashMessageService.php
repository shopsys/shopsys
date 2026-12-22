<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\FlashMessage;

use LogicException;
use Symfony\Component\HttpFoundation\Exception\SessionNotFoundException;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\HttpFoundation\Session\Session;
use Twig\Environment;
use Twig\Runtime\EscaperRuntime;

/**
 * A success, info or warning message is hidden after a few seconds, a persistent one (see the `$persistent` parameter) stays visible until it is closed.
 * An error message always stays visible, so the error methods have no `$persistent` parameter.
 */
class FlashMessageService
{
    protected const string PERSISTENT_KEY_PREFIX = 'persistent_';

    protected const array TYPES = [
        FlashMessage::KEY_ERROR,
        FlashMessage::KEY_INFO,
        FlashMessage::KEY_SUCCESS,
        FlashMessage::KEY_WARNING,
    ];

    public function __construct(
        protected readonly RequestStack $requestStack,
        protected readonly Environment $twigEnvironment,
    ) {
    }

    public function addSuccessFlashTwig(string $template, array $parameters = [], bool $persistent = false): void
    {
        $this->addFlashMessage(FlashMessage::KEY_SUCCESS, $this->renderStringTwigTemplate($template, $parameters), $persistent);
    }

    public function addErrorFlashTwig(string $template, array $parameters = []): void
    {
        $this->addFlashMessage(FlashMessage::KEY_ERROR, $this->renderStringTwigTemplate($template, $parameters));
    }

    public function addInfoFlashTwig(string $template, array $parameters = [], bool $persistent = false): void
    {
        $this->addFlashMessage(FlashMessage::KEY_INFO, $this->renderStringTwigTemplate($template, $parameters), $persistent);
    }

    public function addWarningFlashTwig(string $template, array $parameters = [], bool $persistent = false): void
    {
        $this->addFlashMessage(FlashMessage::KEY_WARNING, $this->renderStringTwigTemplate($template, $parameters), $persistent);
    }

    public function addErrorFlash(string $message): void
    {
        $this->addFlashMessage(FlashMessage::KEY_ERROR, $this->escape($message));
    }

    public function addInfoFlash(string $message, bool $persistent = false): void
    {
        $this->addFlashMessage(FlashMessage::KEY_INFO, $this->escape($message), $persistent);
    }

    public function addSuccessFlash(string $message, bool $persistent = false): void
    {
        $this->addFlashMessage(FlashMessage::KEY_SUCCESS, $this->escape($message), $persistent);
    }

    public function addWarningFlash(string $message, bool $persistent = false): void
    {
        $this->addFlashMessage(FlashMessage::KEY_WARNING, $this->escape($message), $persistent);
    }

    public function isFlashMessageBagEmpty(): bool
    {
        $flashBag = $this->getSession()->getFlashBag();

        foreach (static::TYPES as $type) {
            if ($flashBag->has($type) || $flashBag->has($this->getFlashBagKey($type, true))) {
                return false;
            }
        }

        return true;
    }

    public function hasErrorMessages(): bool
    {
        return $this->getSession()->getFlashBag()->has(FlashMessage::KEY_ERROR);
    }

    /**
     * @return string[]
     */
    public function getErrorMessages(): array
    {
        return $this->getMessages(FlashMessage::KEY_ERROR);
    }

    /**
     * @return \Shopsys\FrameworkBundle\Component\FlashMessage\FlashMessage[]
     */
    public function getAllMessages(): array
    {
        $messages = [];

        foreach (static::TYPES as $type) {
            foreach ($this->getMessages($this->getFlashBagKey($type, false)) as $message) {
                $messages[] = new FlashMessage($type, $message);
            }

            foreach ($this->getMessages($this->getFlashBagKey($type, true)) as $message) {
                $messages[] = new FlashMessage($type, $message, true);
            }
        }

        return $messages;
    }

    protected function addFlashMessage(string $type, string $message, bool $persistent = false): void
    {
        $this->getSession()->getFlashBag()->add($this->getFlashBagKey($type, $persistent), $message);
    }

    protected function getFlashBagKey(string $type, bool $persistent): string
    {
        return $persistent ? static::PERSISTENT_KEY_PREFIX . $type : $type;
    }

    protected function escape(string $value): string
    {
        return $this->twigEnvironment->getRuntime(EscaperRuntime::class)->escape($value);
    }

    protected function renderStringTwigTemplate(string $template, array $parameters = []): string
    {
        $twigTemplate = $this->twigEnvironment->createTemplate($template);

        return $twigTemplate->render($parameters);
    }

    /**
     * @return string[]
     */
    protected function getMessages(string $key): array
    {
        $flashBag = $this->getSession()->getFlashBag();
        $messages = $flashBag->get($key);

        return array_unique($messages);
    }

    protected function getSession(): Session
    {
        try {
            /** @var \Symfony\Component\HttpFoundation\Session\Session $session */
            $session = $this->requestStack->getSession();

            return $session;
        } catch (SessionNotFoundException) {
            throw new LogicException(
                'You can not work with flash messages if sessions are disabled. Enable them in "config/packages/framework.yaml".',
            );
        }
    }
}
