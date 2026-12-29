<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Administrator;

use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\ORM\Mapping as ORM;
use LogicException;
use Override;
use Ramsey\Uuid\Uuid;
use Scheb\TwoFactorBundle\Model\Email\TwoFactorInterface as EmailTwoFactorInterface;
use Scheb\TwoFactorBundle\Model\Google\TwoFactorInterface as GoogleTwoFactorInterface;
use Shopsys\FrameworkBundle\Component\EntityLog\Attribute\EntityLogIdentify;
use Shopsys\FrameworkBundle\Component\EntityLog\Attribute\ExcludeLog;
use Shopsys\FrameworkBundle\Component\EntityLog\Attribute\Loggable;
use Shopsys\FrameworkBundle\Component\Grid\Grid;
use Shopsys\FrameworkBundle\Component\Security\ResetPasswordInterface;
use Shopsys\FrameworkBundle\Component\Security\Role\SystemRole;
use Shopsys\FrameworkBundle\Model\Administrator\Role\AdministratorRole;
use Shopsys\FrameworkBundle\Model\Administrator\RoleGroup\AdministratorRoleGroup;
use Shopsys\FrameworkBundle\Model\Security\TimelimitLoginInterface;
use Shopsys\FrameworkBundle\Model\Security\UniqueLoginInterface;
use Shopsys\McpAttributes\Attribute\AsMcpColumn;
use Shopsys\McpAttributes\Attribute\AsMcpTable;
use SortDirection;
use Symfony\Component\Clock\DatePoint;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\UserInterface;

#[AsMcpTable]
#[Loggable]
#[ORM\Table(name: 'administrators')]
#[ORM\Index(columns: ['username'])]
#[ORM\Entity]
class Administrator implements UserInterface, UniqueLoginInterface, TimelimitLoginInterface, PasswordAuthenticatedUserInterface, EmailTwoFactorInterface, GoogleTwoFactorInterface, ResetPasswordInterface
{
    public const string TWO_FACTOR_AUTHENTICATION_TYPE_EMAIL = 'email';
    public const string TWO_FACTOR_AUTHENTICATION_TYPE_GOOGLE_AUTH = 'google_auth';

    public const array TWO_FACTOR_AUTHENTICATION_TYPES = [
        self::TWO_FACTOR_AUTHENTICATION_TYPE_EMAIL,
        self::TWO_FACTOR_AUTHENTICATION_TYPE_GOOGLE_AUTH,
    ];

    protected const int RESET_PASSWORD_HASH_VALID_HOURS = 24;

    protected const int EMAIL_AUTHENTICATION_CODE_VALID_MINUTES = 10;

    protected const int MAX_FAILED_TWO_FACTOR_AUTHENTICATION_ATTEMPTS = 6;

    protected const int FAILED_TWO_FACTOR_AUTHENTICATION_ATTEMPTS_PERIOD_MINUTES = 60;

    /**
     * The application code is valid also shortly before and after its time period, so up to three codes may be valid at the same time
     */
    protected const int REMEMBERED_TWO_FACTOR_AUTHENTICATION_CODES_COUNT = 3;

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
    #[ORM\Column(type: 'string', length: 100, unique: true)]
    protected $username;

    /**
     * @var string
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'string', length: 100)]
    protected $realName;

    /**
     * @var string|null
     */
    #[AsMcpColumn(exposed: false)]
    #[ExcludeLog]
    #[ORM\Column(type: 'string', length: 100, nullable: true)]
    protected $password;

    /**
     * @var string
     */
    #[AsMcpColumn(exposed: false)]
    #[ExcludeLog]
    #[ORM\Column(type: 'string', length: 32)]
    protected $loginToken;

    /**
     * @var \DateTimeImmutable
     */
    #[ExcludeLog]
    protected $lastActivity;

