<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SearchSynonym;

use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\ORM\Mapping as ORM;
use Override;
use Shopsys\FrameworkBundle\Component\Domain\Entity\DomainSeparatedEntityInterface;
use Shopsys\FrameworkBundle\Component\Utils\Presentable;
use Shopsys\McpAttributes\Attribute\AsMcpColumn;
use Shopsys\McpAttributes\Attribute\AsMcpTable;

#[AsMcpTable]
#[ORM\Table(name: 'search_synonym_groups')]
#[ORM\Entity]
class SearchSynonymGroup implements DomainSeparatedEntityInterface, Presentable
{
    /**
     * @var int
     */
    #[AsMcpColumn]
    #[ORM\Id]
    #[ORM\Column(type: 'integer')]
    #[ORM\GeneratedValue(strategy: 'IDENTITY')]
    protected $id;

    /**
     * @var int
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'integer')]
    protected $domainId;

    /**
     * @var \Doctrine\Common\Collections\Collection<int, \Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymPhrase>
     */
    #[ORM\OneToMany(targetEntity: SearchSynonymPhrase::class, mappedBy: 'searchSynonymGroup', cascade: ['persist'], orphanRemoval: true)]
    #[ORM\OrderBy(['id' => 'ASC'])]
    protected $phrases;

    public function __construct(SearchSynonymGroupData $searchSynonymGroupData)
    {
        $this->domainId = $searchSynonymGroupData->domainId;
        $this->phrases = new ArrayCollection();
    }

    /**
     * @return int
     */
    public function getId()
    {
        return $this->id;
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
     * @return \Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymPhrase[]
     */
    public function getPhrases()
    {
        return $this->phrases->getValues();
    }

    /**
     * @return string[]
     */
    public function getPhraseValues()
    {
        return array_map(
            static fn (SearchSynonymPhrase $searchSynonymPhrase) => $searchSynonymPhrase->getPhrase(),
            $this->getPhrases(),
        );
    }

    public function addPhrase(SearchSynonymPhrase $searchSynonymPhrase): void
    {
        $this->phrases->add($searchSynonymPhrase);
    }

    public function removePhrase(SearchSynonymPhrase $searchSynonymPhrase): void
    {
        $this->phrases->removeElement($searchSynonymPhrase);
    }

    #[Override]
    public function toHumanReadable(): string
    {
        return implode(', ', $this->getPhraseValues());
    }
}
