<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Customer\McpConnection;

use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;
use Shopsys\FrameworkBundle\Model\Customer\User\CustomerUser;

class CustomerUserMcpConnectionRepository
{
    public function __construct(
        protected readonly EntityManagerInterface $em,
    ) {
    }

    /**
     * @return \Doctrine\ORM\EntityRepository<\Shopsys\McpBundle\Model\Customer\McpConnection\CustomerUserMcpConnection>
     */
    protected function getCustomerUserMcpConnectionEntityRepository(): EntityRepository
    {
        return $this->em->getRepository(CustomerUserMcpConnection::class);
    }

    public function findByAccessTokenPublicId(string $accessTokenPublicId): ?CustomerUserMcpConnection
    {
        return $this->getCustomerUserMcpConnectionEntityRepository()->findOneBy(['accessTokenPublicId' => $accessTokenPublicId]);
    }

    public function findByRefreshTokenPublicId(string $refreshTokenPublicId): ?CustomerUserMcpConnection
    {
        return $this->getCustomerUserMcpConnectionEntityRepository()->findOneBy(['refreshTokenPublicId' => $refreshTokenPublicId]);
    }

    /**
     * @return \Shopsys\McpBundle\Model\Customer\McpConnection\CustomerUserMcpConnection[]
     */
    public function getAllByCustomerUser(CustomerUser $customerUser): array
    {
        return $this->getCustomerUserMcpConnectionEntityRepository()->findBy(['customerUser' => $customerUser], ['createdAt' => 'DESC']);
    }

    public function findByUuidAndCustomerUser(string $uuid, CustomerUser $customerUser): ?CustomerUserMcpConnection
    {
        return $this->getCustomerUserMcpConnectionEntityRepository()->findOneBy(['uuid' => $uuid, 'customerUser' => $customerUser]);
    }
}
