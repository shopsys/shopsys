<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Test;

use Symfony\Component\HttpClient\Response\MockResponse;
use Symfony\Component\HttpFoundation\Response;

/**
 * Response factory of the mock HTTP client that replaces Veverka in tests; it records the payloads sent to Veverka
 */
final class VeverkaRequestRecorder
{
    /**
     * @var array<int, array<string, mixed>>
     */
    private array $payloads = [];

    /**
     * @param array<string, mixed> $options
     */
    public function __invoke(string $method, string $url, array $options): MockResponse
    {
        $this->payloads[] = json_decode($options['body'], true, 512, JSON_THROW_ON_ERROR);

        return new MockResponse('', ['http_code' => Response::HTTP_ACCEPTED]);
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function getPayloads(): array
    {
        return $this->payloads;
    }

    public function reset(): void
    {
        $this->payloads = [];
    }
}
