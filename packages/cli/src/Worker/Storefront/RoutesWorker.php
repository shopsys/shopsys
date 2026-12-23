<?php

declare(strict_types=1);

namespace Shopsys\Cli\Worker\Storefront;

use Override;
use RuntimeException;
use Shopsys\Cli\Config\CoreDomainConfig;
use Shopsys\Cli\Config\CoreProjectConfig;
use Shopsys\Cli\Model\FileHandler;
use Shopsys\Cli\Worker\AbstractWorker;
use Shopsys\Cli\Worker\WorkerResult;

final class RoutesWorker extends AbstractWorker
{
    private const string FILE_PATH = 'storefront/config/routes.ts';

    /**
     * The domains of the routes.ts shipped with the project, by the locale their paths are written in
     */
    private const array SOURCE_DOMAIN_IDS_BY_LOCALE = [
        'en' => 1,
        'cs' => 2,
        'sk' => 3,
    ];

    private const string FALLBACK_LOCALE = 'en';

    public function __construct(
        private readonly FileHandler $fileHandler,
    ) {
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getDescription(): string
    {
        return 'Generates storefront/config/routes.ts with the localized paths of every route per domain';
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getPriority(): int
    {
        return 440;
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function execute(CoreProjectConfig $config, string $projectPath): WorkerResult
    {
        $filePath = $projectPath . '/' . self::FILE_PATH;

        $content = $this->fileHandler->readFile($filePath);
        $routes = $this->localizeRoutesForDomains($this->parseRoutes($content), $config);

        $content = $this->replaceDomainIds($content, $config);
        $content = $this->replaceRoutes($content, $routes);
        $this->fileHandler->writeFile($filePath, $content);

        return WorkerResult::success(
            'Generated routes.ts',
            filesModified: [self::FILE_PATH],
            hints: [
                sprintf('Update the localized paths in "%s" for each domain.', self::FILE_PATH),
            ],
        );
    }

    /**
     * Parses the localized paths of every route by the domain ID,
     * e.g. ['/cart' => [1 => '/cart', 2 => '/kosik', 3 => '/kosik']]
     *
     * @return array<string, array<int, string>>
     */
    private function parseRoutes(string $content): array
    {
        preg_match_all("/'([^']+)':\s*\{([^}]*)}/", $content, $routeMatches, PREG_SET_ORDER);

        $routes = [];

        foreach ($routeMatches as [, $internalPath, $localizedPathsContent]) {
            preg_match_all("/(\d+):\s*'([^']+)'/", $localizedPathsContent, $localizedPathMatches, PREG_SET_ORDER);
            $routes[$internalPath] = [];

            foreach ($localizedPathMatches as [, $domainId, $localizedPath]) {
                $routes[$internalPath][(int)$domainId] = $localizedPath;
            }
        }

        if ($routes === []) {
            throw new RuntimeException('Could not parse routes from routes.ts');
        }

        return $routes;
    }

    /**
     * Gives every configured domain the paths written in its locale (English when routes.ts has no paths in that locale).
     * A route that the source domain does not have stays left out on the configured domain as well,
     * the route itself is kept even without any domain, so that the code linking to it still compiles.
     *
     * @param array<string, array<int, string>> $sourceRoutes
     * @return array<string, array<int, string>>
     */
    private function localizeRoutesForDomains(array $sourceRoutes, CoreProjectConfig $config): array
    {
        $availableSourceDomainIds = array_keys(array_replace(...array_values($sourceRoutes)));
        $sourceDomainIdsByDomainId = [];

        foreach ($config->domains as $domain) {
            $sourceDomainIdsByDomainId[$domain->id] = $this->getSourceDomainId($domain, $availableSourceDomainIds);
        }

        $routes = [];

        foreach ($sourceRoutes as $internalPath => $localizedPathsBySourceDomainId) {
            $routes[$internalPath] = [];

            foreach ($sourceDomainIdsByDomainId as $domainId => $sourceDomainId) {
                if (array_key_exists($sourceDomainId, $localizedPathsBySourceDomainId)) {
                    $routes[$internalPath][$domainId] = $localizedPathsBySourceDomainId[$sourceDomainId];
                }
            }
        }

        return $routes;
    }

    /**
     * @param array<int> $availableSourceDomainIds
     */
    private function getSourceDomainId(CoreDomainConfig $domain, array $availableSourceDomainIds): int
    {
        $sourceDomainIds = [
            self::SOURCE_DOMAIN_IDS_BY_LOCALE[$domain->locale] ?? null,
            self::SOURCE_DOMAIN_IDS_BY_LOCALE[self::FALLBACK_LOCALE],
        ];

        foreach ($sourceDomainIds as $sourceDomainId) {
            if (in_array($sourceDomainId, $availableSourceDomainIds, true)) {
                return $sourceDomainId;
            }
        }

        throw new RuntimeException(sprintf('Could not find the paths for the locale "%s" in routes.ts', $domain->locale));
    }

    private function replaceDomainIds(string $content, CoreProjectConfig $config): string
    {
        $domainIdType = sprintf('type DomainId = %s;', implode(' | ', $config->getAllDomainIds()));
        $newContent = preg_replace('/^type DomainId = .*;$/m', $domainIdType, $content, 1, $replacementsCount);

        if ($newContent === null || $replacementsCount !== 1) {
            throw new RuntimeException('Could not find the DomainId type in routes.ts');
        }

        return $newContent;
    }

    /**
     * @param array<string, array<int, string>> $routes
     */
    private function replaceRoutes(string $content, array $routes): string
    {
        $formattedRoutes = implode("\n", array_map($this->formatRoute(...), array_keys($routes), $routes));

        $newContent = preg_replace_callback(
            '/^(export const routes = \{\n).*(\n\} as const)/ms',
            static fn (array $matches): string => $matches[1] . $formattedRoutes . $matches[2],
            $content,
            1,
            $replacementsCount,
        );

        if ($newContent === null || $replacementsCount !== 1) {
            throw new RuntimeException('Could not find the routes object in routes.ts');
        }

        return $newContent;
    }

    /**
     * @param array<int, string> $localizedPathsByDomainId
     */
    private function formatRoute(string $internalPath, array $localizedPathsByDomainId): string
    {
        if ($localizedPathsByDomainId === []) {
            return sprintf("    '%s': {},", $internalPath);
        }

        $lines = [];

        foreach ($localizedPathsByDomainId as $domainId => $localizedPath) {
            $lines[] = sprintf("        %d: '%s',", $domainId, $localizedPath);
        }

        return sprintf("    '%s': {\n%s\n    },", $internalPath, implode("\n", $lines));
    }
}
