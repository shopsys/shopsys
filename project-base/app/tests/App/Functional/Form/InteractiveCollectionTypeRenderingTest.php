<?php

declare(strict_types=1);

namespace Tests\App\Functional\Form;

use DOMDocument;
use DOMXPath;
use Override;
use Shopsys\FrameworkBundle\Form\InteractiveCollectionType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormFactoryInterface;
use Tests\App\Test\FunctionalTestCase;
use Twig\Environment;

final class InteractiveCollectionTypeRenderingTest extends FunctionalTestCase
{
    private const string XPATH_ENTRY = '//*[@data-interactive-collection-target="entry"]';
    private const string XPATH_DRAG_HANDLE = '//*[@data-interactive-collection-handle]';
    private const string XPATH_SORTABLE_COLLECTION = '//*[@data-interactive-collection-sortable-value="true"]';
    private const string XPATH_PROTOTYPE_ATTRIBUTE = '//@data-interactive-collection-prototype-value';

    /**
     * @inject
     */
    private Environment $twig;

    /**
     * @inject
     */
    private FormFactoryInterface $formFactory;

    #[Override]
    protected function setUp(): void
    {
        parent::setUp();

        $this->createRequest();
    }

    public function testSortableCollectionRendersDragHandleForEveryEntry(): void
    {
        $xpath = $this->renderCollection(['sortable' => true]);

        $this->assertCount(1, $xpath->query(self::XPATH_SORTABLE_COLLECTION));
        $this->assertCount(2, $xpath->query(self::XPATH_ENTRY . self::XPATH_DRAG_HANDLE));
        $this->assertStringContainsString('data-interactive-collection-handle', $this->getPrototypeHtml($xpath));
    }

    public function testCollectionIsNotSortableByDefault(): void
    {
        $xpath = $this->renderCollection([]);

        $this->assertCount(2, $xpath->query(self::XPATH_ENTRY));
        $this->assertCount(0, $xpath->query(self::XPATH_SORTABLE_COLLECTION));
        $this->assertCount(0, $xpath->query(self::XPATH_DRAG_HANDLE));
        $this->assertStringNotContainsString('data-interactive-collection-handle', $this->getPrototypeHtml($xpath));
    }

    public function testDisabledSortableCollectionCannotBeReordered(): void
    {
        $xpath = $this->renderCollection(['sortable' => true, 'disabled' => true]);

        $this->assertCount(2, $xpath->query(self::XPATH_ENTRY));
        $this->assertCount(0, $xpath->query(self::XPATH_SORTABLE_COLLECTION));
        $this->assertCount(0, $xpath->query(self::XPATH_DRAG_HANDLE));
    }

    /**
     * @param array<string, bool> $options
     */
    private function renderCollection(array $options): DOMXPath
    {
        $form = $this->formFactory->createBuilder(data: ['items' => ['first', 'second']])
            ->add('items', InteractiveCollectionType::class, ['entry_type' => TextType::class, ...$options])
            ->getForm();
        $html = $this->twig
            ->createTemplate('{{ form_widget(form.items) }}')
            ->render(['form' => $form->createView()]);

        $dom = new DOMDocument();
        $dom->loadHTML($html, LIBXML_NOERROR | LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);

        return new DOMXPath($dom);
    }

    private function getPrototypeHtml(DOMXPath $xpath): string
    {
        return $xpath->evaluate('string(' . self::XPATH_PROTOTYPE_ATTRIBUTE . ')');
    }
}
