<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Component\Translation;

use JMS\TranslationBundle\Model\FileSource;
use JMS\TranslationBundle\Model\Message;
use JMS\TranslationBundle\Model\MessageCatalogue;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Component\Translation\PoDumper;

class PoDumperTest extends TestCase
{
    private const string PROJECT_DIR = '/var/www/html/project-base/app';

    public function testDump(): void
    {
        $source = new FileSource('filepath', 10, 20);

        $message = new Message('message id');
        $message->setNew(false);
        $message->setMeaning('meaning');
        $message->setLocaleString('locale string');
        $message->setDesc('desc');
        $message->addSource($source);

        $catalogue = new MessageCatalogue();
        $catalogue->setLocale('en');
        $catalogue->add($message);

        $poDumper = new PoDumper(self::PROJECT_DIR);

        $dump = $poDumper->dump($catalogue);
        $expectedDump = file_get_contents(__DIR__ . '/Resources/dump.po');

        $this->assertEquals($expectedDump, $dump);
    }

    /**
     * @return iterable<string, array{sourcePath: string, expectedReference: string}>
     */
    public static function sourcePathProvider(): iterable
    {
        yield 'absolute path in a package' => [
            'sourcePath' => '/var/www/html/packages/framework/src/Model/Product/ProductFacade.php',
            'expectedReference' => 'src/Model/Product/ProductFacade.php',
        ];

        yield 'absolute path in the project' => [
            'sourcePath' => '/var/www/html/project-base/app/src/Controller/Front/CartController.php',
            'expectedReference' => 'src/Controller/Front/CartController.php',
        ];

        yield 'path from the JMS file source factory relative to the project with a leading slash' => [
            'sourcePath' => '/../../packages/administration/templates/crud/list.html.twig',
            'expectedReference' => 'templates/crud/list.html.twig',
        ];

        yield 'project path from the JMS file source factory' => [
            'sourcePath' => '/templates/Front/Content/Cart/index.html.twig',
            'expectedReference' => 'templates/Front/Content/Cart/index.html.twig',
        ];

        yield 'relative path from the JavaScript translations dump' => [
            'sourcePath' => '../../packages/framework/assets/js/admin/validation/validation.js',
            'expectedReference' => 'assets/js/admin/validation/validation.js',
        ];
    }

    #[DataProvider('sourcePathProvider')]
    public function testDumpWritesReferenceRelativeToPackageRootWithoutLine(
        string $sourcePath,
        string $expectedReference,
    ): void {
        $message = $this->createTranslatedMessage('Cart', 'Košík');
        $message->addSource(new FileSource($sourcePath, 42));

        $dump = $this->dumpMessages([$message]);

        $this->assertSame(
            $this->getExpectedDump('#: ' . $expectedReference . "\n" . 'msgid "Cart"' . "\n" . 'msgstr "Košík"' . "\n"),
            $dump,
        );
    }

    public function testDumpWritesEachReferenceOnceSorted(): void
    {
        $message = $this->createTranslatedMessage('Cart', 'Košík');
        $message->addSource(new FileSource('/var/www/html/packages/framework/src/Model/Cart/CartFacade.php', 30));
        $message->addSource(new FileSource('/var/www/html/packages/framework/src/Controller/Admin/CartController.php', 12));
        $message->addSource(new FileSource('/var/www/html/packages/framework/src/Model/Cart/CartFacade.php', 85));

        $dump = $this->dumpMessages([$message]);

        $this->assertSame(
            $this->getExpectedDump(
                '#: src/Controller/Admin/CartController.php' . "\n"
                . '#: src/Model/Cart/CartFacade.php' . "\n"
                . 'msgid "Cart"' . "\n"
                . 'msgstr "Košík"' . "\n",
            ),
            $dump,
        );
    }

    public function testDumpWritesContextAsMsgctxt(): void
    {
        $baseMessage = $this->createTranslatedMessage('Search', 'Vyhledávání');
        $contextMessage = $this->createTranslatedMessage('Search [verb]', 'Hledat');
        $newContextMessage = new Message('Approved [article status]');

        $dump = $this->dumpMessages([$newContextMessage, $contextMessage, $baseMessage]);

        $this->assertSame(
            $this->getExpectedDump(
                'msgctxt "article status"' . "\n"
                . 'msgid "Approved"' . "\n"
                . 'msgstr ""' . "\n"
                . "\n"
                . 'msgid "Search"' . "\n"
                . 'msgstr "Vyhledávání"' . "\n"
                . "\n"
                . 'msgctxt "verb"' . "\n"
                . 'msgid "Search"' . "\n"
                . 'msgstr "Hledat"' . "\n",
            ),
            $dump,
        );
    }

    public function testDumpKeepsUppercaseBracketInMsgid(): void
    {
        $message = $this->createTranslatedMessage('Size [M]', 'Velikost [M]');

        $dump = $this->dumpMessages([$message]);

        $this->assertSame(
            $this->getExpectedDump('msgid "Size [M]"' . "\n" . 'msgstr "Velikost [M]"' . "\n"),
            $dump,
        );
    }

    private function createTranslatedMessage(string $id, string $translation): Message
    {
        $message = new Message($id);
        $message->setNew(false);
        $message->setLocaleString($translation);

        return $message;
    }

    /**
     * @param \JMS\TranslationBundle\Model\Message[] $messages
     */
    private function dumpMessages(array $messages): string
    {
        $catalogue = new MessageCatalogue();
        $catalogue->setLocale('cs');

        foreach ($messages as $message) {
            $catalogue->add($message);
        }

        $poDumper = new PoDumper(self::PROJECT_DIR);

        return $poDumper->dump($catalogue);
    }

    private function getExpectedDump(string $entries): string
    {
        return 'msgid ""' . "\n"
            . 'msgstr ""' . "\n"
            . '"Content-Type: text/plain; charset=UTF-8\n"' . "\n"
            . '"Content-Transfer-Encoding: 8bit\n"' . "\n"
            . '"Language: cs\n"' . "\n"
            . "\n"
            . $entries;
    }
}