    /**
     * @var string
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'string', length: 255, unique: true)]
    protected $email;

    /**
     * @var \Doctrine\Common\Collections\Collection<int, \Shopsys\FrameworkBundle\Model\Administrator\AdministratorGridLimit>
     */
    #[ExcludeLog]
    #[ORM\OneToMany(targetEntity: AdministratorGridLimit::class, mappedBy: 'administrator', cascade: ['persist'], orphanRemoval: true)]
    protected $gridLimits;

    /**
     * @var \Doctrine\Common\Collections\Collection<int, \Shopsys\FrameworkBundle\Model\Administrator\AdministratorPinnedMenuItem>
     */
    #[ExcludeLog]
    #[ORM\OneToMany(targetEntity: AdministratorPinnedMenuItem::class, mappedBy: 'administrator', cascade: ['persist'], orphanRemoval: true)]
    #[ORM\OrderBy(['position' => SortDirection::Ascending])]
    protected $pinnedMenuItems;

    /**
     * @var \Doctrine\Common\Collections\Collection<int, \Shopsys\FrameworkBundle\Model\Administrator\Role\AdministratorRole>
     */
    #[ORM\OneToMany(targetEntity: AdministratorRole::class, mappedBy: 'administrator', cascade: ['persist'], orphanRemoval: true)]
    protected $roles;

    /**
     * @var \DateTimeImmutable|null
     */
    #[AsMcpColumn]
    #[ExcludeLog]
    #[ORM\Column(type: 'datetime_immutable', nullable: true)]
    protected $rolesChangedAt;

    /**
     * @var \DateTimeImmutable
     */
    #[AsMcpColumn]
    #[ExcludeLog]
    #[ORM\Column(type: 'datetime_immutable')]
    protected $transferIssuesLastSeenDateTime;

    /**
     * @var string
     */
    #[AsMcpColumn]
    #[ExcludeLog]
    #[ORM\Column(type: 'guid', unique: true)]
    protected $uuid;

    /**
     * @var string|null
     */
    #[AsMcpColumn]
    #[ORM\Column(type: 'string', length: 32, nullable: true)]
    protected $twoFactorAuthenticationType;

    /**
     * @var string|null
     */
    #[AsMcpColumn(exposed: false)]
    #[ExcludeLog]
    #[ORM\Column(type: 'string', length: 16, nullable: true)]
    protected $emailAuthenticationCode;

    /**
     * @var \DateTimeImmutable|null
     */
    #[AsMcpColumn(exposed: false)]
    #[ExcludeLog]
    #[ORM\Column(type: 'datetime_immutable', nullable: true)]
    protected $emailAuthenticationCodeValidThrough;

    /**
     * @var string[]|null
     */
    #[AsMcpColumn(exposed: false)]
    #[ExcludeLog]
    #[ORM\Column(type: 'json', nullable: true)]
    protected $lastUsedTwoFactorAuthenticationCodes;

    /**
     * @var int
     */
    #[AsMcpColumn(exposed: false)]
    #[ExcludeLog]
    #[ORM\Column(type: 'integer')]
    protected $failedTwoFactorAuthenticationAttempts;

    /**
     * @var \DateTimeImmutable|null
     */
    #[AsMcpColumn(exposed: false)]
    #[ExcludeLog]
    #[ORM\Column(type: 'datetime_immutable', nullable: true)]
    protected $failedTwoFactorAuthenticationAttemptsSince;

    /**
     * @var string|null
     */
    #[AsMcpColumn(exposed: false)]
    #[ExcludeLog]
    #[ORM\Column(type: 'string', nullable: true)]
    protected $googleAuthenticatorSecret;

    /**
     * @var \Shopsys\FrameworkBundle\Model\Administrator\RoleGroup\AdministratorRoleGroup|null
     */
    #[AsMcpColumn]
    #[ORM\JoinColumn(name: 'role_group_id', referencedColumnName: 'id', nullable: true)]
    #[ORM\ManyToOne(targetEntity: AdministratorRoleGroup::class)]
    protected $roleGroup;

