<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Csv;

class CsvImportResult
{
    /**
     * @var string[]
     */
    protected array $errors = [];

    public function addError(int $line, string $error): void
    {
        $this->errors[] = $this->formatMessage($line, $error);
    }

    /**
     * @return string[]
     */
    public function getErrors(): array
    {
        return $this->errors;
    }

    public function hasErrors(): bool
    {
        return $this->errors !== [];
    }

    public function formatMessage(int $line, string $message): string
    {
        return t('Line:') . '#' . $line . ': ' . $message;
    }
}
