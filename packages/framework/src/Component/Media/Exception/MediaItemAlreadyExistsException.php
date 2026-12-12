<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Media\Exception;

use Exception;

class MediaItemAlreadyExistsException extends Exception
{
    public function __construct(
        protected readonly string $suggestedName,
    ) {
        parent::__construct(sprintf('Media item already exists, a free name is "%s".', $suggestedName));
    }

    public function getSuggestedName(): string
    {
        return $this->suggestedName;
    }
}
