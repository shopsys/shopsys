<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Messenger;

use Override;
use Symfony\Component\Messenger\Envelope;
use Symfony\Component\Messenger\MessageBusInterface;
use Symfony\Component\Messenger\Stamp\TransportNamesStamp;

/**
 * The decorator prevents errors when transport DSN is empty
 */
class MessageBusDecorator implements MessageBusInterface
{
    public function __construct(
        protected readonly string $transportDsn,
        protected readonly MessageBusInterface $messageBus,
    ) {
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function dispatch(object $message, array $stamps = []): Envelope
    {
        if ($this->transportDsn === '') {
            $envelope = Envelope::wrap($message, $stamps);

            // Messages explicitly routed to no transport still need their local handler.
            if ($envelope->last(TransportNamesStamp::class)?->getTransportNames() !== []) {
                return $envelope;
            }
        }

        return $this->messageBus->dispatch($message, $stamps);
    }
}
