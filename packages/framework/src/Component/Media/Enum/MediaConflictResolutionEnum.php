<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Media\Enum;

use Shopsys\FrameworkBundle\Component\Enum\AbstractEnum;

class MediaConflictResolutionEnum extends AbstractEnum
{
    public const string ASK = 'ask';
    public const string OVERWRITE = 'overwrite';
    public const string RENAME = 'rename';
}
