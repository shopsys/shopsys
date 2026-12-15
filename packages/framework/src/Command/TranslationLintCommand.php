<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Command;

use Override;
use Shopsys\FrameworkBundle\Component\Translation\PoFileLoader;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\Finder\Finder;

#[AsCommand(
    name: 'shopsys:translation:lint',
    description: 'Checks that translation files do not translate the same message differently and keep its placeholders',
)]
class TranslationLintCommand extends Command
{
    protected const string ARG_DIRECTORIES = 'directories';
    protected const string PLACEHOLDER_PATTERN = '~%[A-Za-z_]\w*%|\{\{ ?[A-Za-z_]\w* ?\}\}~';

    public function __construct(
        protected readonly PoFileLoader $poFileLoader,
    ) {
        parent::__construct();
    }

    #[Override]
    protected function configure(): void
    {
        $this->addArgument(
            static::ARG_DIRECTORIES,
            InputArgument::REQUIRED | InputArgument::IS_ARRAY,
            'Translation directories whose .po files are checked',
        );
    }

    #[Override]
    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $translations = $this->loadTranslations($input->getArgument(static::ARG_DIRECTORIES));

        $divergentDuplicates = $this->findDivergentDuplicates($translations);
        $placeholderMismatches = $this->findPlaceholderMismatches($translations);

        if (count($divergentDuplicates) > 0) {
            $io->section('Same message translated differently in several translation directories');
            $io->listing($divergentDuplicates);
            $io->note('Use the same translation everywhere, or give the usages that need a different wording a context, e.g. "Expired [token]".');
        }

        if (count($placeholderMismatches) > 0) {
            $io->section('Translations with a placeholder that is not in the message or with unbalanced braces');
            $io->listing($placeholderMismatches);
        }

        $errorCount = count($divergentDuplicates) + count($placeholderMismatches);

        if ($errorCount > 0) {
            $io->error(sprintf('Found %d translation errors', $errorCount));

            return Command::FAILURE;
        }

        $io->success('Translations are consistent');

        return Command::SUCCESS;
    }

    /**
     * @param string[] $directories
     * @return array<string, array<string, array<string, array<string, string>>>>
     */
    protected function loadTranslations(array $directories): array
    {
        $finder = Finder::create()
            ->files()
            ->in($directories)
            ->depth(0)
            ->name('*.po')
            ->sortByName();

        $translations = [];

        foreach ($finder as $file) {
            if (preg_match('~^(.+)\.([^.]+)\.po$~', $file->getFilename(), $matches) !== 1) {
                continue;
            }

            [, $domain, $locale] = $matches;

            foreach ($this->poFileLoader->load($file, $locale, $domain)->all($domain) as $messageId => $translation) {
                $translations[$domain][$locale][$messageId][$file->getPath()] = $translation;
            }
        }

        return $translations;
    }

    /**
     * @param array<string, array<string, array<string, array<string, string>>>> $translations
     * @return string[]
     */
    protected function findDivergentDuplicates(array $translations): array
    {
        $errors = [];

        foreach ($translations as $domain => $translationsByLocale) {
            foreach ($translationsByLocale as $locale => $translationsByMessageId) {
                foreach ($translationsByMessageId as $messageId => $translationsByDirectory) {
                    if (count(array_unique($translationsByDirectory)) < 2) {
                        continue;
                    }

                    $variants = [];

                    foreach ($translationsByDirectory as $directory => $translation) {
                        $variants[] = sprintf('"%s" (%s)', $translation, $directory);
                    }

                    $errors[] = sprintf('%s.%s "%s": %s', $domain, $locale, $messageId, implode(', ', $variants));
                }
            }
        }

        return $errors;
    }

    /**
     * @param array<string, array<string, array<string, array<string, string>>>> $translations
     * @return string[]
     */
    protected function findPlaceholderMismatches(array $translations): array
    {
        $errors = [];

        foreach ($translations as $domain => $translationsByLocale) {
            foreach ($translationsByLocale as $locale => $translationsByMessageId) {
                foreach ($translationsByMessageId as $messageId => $translationsByDirectory) {
                    $messageIdPlaceholders = $this->getPlaceholders((string)$messageId);

                    foreach ($translationsByDirectory as $directory => $translation) {
                        if (
                            array_diff($this->getPlaceholders($translation), $messageIdPlaceholders) === []
                            && substr_count($translation, '{{') === substr_count($translation, '}}')
                        ) {
                            continue;
                        }

                        $errors[] = sprintf('%s.%s "%s" => "%s" (%s)', $domain, $locale, $messageId, $translation, $directory);
                    }
                }
            }
        }

        return $errors;
    }

    /**
     * @return string[]
     */
    protected function getPlaceholders(string $text): array
    {
        preg_match_all(static::PLACEHOLDER_PATTERN, $text, $matches);

        return $matches[0];
    }
}
