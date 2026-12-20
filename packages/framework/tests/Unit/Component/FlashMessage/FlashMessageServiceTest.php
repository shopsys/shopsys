<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Component\FlashMessage;

use Override;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Component\FlashMessage\FlashMessage;
use Shopsys\FrameworkBundle\Component\FlashMessage\FlashMessageService;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\HttpFoundation\Session\Session;
use Symfony\Component\HttpFoundation\Session\Storage\MockArraySessionStorage;
use Twig\Environment;
use Twig\Loader\ArrayLoader;

class FlashMessageServiceTest extends TestCase
{
    private const string XSS_PAYLOAD = '<img src=x onerror="alert(1)">';
    private const string ESCAPED_XSS_PAYLOAD = '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;';

    private FlashMessageService $flashMessageService;

    #[Override]
    protected function setUp(): void
    {
        $request = new Request();
        $request->setSession(new Session(new MockArraySessionStorage()));

        $requestStack = new RequestStack();
        $requestStack->push($request);

        $this->flashMessageService = new FlashMessageService($requestStack, new Environment(new ArrayLoader()));
    }

    /**
     * @return iterable<string, array{type: string, addMethod: string}>
     */
    public static function getPlainFlashMethodsData(): iterable
    {
        yield 'success' => [
            'type' => FlashMessage::KEY_SUCCESS,
            'addMethod' => 'addSuccessFlash',
        ];

        yield 'error' => [
            'type' => FlashMessage::KEY_ERROR,
            'addMethod' => 'addErrorFlash',
        ];

        yield 'info' => [
            'type' => FlashMessage::KEY_INFO,
            'addMethod' => 'addInfoFlash',
        ];

        yield 'warning' => [
            'type' => FlashMessage::KEY_WARNING,
            'addMethod' => 'addWarningFlash',
        ];
    }

    #[DataProvider('getPlainFlashMethodsData')]
    public function testPlainFlashMessageIsEscaped(string $type, string $addMethod): void
    {
        $this->flashMessageService->{$addMethod}('Name "' . self::XSS_PAYLOAD . '" is invalid');

        $this->assertEquals(
            [new FlashMessage($type, 'Name &quot;' . self::ESCAPED_XSS_PAYLOAD . '&quot; is invalid')],
            $this->flashMessageService->getAllMessages(),
        );
    }

    /**
     * @return iterable<string, array{type: string, addMethod: string}>
     */
    public static function getTwigFlashMethodsData(): iterable
    {
        yield 'success' => ['type' => FlashMessage::KEY_SUCCESS, 'addMethod' => 'addSuccessFlashTwig'];

        yield 'error' => ['type' => FlashMessage::KEY_ERROR, 'addMethod' => 'addErrorFlashTwig'];

        yield 'info' => ['type' => FlashMessage::KEY_INFO, 'addMethod' => 'addInfoFlashTwig'];

        yield 'warning' => ['type' => FlashMessage::KEY_WARNING, 'addMethod' => 'addWarningFlashTwig'];
    }

    #[DataProvider('getTwigFlashMethodsData')]
    public function testTwigFlashMessageKeepsTemplateMarkupAndEscapesParameters(string $type, string $addMethod): void
    {
        $this->flashMessageService->{$addMethod}('Item <strong>{{ name }}</strong> deleted', ['name' => self::XSS_PAYLOAD]);

        $this->assertEquals(
            [new FlashMessage($type, 'Item <strong>' . self::ESCAPED_XSS_PAYLOAD . '</strong> deleted')],
            $this->flashMessageService->getAllMessages(),
        );
    }

    /**
     * @return iterable<string, array{type: string, addMethod: string, addTwigMethod: string}>
     */
    public static function getPersistentFlashMethodsData(): iterable
    {
        yield 'success' => [
            'type' => FlashMessage::KEY_SUCCESS,
            'addMethod' => 'addSuccessFlash',
            'addTwigMethod' => 'addSuccessFlashTwig',
        ];

        yield 'info' => [
            'type' => FlashMessage::KEY_INFO,
            'addMethod' => 'addInfoFlash',
            'addTwigMethod' => 'addInfoFlashTwig',
        ];

        yield 'warning' => [
            'type' => FlashMessage::KEY_WARNING,
            'addMethod' => 'addWarningFlash',
            'addTwigMethod' => 'addWarningFlashTwig',
        ];
    }

    #[DataProvider('getPersistentFlashMethodsData')]
    public function testPersistentFlashMessageKeepsEscapingAndFollowsThePlainOnes(
        string $type,
        string $addMethod,
        string $addTwigMethod,
    ): void {
        $this->flashMessageService->{$addMethod}('Persistent', true);
        $this->flashMessageService->{$addTwigMethod}('Item <strong>{{ name }}</strong>', ['name' => self::XSS_PAYLOAD], true);
        $this->flashMessageService->{$addMethod}('Plain');

        $this->assertEquals(
            [
                new FlashMessage($type, 'Plain'),
                new FlashMessage($type, 'Persistent', true),
                new FlashMessage($type, 'Item <strong>' . self::ESCAPED_XSS_PAYLOAD . '</strong>', true),
            ],
            $this->flashMessageService->getAllMessages(),
        );
        $this->assertSame([], $this->flashMessageService->getAllMessages());
    }

    public function testMessagesAreOrderedByType(): void
    {
        $this->flashMessageService->addWarningFlash('Warning');
        $this->flashMessageService->addSuccessFlash('Success');
        $this->flashMessageService->addErrorFlash('Error');
        $this->flashMessageService->addInfoFlash('Info');

        $this->assertEquals(
            [
                new FlashMessage(FlashMessage::KEY_ERROR, 'Error'),
                new FlashMessage(FlashMessage::KEY_INFO, 'Info'),
                new FlashMessage(FlashMessage::KEY_SUCCESS, 'Success'),
                new FlashMessage(FlashMessage::KEY_WARNING, 'Warning'),
            ],
            $this->flashMessageService->getAllMessages(),
        );
    }

    public function testErrorMessagesAreReturnedAsStrings(): void
    {
        $this->flashMessageService->addErrorFlash('Error');

        $this->assertTrue($this->flashMessageService->hasErrorMessages());
        $this->assertSame(['Error'], $this->flashMessageService->getErrorMessages());
    }

    public function testFlashMessageBagWithPersistentMessageOnlyIsNotEmpty(): void
    {
        $this->assertTrue($this->flashMessageService->isFlashMessageBagEmpty());

        $this->flashMessageService->addWarningFlash('Persistent', true);

        $this->assertFalse($this->flashMessageService->isFlashMessageBagEmpty());
    }
}
