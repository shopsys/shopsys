<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SearchSynonym\Import;

use Shopsys\FrameworkBundle\Component\Enum\AbstractEnum;

class SearchSynonymGroupImportModeEnum extends AbstractEnum
{
    public const string SMART_UPDATE = 'smartUpdate';
    public const string REPLACE_ALL = 'replaceAll';

    /**
     * @return array<string, string>
     */
    public function getAllIndexedByTranslations(): array
    {
        return [
            t('Smart update') => self::SMART_UPDATE,
            t('Replace all') => self::REPLACE_ALL,
        ];
    }
}
