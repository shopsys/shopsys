<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SearchSynonym\Import;

use Shopsys\FrameworkBundle\Component\Csv\CsvImportResult;

class SearchSynonymGroupImportResult extends CsvImportResult
{
    protected int $createdCount = 0;

    protected int $extendedCount = 0;

    public function setCounts(int $createdCount, int $extendedCount): void
    {
        $this->createdCount = $createdCount;
        $this->extendedCount = $extendedCount;
    }

    public function getCreatedCount(): int
    {
        return $this->createdCount;
    }

    public function getExtendedCount(): int
    {
        return $this->extendedCount;
    }
}
