<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SearchSynonym;

use Doctrine\ORM\Mapping as ORM;
use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;
use Shopsys\McpAttributes\Attribute\AsMcpColumn;
use Shopsys\McpAttributes\Attribute\AsMcpTable;

#[AsMcpTable]
#[ORM\Table(name: 'search_synonym_phrases')]
#[ORM\Entity]
class SearchSynonymPhrase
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
     * @var \Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroup
     */
    #[AsMcpColumn]
    #[ORM\ManyToOne(targetEntity: SearchSynonymGroup::class, inversedBy: 'phrases')]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    protected $searchSynonymGroup;

    /**
     * @var string
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'text')]
    protected $phrase {
        set {
            $this->phrase = ExtendedClassNameResolver::resolve(SearchSynonymPhraseHelper::class)::normalizePhrase($value);
        }
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroup $searchSynonymGroup
     * @param string $phrase
     */
    public function __construct($searchSynonymGroup, $phrase)
    {
        $this->searchSynonymGroup = $searchSynonymGroup;
        $this->phrase = $phrase;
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
    public function getPhrase()
    {
        return $this->phrase;
    }
}