    /**
     * @var int[]|null
     */
    #[AsMcpColumn]
    #[ExcludeLog]
    #[ORM\Column(type: 'simple_array', nullable: true)]
    protected $displayOnlyDomainIds;

    /**
     * @var string
     */
    #[AsMcpColumn]
    #[ExcludeLog]
    #[ORM\Column(type: 'string', length: 10)]
    protected $selectedLocale;

    /**
     * @var string|null
     */
    #[AsMcpColumn(exposed: false)]
    #[ExcludeLog]
    #[ORM\Column(type: 'string', length: 50, nullable: true)]
    protected $resetPasswordHash;

    /**
     * @var \DateTimeImmutable|null
     */
    #[AsMcpColumn(exposed: false)]
    #[ExcludeLog]
    #[ORM\Column(type: 'datetime_immutable', nullable: true)]
    protected $resetPasswordHashValidThrough;

    public function __construct(AdministratorData $administratorData)
    {
        $this->lastActivity = new DatePoint();
        $this->gridLimits = new ArrayCollection();
        $this->pinnedMenuItems = new ArrayCollection();
        $this->loginToken = '';
        $this->roles = new ArrayCollection();
        $this->failedTwoFactorAuthenticationAttempts = 0;
        $this->transferIssuesLastSeenDateTime = $administratorData->transferIssuesLastSeenDateTime;
        $this->uuid = Uuid::uuid4()->toString();
        $this->selectedLocale = $administratorData->selectedLocale;
        $this->setData($administratorData);
    }

    public function edit(AdministratorData $administratorData): void
    {
        $this->setData($administratorData);
    }

    protected function setData(AdministratorData $administratorData): void
    {
        $this->email = $administratorData->email;
        $this->realName = $administratorData->realName;
        $this->username = $administratorData->username;

        if ($this->roleGroup !== $administratorData->roleGroup) {
            $this->setRolesChangedNow();
        }

        $this->roleGroup = $administratorData->roleGroup;
        $this->displayOnlyDomainIds = $administratorData->displayOnlyDomainIds;
    }

    public function getGridLimit(string $gridId): ?AdministratorGridLimit
    {
        foreach ($this->gridLimits as $gridLimit) {
            if ($gridLimit->getGridId() === $gridId) {
                return $gridLimit;
            }
        }

        return null;
    }

    /**
     * @return int
     */
    #[Override]
    public function getId()
    {
        return $this->id;
    }

    /**
     * @return string
     */
    public function getUsername()
    {
        return $this->username;
    }

    #[Override]
    public function getUserIdentifier(): string
    {
        return $this->username;
    }

    /**
     * @return string
     */
    #[EntityLogIdentify]
    public function getRealName()
    {
        return $this->realName;
    }

    /**
     * @return string
     */
    #[Override]
    public function getEmail()
    {
        return $this->email;
    }

    #[Override]
    public function getPassword(): string
    {
        return $this->password;
    }

    /**
     * @return string
     */
    #[Override]
    public function getLoginToken()
    {
        return $this->loginToken;
    }

    /**
     * @return \DateTimeImmutable
     */
    #[Override]
    public function getLastActivity()
    {
        return $this->lastActivity;
    }

    /**
     * @return bool
     */
    public function isSuperadmin()
    {
        foreach ($this->roles as $role) {
            if ($role->getRole() === SystemRole::SUPER_ADMIN) {
                return true;
            }
        }

        return false;
    }

    /**
     * @param string $username
     */
    public function setUsername($username): void
    {
        $this->username = $username;
    }

    /**
     * @param string $realName
     */
    public function setRealname($realName): void
    {
        $this->realName = $realName;
    }

    public function setPasswordHash(string $passwordHash): void
    {
        $this->password = $passwordHash;
        $this->resetPasswordHash = null;
        $this->resetPasswordHashValidThrough = null;
    }

