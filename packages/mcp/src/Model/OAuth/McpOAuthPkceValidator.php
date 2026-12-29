<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\OAuth;

class McpOAuthPkceValidator
{
    public function isValidCodeVerifier(string $codeVerifier, string $expectedCodeChallenge): bool
    {
        $calculatedCodeChallenge = rtrim(strtr(base64_encode(hash('sha256', $codeVerifier, true)), '+/', '-_'), '=');

        return hash_equals($expectedCodeChallenge, $calculatedCodeChallenge);
    }
}
