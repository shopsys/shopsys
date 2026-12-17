<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Customer\McpConnection;

use DateTimeImmutable;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Clock\ClockInterface;
use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;
use Shopsys\FrameworkBundle\Model\Customer\User\CustomerUser;
use Shopsys\FrameworkBundle\Model\Customer\User\CustomerUserFacade;
use Shopsys\McpBundle\Component\Security\McpBearerToken;

class CustomerUserMcpConnectionFacade
{
    protected const int ACCESS_TOKEN_TTL_SECONDS = 3600;
    protected const int REFRESH_TOKEN_TTL_SECONDS = 7776000;

    public function __construct(
        protected readonly EntityManagerInterface $em,
        protected readonly CustomerUserMcpConnectionRepository $customerUserMcpConnectionRepository,
        protected readonly CustomerUserMcpConnectionFactory $customerUserMcpConnectionFactory,
        protected readonly CustomerUserFacade $customerUserFacade,
        protected readonly ClockInterface $clock,
    ) {
    }

    public function createConnection(
        CustomerUser $customerUser,
        string $clientId,
        string $clientName,
    ): CustomerUserMcpIssuedTokens {
        $now = $this->clock->now();
        [$tokens, $issuedTokens] = $this->generateTokens($now);

        $connection = $this->customerUserMcpConnectionFactory->create(
            $customerUser,
            $clientId,
            mb_substr($clientName, 0, CustomerUserMcpConnection::CLIENT_NAME_MAX_LENGTH),
            $now,
            $tokens,
        );
        $this->em->persist($connection);
        $this->em->flush();

        return $issuedTokens;
    }

    public function findConnectionByRefreshToken(string $refreshToken, string $clientId): ?CustomerUserMcpConnection
    {
        $parsedToken = ExtendedClassNameResolver::resolve(McpBearerToken::class)::parseTokenString($refreshToken);

        if ($parsedToken === null) {
            return null;
        }

        $connection = $this->customerUserMcpConnectionRepository->findByRefreshTokenPublicId($parsedToken['publicTokenId']);

        if (
            $connection === null
            || $connection->getClientId() !== $clientId
            || !$connection->isRefreshTokenValidAt($this->clock->now())
            || !hash_equals($connection->getRefreshTokenSecretHash(), $this->hashSecret($parsedToken['secret']))
            || !$this->isCustomerUserSecurityUnchangedSinceConnected($connection)
        ) {
            return null;
        }

        return $connection;
    }

    /**
     * The refresh token is rotated too, so a refresh token can be exchanged only once
     */
    public function rotateTokens(CustomerUserMcpConnection $connection): CustomerUserMcpIssuedTokens
    {
        [$tokens, $issuedTokens] = $this->generateTokens($this->clock->now());
        $connection->rotateTokens($tokens);
        $this->em->flush();

        return $issuedTokens;
    }

    public function findConnectionByAccessToken(string $accessToken): ?CustomerUserMcpConnection
    {
        $parsedToken = ExtendedClassNameResolver::resolve(McpBearerToken::class)::parseTokenString($accessToken);

        if ($parsedToken === null) {
            return null;
        }

        $connection = $this->customerUserMcpConnectionRepository->findByAccessTokenPublicId($parsedToken['publicTokenId']);

        if (
            $connection === null
            || !$connection->isAccessTokenValidAt($this->clock->now())
            || !hash_equals($connection->getAccessTokenSecretHash(), $this->hashSecret($parsedToken['secret']))
            || !$this->isCustomerUserSecurityUnchangedSinceConnected($connection)
        ) {
            return null;
        }

        return $connection;
    }

    /**
     * Connections whose agent can still use or refresh its tokens
     *
     * @return \Shopsys\McpBundle\Model\Customer\McpConnection\CustomerUserMcpConnection[]
     */
    public function getActiveConnectionsByCustomerUser(CustomerUser $customerUser): array
    {
        $now = $this->clock->now();

        return array_values(array_filter(
            $this->customerUserMcpConnectionRepository->getAllByCustomerUser($customerUser),
            fn (CustomerUserMcpConnection $connection): bool => $connection->isRefreshTokenValidAt($now)
                && $this->isCustomerUserSecurityUnchangedSinceConnected($connection),
        ));
    }

    /**
     * @return bool false when the customer has no such connection
     */
    public function removeConnection(CustomerUser $customerUser, string $connectionUuid): bool
    {
        $connection = $this->customerUserMcpConnectionRepository->findByUuidAndCustomerUser($connectionUuid, $customerUser);

        if ($connection === null) {
            return false;
        }

        $this->em->remove($connection);
        $this->em->flush();

        return true;
    }

    /**
     * A password or role change disconnects the agents in the same way it logs out the customer's devices
     */
    protected function isCustomerUserSecurityUnchangedSinceConnected(CustomerUserMcpConnection $connection): bool
    {
        return $this->customerUserFacade->isLastSecurityChangeOlderThan(
            $connection->getCustomerUser()->getUuid(),
            $connection->getCreatedAt(),
        );
    }

    /**
     * @return array{\Shopsys\McpBundle\Model\Customer\McpConnection\CustomerUserMcpConnectionTokens, \Shopsys\McpBundle\Model\Customer\McpConnection\CustomerUserMcpIssuedTokens}
     */
    protected function generateTokens(DateTimeImmutable $now): array
    {
        $accessTokenPublicId = bin2hex(random_bytes(16));
        $accessTokenSecret = bin2hex(random_bytes(32));
        $refreshTokenPublicId = bin2hex(random_bytes(16));
        $refreshTokenSecret = bin2hex(random_bytes(32));
        $bearerTokenClassName = ExtendedClassNameResolver::resolve(McpBearerToken::class);

        return [
            new CustomerUserMcpConnectionTokens(
                $accessTokenPublicId,
                $this->hashSecret($accessTokenSecret),
                $now->modify(sprintf('+%d seconds', static::ACCESS_TOKEN_TTL_SECONDS)),
                $refreshTokenPublicId,
                $this->hashSecret($refreshTokenSecret),
                $now->modify(sprintf('+%d seconds', static::REFRESH_TOKEN_TTL_SECONDS)),
            ),
            new CustomerUserMcpIssuedTokens(
                $bearerTokenClassName::createTokenString($accessTokenPublicId, $accessTokenSecret),
                $bearerTokenClassName::createTokenString($refreshTokenPublicId, $refreshTokenSecret),
                static::ACCESS_TOKEN_TTL_SECONDS,
            ),
        ];
    }

    /**
     * The secrets are 256-bit random values, so a fast hash is enough and keeps every tool call cheap
     */
    protected function hashSecret(string $secret): string
    {
        return hash('sha256', $secret);
    }
}
