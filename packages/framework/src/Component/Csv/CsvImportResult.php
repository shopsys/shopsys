<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Csv;

/**
 * Errors mean that nothing was imported, warnings report the skipped lines of an otherwise successful import
 */
class CsvImportResult
{
    /**
     * @var string[]
     */
    protected array $errors = [];

    /**
     * @var string[]
     */
    protected array $warnings = [];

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

    public function hasWarnings(): bool
    {
        return $this->warnings !== [];
    }

    public function formatMessage(int $line, string $message): string
    {
        return t('Line:') . '#' . $line . ': ' . $message;
    }
}
