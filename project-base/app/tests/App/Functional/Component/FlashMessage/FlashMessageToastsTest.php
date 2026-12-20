<?php

declare(strict_types=1);

namespace Tests\App\Functional\Component\FlashMessage;

use DOMDocument;
use DOMElement;
use DOMXPath;
use Override;
use Shopsys\FrameworkBundle\Component\FlashMessage\FlashMessage;
use Tests\App\Test\FunctionalTestCase;
use Twig\Environment;

final class FlashMessageToastsTest extends FunctionalTestCase
{
    private const string TOASTS_TEMPLATE = '@ShopsysAdministration/partial/flash_message/_toasts.html.twig';

    /**
     * @inject
     */
    private Environment $twig;

    #[Override]
    protected function setUp(): void
    {
        parent::setUp();

        $this->createRequest();
    }

    public function testOnlyPlainSuccessInfoAndWarningMessagesAreHiddenAutomatically(): void
    {
        $toasts = $this->renderToasts([
            new FlashMessage(FlashMessage::KEY_ERROR, 'error'),
            new FlashMessage(FlashMessage::KEY_INFO, 'info'),
            new FlashMessage(FlashMessage::KEY_INFO, 'persistent info', true),
            new FlashMessage(FlashMessage::KEY_SUCCESS, 'success'),
            new FlashMessage(FlashMessage::KEY_SUCCESS, 'persistent success', true),
            new FlashMessage(FlashMessage::KEY_WARNING, 'warning'),
            new FlashMessage(FlashMessage::KEY_WARNING, 'persistent warning', true),
        ]);

        $this->assertSame(
            [
                'error' => 'false',
                'info' => 'true',
                'persistent info' => 'false',
                'success' => 'true',
                'persistent success' => 'false',
                'warning' => 'true',
                'persistent warning' => 'false',
            ],
            $toasts,
        );
    }

    public function testMessagesCanBePassedAsArrays(): void
    {
        $toasts = $this->renderToasts([['type' => 'success', 'message' => 'success', 'persistent' => false]]);

        $this->assertSame(['success' => 'true'], $toasts);
    }

    /**
     * @param array<\Shopsys\FrameworkBundle\Component\FlashMessage\FlashMessage|array<string, mixed>> $messages
     * @return array<string, string> the value of data-bs-autohide indexed by the message of the toast
     */
    private function renderToasts(array $messages): array
    {
        $document = new DOMDocument();
        $document->loadHTML(
            '<?xml encoding="UTF-8">' . $this->twig->render(self::TOASTS_TEMPLATE, ['messages' => $messages]),
            LIBXML_NOERROR,
        );

        $autohideIndexedByMessage = [];

        $xpath = new DOMXPath($document);

        foreach ($xpath->query('//div[@data-bs-toggle="toast"]') as $toast) {
            $this->assertInstanceOf(DOMElement::class, $toast);

            $message = $xpath->query('.//*[contains(@class, "toast-message")]', $toast)->item(0)->textContent;
            $autohideIndexedByMessage[$message] = $toast->getAttribute('data-bs-autohide');
        }

        return $autohideIndexedByMessage;
    }
}
