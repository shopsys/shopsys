<?php

declare(strict_types=1);

namespace Shopsys\FrontendApiBundle\Model\Error;

use Exception;
use Overblog\GraphQLBundle\Event\ErrorFormattingEvent;
use Overblog\GraphQLBundle\Event\Events;
use Override;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Throwable;

class ErrorCodeSubscriber implements EventSubscriberInterface
{
    public function onErrorFormatting(ErrorFormattingEvent $event): void
    {
        $error = $event->getError();
        $code = null;
        $userCode = null;

        $userErrorWithCode = $this->findUserErrorWithCodeInPreviousErrors($error);

        if ($userErrorWithCode !== null) {
            $userCode = $userErrorWithCode->getUserErrorCode();
            $code = $userErrorWithCode->getCode();
        }

        if ($error instanceof UserErrorWithCodeInterface) {
            $userCode = $error->getUserErrorCode();
            $code = $error->getCode();
        }

        if ($error->getMessage() === 'Access denied to this field.') {
            $userCode = 'access-denied';
            $code = 403;
        }

        if ($userCode === null && $code === null) {
            $code = 500;
        }

        $formattedError = $event->getFormattedError();

        $extensions = [];

        if ($formattedError->offsetExists('extensions')) {
            $extensions = $formattedError->offsetGet('extensions');
        }

        $extensions['userCode'] = $userCode;
        $extensions['code'] = $code;
        $formattedError->offsetSet('extensions', $extensions);
    }

    protected function findUserErrorWithCodeInPreviousErrors(
        Throwable $error,
    ): (Exception&UserErrorWithCodeInterface)|null {
        $previousError = $error->getPrevious();

        while ($previousError !== null) {
            if ($previousError instanceof Exception && $previousError instanceof UserErrorWithCodeInterface) {
                return $previousError;
            }

            $previousError = $previousError->getPrevious();
        }

        return null;
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public static function getSubscribedEvents(): array
    {
        return [
            Events::ERROR_FORMATTING => ['onErrorFormatting'],
        ];
    }
}
