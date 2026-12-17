<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Faq;

class FaqItemData
{
    /**
     * @var int
     */
    public $domainId;

    /**
     * @var string|null
     */
    public $question;

    /**
     * @var string|null
     */
    public $answer;

    /**
     * @var bool
     */
    public $hidden = false;
}
