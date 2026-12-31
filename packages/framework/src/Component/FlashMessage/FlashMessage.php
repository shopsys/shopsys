<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\FlashMessage;

class FlashMessage
{
    public const KEY_ERROR = 'error';

    public const KEY_INFO = 'info';

    public const KEY_SUCCESS = 'success';

    public const KEY_WARNING = 'warning';

    /**
     * @param string $type one of the KEY_* constants
     */
    public function __construct(
        public readonly string $type,
        public readonly string $message,
        public readonly bool $persistent = false,
    ) {
    }
}