    /**
     * @param string $email
     */
    public function setEmail($email): void
    {
        $this->email = $email;
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Administrator\Role\AdministratorRole[]
     */
    public function getAdministratorRoles(): array
    {
        return $this->roles->getValues();
    }

    /**
     * @return \DateTimeImmutable|null
     */
    public function getRolesChangedAt()
    {
        return $this->rolesChangedAt;
    }

    public function setRolesChangedNow(): void
    {
        $this->rolesChangedAt = new DatePoint();
    }

    /**
     * @param string $loginToken
     */
    #[Override]
    public function setLoginToken($loginToken): void
    {
        $this->loginToken = $loginToken;
    }

    /**
     * @param \DateTimeImmutable $lastActivity
     */
    #[Override]
    public function setLastActivity($lastActivity): void
    {
        $this->lastActivity = $lastActivity;
    }

    /**
     * @return array{id: int, username: string, password: string, realName: string, loginToken: string, timestamp: int, rolesChangedAt: ?\DateTimeImmutable}
     */
    public function __serialize(): array
    {
        return [
            'id' => $this->id,
            'username' => $this->username,
            'password' => $this->password,
            'realName' => $this->realName,
            'loginToken' => $this->loginToken,
            'timestamp' => time(),
            'rolesChangedAt' => $this->rolesChangedAt,
        ];
    }

    /**
     * @param array{id: int, username: string, password: string, realName: string, loginToken: string, timestamp: int, rolesChangedAt: ?\DateTimeImmutable} $data
     */
    public function __unserialize(array $data): void
    {
        $this->id = $data['id'];
        $this->username = $data['username'];
        $this->password = $data['password'];
        $this->realName = $data['realName'];
        $this->loginToken = $data['loginToken'];
        $this->rolesChangedAt = $data['rolesChangedAt'];
        $this->lastActivity = (new DatePoint())->setTimestamp($data['timestamp']);
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function eraseCredentials(): void
    {
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getRoles(): array
    {
        if ($this->roles->exists(fn ($key, AdministratorRole $role) => $role->getRole() === SystemRole::SUPER_ADMIN)) {
            return [SystemRole::SUPER_ADMIN];
        }

        if ($this->roleGroup !== null) {
            return $this->roleGroup->getRoles();
        }

        $roles = [SystemRole::ADMIN];

        /** @var \Shopsys\FrameworkBundle\Model\Administrator\Role\AdministratorRole $role */
        foreach ($this->roles->getValues() as $role) {
            $roles[] = $role->getRole();
        }

        return array_unique($roles);
    }

    /**
     * {@inheritdoc}
     */
    public function getSalt(): ?string
    {
        return null; // bcrypt include salt in password hash
    }

    public function restoreGridLimit(Grid $grid): void
    {
        $gridLimit = $this->getGridLimit($grid->getId());

        if ($gridLimit !== null) {
            $grid->setDefaultLimit($gridLimit->getLimit());
        }
    }

    public function addGridLimit(AdministratorGridLimit $administratorGridLimit): void
    {
        $this->gridLimits->add($administratorGridLimit);
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Administrator\AdministratorPinnedMenuItem[]
     */
    public function getPinnedMenuItems()
    {
        return $this->pinnedMenuItems->getValues();
    }

    public function addPinnedMenuItem(AdministratorPinnedMenuItem $pinnedMenuItem): void
    {
        $this->pinnedMenuItems->add($pinnedMenuItem);
    }

    public function isMenuItemPinned(string $routeName): bool
    {
        foreach ($this->pinnedMenuItems as $pinnedMenuItem) {
            if ($pinnedMenuItem->getRouteName() === $routeName) {
                return true;
            }
        }

        return false;
    }

    public function unpinMenuItemByRouteName(string $routeName): void
    {
        foreach ($this->pinnedMenuItems as $pinnedMenuItem) {
            if ($pinnedMenuItem->getRouteName() === $routeName) {
                $this->pinnedMenuItems->removeElement($pinnedMenuItem);

                return;
            }
        }
    }

    /**
     * @param string[] $orderedRouteNames
     */
    public function reorderPinnedMenuItems(array $orderedRouteNames): void
    {
        foreach ($this->pinnedMenuItems as $pinnedMenuItem) {
            $newPosition = array_search($pinnedMenuItem->getRouteName(), $orderedRouteNames, true);

            if ($newPosition !== false) {
                $pinnedMenuItem->setPosition($newPosition);
            }
        }
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\Administrator\Role\AdministratorRole[] $administratorRoles
     */
    public function setRoles($administratorRoles): void
    {
        $rolesChanged = false;

        foreach ($this->roles->toArray() as $currentRole) {
            if (!in_array($currentRole, $administratorRoles, true)) {
                $this->roles->removeElement($currentRole);
                $rolesChanged = true;
            }
        }

        foreach ($administratorRoles as $administratorRole) {
            if (!$this->roles->contains($administratorRole)) {
                $this->roles->add($administratorRole);
                $rolesChanged = true;
            }
        }

        if ($rolesChanged) {
            $this->setRolesChangedNow();
        }
    }

    /**
     * @return \DateTimeImmutable
     */
    public function getTransferIssuesLastSeenDateTime()
    {
        return $this->transferIssuesLastSeenDateTime;
    }

    /**
     * @param \DateTimeImmutable $transferIssuesLastSeenDateTime
     */
    public function setTransferIssuesLastSeenDateTime($transferIssuesLastSeenDateTime): void
    {
        $this->transferIssuesLastSeenDateTime = $transferIssuesLastSeenDateTime;
    }

    /**
     * @return string
     */
    public function getUuid()
    {
        return $this->uuid;
    }

    #[Override]
    public function isEmailAuthEnabled(): bool
    {
        return $this->twoFactorAuthenticationType === self::TWO_FACTOR_AUTHENTICATION_TYPE_EMAIL;
    }

    #[Override]
    public function getEmailAuthRecipient(): string
    {
        return $this->getEmail();
    }

    #[Override]
    public function getEmailAuthCode(): ?string
    {
        if ($this->emailAuthenticationCodeValidThrough === null || $this->emailAuthenticationCodeValidThrough < new DatePoint()) {
            return null;
        }

        return $this->emailAuthenticationCode;
    }

    #[Override]
    public function setEmailAuthCode(string $authCode): void
    {
        $this->emailAuthenticationCode = $authCode;
        $this->emailAuthenticationCodeValidThrough = (new DatePoint())->modify('+' . static::EMAIL_AUTHENTICATION_CODE_VALID_MINUTES . ' minutes');
    }

    /**
     * Logging in with the password again does not reset the count, so someone who knows only the password cannot get more attempts
     *
     * @return bool false when there were too many failed attempts
     */
    public function registerTwoFactorAuthenticationAttempt(): bool
    {
        $now = new DatePoint();
        $periodStart = $now->modify('-' . static::FAILED_TWO_FACTOR_AUTHENTICATION_ATTEMPTS_PERIOD_MINUTES . ' minutes');

        if ($this->failedTwoFactorAuthenticationAttemptsSince === null || $this->failedTwoFactorAuthenticationAttemptsSince <= $periodStart) {
            $this->failedTwoFactorAuthenticationAttempts = 0;
            $this->failedTwoFactorAuthenticationAttemptsSince = $now;
        }

        if ($this->failedTwoFactorAuthenticationAttempts >= static::MAX_FAILED_TWO_FACTOR_AUTHENTICATION_ATTEMPTS) {
            return false;
        }

        // every attempt counts as failed until its code is accepted
        $this->failedTwoFactorAuthenticationAttempts++;

        return true;
    }

    /**
     * @return bool false when the code has already been used
     */
    public function acceptTwoFactorAuthenticationCode(string $code): bool
    {
        $lastUsedCodes = $this->lastUsedTwoFactorAuthenticationCodes ?? [];

        if (in_array($code, $lastUsedCodes, true)) {
            return false;
        }

        $this->lastUsedTwoFactorAuthenticationCodes = array_slice([$code, ...$lastUsedCodes], 0, static::REMEMBERED_TWO_FACTOR_AUTHENTICATION_CODES_COUNT);
        $this->emailAuthenticationCode = null;
        $this->emailAuthenticationCodeValidThrough = null;
        $this->failedTwoFactorAuthenticationAttempts--;

        return true;
    }

    #[Override]
    public function isGoogleAuthenticatorEnabled(): bool
    {
        return $this->twoFactorAuthenticationType === self::TWO_FACTOR_AUTHENTICATION_TYPE_GOOGLE_AUTH;
    }

    #[Override]
    public function getGoogleAuthenticatorUsername(): string
    {
        return $this->getUsername();
    }

    #[Override]
    public function getGoogleAuthenticatorSecret(): string
    {
        if ($this->googleAuthenticatorSecret === null) {
            throw new LogicException(sprintf(
                "You should not call '%s' when 2FA by Google Authenticator is not enabled. Maybe it is a bug.",
                __METHOD__,
            ));
        }

        return $this->googleAuthenticatorSecret;
    }

    /**
     * @param string|null $googleAuthenticatorSecret
     */
    public function setGoogleAuthenticatorSecret($googleAuthenticatorSecret): void
    {
        $this->googleAuthenticatorSecret = $googleAuthenticatorSecret;
    }

    public function isEnabledTwoFactorAuth(): bool
    {
        return in_array($this->twoFactorAuthenticationType, self::TWO_FACTOR_AUTHENTICATION_TYPES, true);
    }

    public function enableEmailAuth(): void
    {
        $this->twoFactorAuthenticationType = self::TWO_FACTOR_AUTHENTICATION_TYPE_EMAIL;
    }

    public function enableGoogleAuthenticator(): void
    {
        $this->twoFactorAuthenticationType = self::TWO_FACTOR_AUTHENTICATION_TYPE_GOOGLE_AUTH;
    }

    public function disableTwoFactorAuth(): void
    {
        $this->twoFactorAuthenticationType = null;
    }

    public function resetTwoFactorAuthentication(): void
    {
        $this->disableTwoFactorAuth();
        // the lost device must not generate valid codes when two-factor authentication is set up again
        $this->googleAuthenticatorSecret = null;
        $this->emailAuthenticationCode = null;
        $this->emailAuthenticationCodeValidThrough = null;
        $this->failedTwoFactorAuthenticationAttempts = 0;
        $this->failedTwoFactorAuthenticationAttemptsSince = null;
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Administrator\RoleGroup\AdministratorRoleGroup|null
     */
    public function getRoleGroup()
    {
        return $this->roleGroup;
    }

    /**
     * @return int[]
     */
    public function getDisplayOnlyDomainIds()
    {
        return array_map('intval', $this->displayOnlyDomainIds);
    }

    /**
     * @param string $selectedLocale
     */
    public function setSelectedLocale($selectedLocale): void
    {
        $this->selectedLocale = $selectedLocale;
    }

    /**
     * @return string
     */
    public function getSelectedLocale()
    {
        return $this->selectedLocale;
    }

    /**
     * @param string $resetPasswordHash
     */
    public function setResetPasswordHash($resetPasswordHash): void
    {
        $this->resetPasswordHash = $resetPasswordHash;
        $this->resetPasswordHashValidThrough = (new DatePoint())->modify('+' . self::RESET_PASSWORD_HASH_VALID_HOURS . ' hours');
    }

    /**
     * @return string|null
     */
    #[Override]
    public function getResetPasswordHash()
    {
        return $this->resetPasswordHash;
    }

    #[Override]
    public function isResetPasswordHashValid(?string $hash): bool
    {
        if ($hash === null || $this->resetPasswordHash === null || !hash_equals($this->resetPasswordHash, $hash)) {
            return false;
        }

        return $this->resetPasswordHashValidThrough !== null && $this->resetPasswordHashValidThrough >= new DatePoint();
    }
}
