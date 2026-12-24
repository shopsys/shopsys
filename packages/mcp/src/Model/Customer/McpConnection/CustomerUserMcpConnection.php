<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Customer\McpConnection;

use DateTimeImmutable;
use Doctrine\ORM\Mapping as ORM;
use Ramsey\Uuid\Uuid;
use Shopsys\FrameworkBundle\Model\Customer\User\CustomerUser;
use Shopsys\McpAttributes\Attribute\AsMcpColumn;
use Shopsys\McpAttributes\Attribute\AsMcpTable;

#[AsMcpTable]
#[ORM\Table(name: 'customer_user_mcp_connections')]
#[ORM\Entity]
class CustomerUserMcpConnection
{
    public const int CLIENT_NAME_MAX_LENGTH = 255;

    /**
     * @var int
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'integer')]
    #[ORM\Id]
    #[ORM\GeneratedValue(strategy: 'IDENTITY')]
    protected $id;

    /**
     * @var string
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'guid', unique: true)]
    protected $uuid;

    /**
     * @var \Shopsys\FrameworkBundle\Model\Customer\User\CustomerUser
     */
    #[AsMcpColumn]
    #[ORM\JoinColumn(nullable: false, name: 'customer_user_id', referencedColumnName: 'id', onDelete: 'CASCADE')]
    #[ORM\ManyToOne(targetEntity: CustomerUser::class)]
    protected $customerUser;

    /**
     * @var string
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'string', length: 32)]
    protected $clientId;

    /**
     * @var string
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'string', length: self::CLIENT_NAME_MAX_LENGTH)]
    protected $clientName;

    /**
     * @var \DateTimeImmutable
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'datetime_immutable')]
    protected $createdAt;

    /**
     * @var string
     */
    #[AsMcpColumn(exposed: false)]
    #[ORM\Column(type: 'string', length: 32, unique: true)]
    protected $accessTokenPublicId;

    /**
     * @var string
     */
    #[AsMcpColumn(exposed: false)]
    #[ORM\Column(type: 'string', length: 64)]
    protected $accessTokenSecretHash;

    /**
     * @var \DateTimeImmutable
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'datetime_immutable')]
    protected $accessTokenExpiresAt;

    /**
     * @var string
     */
    #[AsMcpColumn(exposed: false)]
    #[ORM\Column(type: 'string', length: 32, unique: true)]
    protected $refreshTokenPublicId;

    /**
     * @var string
     */
    #[AsMcpColumn(exposed: false)]
    #[ORM\Column(type: 'string', length: 64)]
    protected $refreshTokenSecretHash;

    /**
     * @var \DateTimeImmutable
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'datetime_immutable')]
    protected $refreshTokenExpiresAt;

    /**
     * @param \Shopsys\FrameworkBundle\Model\Customer\User\CustomerUser $customerUser
     * @param string $clientId
     * @param string $clientName
     * @param \DateTimeImmutable $createdAt
     * @param \Shopsys\McpBundle\Model\Customer\McpConnection\CustomerUserMcpConnectionTokens $tokens
     */
    public function __construct($customerUser, $clientId, $clientName, $createdAt, $tokens)
    {
        $this->uuid = Uuid::uuid4()->toString();
        $this->customerUser = $customerUser;
        $this->clientId = $clientId;
        $this->clientName = $clientName;
        $this->createdAt = $createdAt;
        $this->rotateTokens($tokens);
    }

    public function rotateTokens(CustomerUserMcpConnectionTokens $tokens): void
    {
        $this->accessTokenPublicId = $tokens->accessTokenPublicId;
        $this->accessTokenSecretHash = $tokens->accessTokenSecretHash;
        $this->accessTokenExpiresAt = $tokens->accessTokenExpiresAt;
        $this->refreshTokenPublicId = $tokens->refreshTokenPublicId;
        $this->refreshTokenSecretHash = $tokens->refreshTokenSecretHash;
        $this->refreshTokenExpiresAt = $tokens->refreshTokenExpiresAt;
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
    public function getUuid()
    {
        return $this->uuid;
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Customer\User\CustomerUser
     */
    public function getCustomerUser()
    {
        return $this->customerUser;
    }

    /**
     * @return string
     */
    public function getClientId()
    {
        return $this->clientId;
    }

    /**
     * @return string
     */
    public function getClientName()
    {
        return $this->clientName;
    }

    /**
     * @return \DateTimeImmutable
     */
    public function getCreatedAt()
    {
        return $this->createdAt;
    }

    /**
     * @return string
     */
    public function getAccessTokenSecretHash()
    {
        return $this->accessTokenSecretHash;
    }

    /**
     * @return string
     */
    public function getRefreshTokenSecretHash()
    {
        return $this->refreshTokenSecretHash;
    }

    public function isAccessTokenValidAt(DateTimeImmutable $dateTime): bool
    {
        return $this->accessTokenExpiresAt > $dateTime;
    }

    public function isRefreshTokenValidAt(DateTimeImmutable $dateTime): bool
    {
        return $this->refreshTokenExpiresAt > $dateTime;
    }
}
