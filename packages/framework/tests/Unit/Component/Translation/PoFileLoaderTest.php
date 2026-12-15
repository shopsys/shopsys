<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Component\Translation;

use JMS\TranslationBundle\Model\FileSource;
use JMS\TranslationBundle\Model\Message;
use JMS\TranslationBundle\Model\MessageCatalogue;
use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Component\Translation\PoDumper;
use Shopsys\FrameworkBundle\Component\Translation\PoFileLoader;

class PoFileLoaderTest extends TestCase
{
    protected const string FIXTURE_PATH = __DIR__ . '/Resources/poFileLoader.po';

    public function testLoadAppendsMsgctxtToMsgidAsContext(): void
    {
        $catalogue = (new PoFileLoader())->load(static::FIXTURE_PATH, 'cs');

        $this->assertSame(
            [
                'Search' => 'Vyhledávání',
                'Search [verb]' => 'Hledat',
                'Approved [article status]' => 'Schválený',
                'New [adjective]' => 'Nový',
            ],
            $catalogue->all('messages'),
        );
    }

    public function testDumpedCatalogueLoadsBackWithTheSameMessages(): void
    {
        $referencedMessage = $this->createTranslatedMessage('Cart', 'Košík');
        $referencedMessage->addSource(new FileSource('/var/www/html/packages/framework/src/Model/Cart/CartFacade.php', 30));

        $catalogue = new MessageCatalogue();
        $catalogue->setLocale('cs');
        $catalogue->add($this->createTranslatedMessage('Search [verb]', 'Hledat'));
        $catalogue->add($this->createTranslatedMessage('Search', 'Vyhledávání'));
        $catalogue->add($this->createTranslatedMessage('Size [M]', 'Velikost [M]'));
        $catalogue->add(new Message('Approved [article status]'));
        $catalogue->add($referencedMessage);

        $dump = (new PoDumper('/var/www/html/project-base/app'))->dump($catalogue);
        $filePath = sys_get_temp_dir() . '/' . uniqid('po-file-loader-test-', true) . '.cs.po';
        file_put_contents($filePath, $dump);

        try {
            $poFileLoader = new PoFileLoader();
            $loadedMessages = $poFileLoader->load($filePath, 'cs')->all('messages');
            $loadedMessagesIncludingEmpty = $poFileLoader->loadIncludingEmpty($filePath, 'cs')->all('messages');
        } finally {
            unlink($filePath);
        }

        $this->assertSame(
            [
                'Cart' => 'Košík',
                'Search' => 'Vyhledávání',
                'Search [verb]' => 'Hledat',
                'Size [M]' => 'Velikost [M]',
            ],
            $loadedMessages,
        );
        $this->assertSame(
            [
                'Approved [article status]' => '',
                'Cart' => 'Košík',
                'Search' => 'Vyhledávání',
                'Search [verb]' => 'Hledat',
                'Size [M]' => 'Velikost [M]',
            ],
            $loadedMessagesIncludingEmpty,
        );
    }

    private function createTranslatedMessage(string $id, string $translation): Message
    {
        $message = new Message($id);
        $message->setNew(false);
        $message->setLocaleString($translation);

        return $message;
    }
}
