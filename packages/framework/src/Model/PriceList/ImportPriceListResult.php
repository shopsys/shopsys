<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\PriceList;

use Shopsys\FrameworkBundle\Component\Csv\CsvImportResult;

class ImportPriceListResult extends CsvImportResult
{
    /**
     * @var string[]
     */
    protected array $warnings = [];

    protected int $importedCount = 0;

    protected int $priceListId;

    protected string $priceListName;

    public function addWarning(int $line, string $warning): void
    {
        $this->warnings[] = $this->formatMessage($line, $warning);
    }

    /**
     * @return string[]
     */
    public function getWarnings(): array
    {
        return $this->warnings;
    }

    public function getImportedCount(): int
    {
        return $this->importedCount;
    }

    public function increaseSuccessfulCount(): void
    {
        $this->importedCount++;
    }

    public function hasWarnings(): bool
    {
        return count($this->warnings) > 0;
    }

    public function setPriceListInfo(PriceList $priceList): void
    {
        $this->priceListId = $priceList->getId();
        $this->priceListName = $priceList->getName();
    }

    public function getPriceListId(): int
    {
        return $this->priceListId;
    }

    public function getPriceListName(): string
    {
        return $this->priceListName;
    }
}
