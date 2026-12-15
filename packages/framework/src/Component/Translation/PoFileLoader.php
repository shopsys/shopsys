<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Translation;

use Override;
use Symfony\Component\Config\Resource\FileResource;
use Symfony\Component\Finder\SplFileInfo;
use Symfony\Component\Translation\Loader\PoFileLoader as BasePoFileLoader;
use Symfony\Component\Translation\MessageCatalogue;

class PoFileLoader extends BasePoFileLoader
{
    /**
     * @param \Symfony\Component\Finder\SplFileInfo|string $resource
     */
    #[Override]
    public function load(
        mixed $resource,
        string $locale,
        string $domain = Translator::DEFAULT_TRANSLATION_DOMAIN,
    ): MessageCatalogue {
        if ($resource instanceof SplFileInfo) {
            $resource = $resource->getPathname();
        }

        $catalogue = $this->loadIncludingEmpty($resource, $locale, $domain);

        $messages = $catalogue->all($domain);

        $filteredMessages = [];

        foreach ($messages as $key => $message) {
            if ($message !== '') {
                $filteredMessages[$key] = $message;
            }
        }

        $filteredCatalogue = new MessageCatalogue($locale);
        $filteredCatalogue->add($filteredMessages, $domain);
        $filteredCatalogue->addResource(new FileResource($resource));

        return $filteredCatalogue;
    }

    public function loadIncludingEmpty(
        string $resource,
        string $locale,
        string $domain = Translator::DEFAULT_TRANSLATION_DOMAIN,
    ): MessageCatalogue {
        return parent::load($resource, $locale, $domain);
    }

    /**
     * @return array<string, string>
     */
    #[Override]
    protected function loadResource(string $resource): array
    {
        $stream = fopen($resource, 'r');

        $defaults = [
            'ids' => [],
            'translated' => null,
            'context' => null,
        ];

        $messages = [];
        $item = $defaults;
        $flags = [];

        while ($line = fgets($stream)) {
            $line = trim($line);

            if ($line === '') {
                $this->saveItem($messages, $item, $flags, $defaults);
            } elseif (str_starts_with($line, '#,')) {
                if ($item['translated'] !== null) {
                    $this->saveItem($messages, $item, $flags, $defaults);
                }
                $flags = array_map('trim', explode(',', substr($line, 2)));
            } elseif (str_starts_with($line, 'msgctxt "')) {
                if ($item['translated'] !== null) {
                    $this->saveItem($messages, $item, $flags, $defaults);
                }
                $item['context'] = substr($line, 9, -1);
            } elseif (str_starts_with($line, 'msgid "')) {
                if ($item['ids']) {
                    $this->saveItem($messages, $item, $flags, $defaults);
                }
                $item['ids']['singular'] = substr($line, 7, -1);
            } elseif (str_starts_with($line, 'msgstr "')) {
                $item['translated'] = substr($line, 8, -1);
            } elseif ($line[0] === '"') {
                $continues = isset($item['translated']) ? 'translated' : ($item['ids'] ? 'ids' : 'context');

                if (is_array($item[$continues])) {
                    end($item[$continues]);
                    $item[$continues][key($item[$continues])] .= substr($line, 1, -1);
                } else {
                    $item[$continues] .= substr($line, 1, -1);
                }
            } elseif (str_starts_with($line, 'msgid_plural "')) {
                $item['ids']['plural'] = substr($line, 14, -1);
            } elseif (str_starts_with($line, 'msgstr[')) {
                $size = strpos($line, ']');
                $item['translated'] = (array)$item['translated'];
                $item['translated'][(int)substr($line, 7, 1)] = substr($line, $size + 3, -1);
            }
        }
        $this->saveItem($messages, $item, $flags, $defaults);
        fclose($stream);

        return $messages;
    }

    /**
     * @param array<string, string> $messages
     * @param array{ids: array<string, string>, translated: string|array<int, string>|null, context: string|null} $item
     * @param string[] $flags
     * @param array{ids: array<string, string>, translated: null, context: null} $defaults
     */
    protected function saveItem(array &$messages, array &$item, array &$flags, array $defaults): void
    {
        if (!in_array('fuzzy', $flags, true)) {
            $this->addMessage($messages, $item);
        }
        $item = $defaults;
        $flags = [];
    }

    /**
     * @param array<string, string> $messages
     * @param array{ids: array<string, string>, translated: string|array<int, string>|null, context: string|null} $item
     */
    protected function addMessage(array &$messages, array $item): void
    {
        if (!isset($item['ids']['singular'][0])) {
            return;
        }

        $id = stripcslashes($item['ids']['singular']);

        if (isset($item['ids']['plural'])) {
            $id .= '|' . stripcslashes($item['ids']['plural']);
        }

        if (($item['context'] ?? '') !== '') {
            $id .= ' [' . stripcslashes($item['context']) . ']';
        }

        $translated = (array)$item['translated'];
        ksort($translated);
        end($translated);
        $count = key($translated);
        $empties = array_fill(0, $count + 1, '-');
        $translated += $empties;
        ksort($translated);

        $messages[$id] = stripcslashes(implode('|', $translated));
    }
}
