<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\PriceList;

use Shopsys\FrameworkBundle\Component\Csv\CsvImportResult;

class ImportPriceListResult extends CsvImportResult
{
    protected int $importedCount = 0;

    protected int $priceListId;

    protected string $priceListName;

    public function getImportedCount(): int
    {
        return $this->importedCount;
    }

    public function increaseSuccessfulCount(): void
    {
        $this->importedCount++;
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
