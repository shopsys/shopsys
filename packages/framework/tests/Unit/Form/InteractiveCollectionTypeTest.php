<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Form;

use Override;
use Shopsys\FrameworkBundle\Form\CollectionTypeExtension;
use Shopsys\FrameworkBundle\Form\InteractiveCollectionType;
use Symfony\Component\EventDispatcher\EventDispatcherInterface;
use Symfony\Component\Form\Extension\Core\Type\CollectionType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\PreloadedExtension;
use Symfony\Component\Form\Test\TypeTestCase;
use Tests\FrameworkBundle\Test\SetTranslatorTrait;

class InteractiveCollectionTypeTest extends TypeTestCase
{
    use SetTranslatorTrait;

    public function testSortableCollectionReturnsEntriesInSubmittedOrder(): void
    {
        $form = $this->factory->create(InteractiveCollectionType::class, ['first', 'second', 'third'], [
            'entry_type' => TextType::class,
            'sortable' => true,
        ]);

        $form->submit([2 => 'third', 5 => 'added', 0 => 'first']);

        $this->assertSame(['third', 'added', 'first'], $form->getData());
    }

    public function testCollectionIsNotReorderedByDefault(): void
    {
        $form = $this->factory->create(InteractiveCollectionType::class, ['first', 'second', 'third'], [
            'entry_type' => TextType::class,
        ]);

        $form->submit([2 => 'third', 5 => 'added', 0 => 'first']);

        $this->assertSame([0 => 'first', 2 => 'third', 5 => 'added'], $form->getData());
    }

    #[Override]
    protected function setUp(): void
    {
        $this->dispatcher = $this->createStub(EventDispatcherInterface::class);

        $this->setTranslator();

        parent::setUp();
    }

    #[Override]
    protected function getExtensions(): array
    {
        return [
            new PreloadedExtension([], [CollectionType::class => [new CollectionTypeExtension()]]),
        ];
    }
}
