<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Media;

use Shopsys\FrameworkBundle\Component\Context\AdminContext;
use Shopsys\FrameworkBundle\Component\Security\AccessControl\AccessCheckerInterface;
use Shopsys\FrameworkBundle\Component\Security\Role\Permission;
use Shopsys\FrameworkBundle\Component\Security\Role\RoleRegistryInterface;

class MediaAccessChecker
{
    public function __construct(
        protected readonly AccessCheckerInterface $accessChecker,
        protected readonly RoleRegistryInterface $roleRegistry,
    ) {
    }

    public function hasAccess(): bool
    {
        return $this->accessChecker->hasAnyRole($this->getRolesWithAccess());
    }

    public function denyUnlessHasAccess(): void
    {
        $this->accessChecker->denyUnlessHasAnyRole($this->getRolesWithAccess());
    }

    /**
     * @return string[]
     */
    protected function getRolesWithAccess(): array
    {
        return $this->roleRegistry->getRoleIdentifiersWithAnyPermission(AdminContext::class, [Permission::CREATE, Permission::EDIT]);
    }
}
