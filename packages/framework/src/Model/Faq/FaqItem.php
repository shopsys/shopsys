<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Faq;

use Doctrine\ORM\Mapping as ORM;
use Gedmo\Mapping\Annotation as Gedmo;
use Override;
use Shopsys\FrameworkBundle\Component\Domain\Entity\DomainSeparatedEntityInterface;
use Shopsys\FrameworkBundle\Component\Grid\Ordering\OrderableEntityInterface;
use Shopsys\FrameworkBundle\Component\Utils\Presentable;
use Shopsys\McpAttributes\Attribute\AsMcpTable;

#[AsMcpTable(exposed: false)]
#[ORM\Table(name: 'faq_items')]
#[ORM\Entity]
class FaqItem implements OrderableEntityInterface, DomainSeparatedEntityInterface, Presentable
{
    /**
     * @var int
     */
    #[ORM\Column(type: 'integer')]
    #[ORM\Id]
    #[ORM\GeneratedValue(strategy: 'IDENTITY')]
    protected $id;

    /**
     * @var string
     */
    #[ORM\Column(type: 'text')]
    protected $question;

    /**
     * @var string
     */
    #[ORM\Column(type: 'text')]
    protected $answer;

    /**
     * @var int
     */
    #[ORM\Column(type: 'integer')]
    #[Gedmo\SortableGroup]
    protected $domainId;

    /**
     * @var int|null
     */
    #[ORM\Column(type: 'integer', nullable: true)]
    #[Gedmo\SortablePosition]
    protected $position;

    /**
     * @var bool
     */
    #[ORM\Column(type: 'boolean')]
    protected $hidden;

    public function __construct(FaqItemData $faqItemData)
    {
        $this->setData($faqItemData);
    }

    public function edit(FaqItemData $faqItemData): void
    {
        $this->setData($faqItemData);
    }

    protected function setData(FaqItemData $faqItemData): void
    {
        $this->domainId = $faqItemData->domainId;
        $this->question = $faqItemData->question;
        $this->answer = $faqItemData->answer;
        $this->hidden = $faqItemData->hidden;
    }

    /**
     * @return int
     */
    public function getId()
    {
        return $this->id;
    }

    /**
     * @return string
     */
    public function getQuestion()
    {
        return $this->question;
    }

    /**
     * @return string
     */
    public function getAnswer()
    {
        return $this->answer;
    }

    /**
     * @return int
     */
    #[Override]
    public function getDomainId()
    {
        return $this->domainId;
    }

    /**
     * @param int $position
     */
    #[Override]
    public function setPosition($position): void
    {
        $this->position = $position;
    }

    /**
     * @return bool
     */
    public function isHidden()
    {
        return $this->hidden;
    }

    #[Override]
    public function toHumanReadable(): string
    {
        return $this->getQuestion();
    }
}
