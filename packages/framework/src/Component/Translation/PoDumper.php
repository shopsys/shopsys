<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Translation;

use JMS\TranslationBundle\Model\FileSource;
use JMS\TranslationBundle\Model\Message;
use JMS\TranslationBundle\Model\MessageCatalogue;
use JMS\TranslationBundle\Translation\Dumper\DumperInterface;
use Override;
use Symfony\Component\Filesystem\Path;

class PoDumper implements DumperInterface
{
    public function __construct(
        protected readonly string $projectDir,
    ) {
    }

    /**
     * @param string $domain
     */
    #[Override]
    public function dump(MessageCatalogue $catalogue, $domain = Translator::DEFAULT_TRANSLATION_DOMAIN): string
    {
        $output = 'msgid ""' . "\n";
        $output .= 'msgstr ""' . "\n";
        $output .= '"Content-Type: text/plain; charset=UTF-8\n"' . "\n";
        $output .= '"Content-Transfer-Encoding: 8bit\n"' . "\n";
        $output .= '"Language: ' . $catalogue->getLocale() . '\n"' . "\n";

        $messages = $catalogue->getDomain($domain)->all();
        $sortedMessages = $this->sortMessagesByMessageId($messages);

        foreach ($sortedMessages as $message) {
            $output .= "\n";

            foreach ($this->getReferences($message) as $reference) {
                $output .= sprintf('#: %s' . "\n", $reference);
            }

            if (preg_match(Translator::CONTEXT_PATTERN, $message->getId(), $matches) === 1) {
                $output .= sprintf('msgctxt "%s"' . "\n", $this->escape($matches[2]));
                $output .= sprintf('msgid "%s"' . "\n", $this->escape($matches[1]));
            } else {
                $output .= sprintf('msgid "%s"' . "\n", $this->escape($message->getId()));
            }

            if ($message->isNew()) {
                $output .= 'msgstr ""' . "\n";
            } else {
                $output .= sprintf('msgstr "%s"' . "\n", $this->escape($message->getLocaleString()));
            }
        }

        return $output;
    }

    /**
     * @return string[]
     */
    protected function getReferences(Message $message): array
    {
        $references = [];

        foreach ($message->getSources() as $source) {
            if ($source instanceof FileSource) {
                $references[] = $this->getPathRelativeToPackageRoot($source->getPath());
            }
        }

        $references = array_unique($references);
        sort($references, SORT_STRING);

        return $references;
    }

    protected function getPathRelativeToPackageRoot(string $path): string
    {
        $relativePath = Path::makeRelative($path, $this->projectDir);
        $relativePath = preg_replace('~^(\.\./)+~', '', $relativePath);

        return preg_replace('~^packages/[^/]+/~', '', $relativePath);
    }

    protected function escape(string $str): string
    {
        return addcslashes($str, "\0..\37\42\134");
    }

    /**
     * @param \JMS\TranslationBundle\Model\Message[] $messages
     * @return \JMS\TranslationBundle\Model\Message[]
     */
    protected function sortMessagesByMessageId(array $messages): array
    {
        usort($messages, function (Message $messageA, Message $messageB) {
            return strcmp($messageA->getId(), $messageB->getId());
        });

        return $messages;
    }
}
