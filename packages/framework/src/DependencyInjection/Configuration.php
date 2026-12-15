<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\DependencyInjection;

use Override;
use Shopsys\FrameworkBundle\Component\PostDeploy\Task\PostDeployTaskRunEnum;
use Symfony\Component\Config\Definition\Builder\ArrayNodeDefinition;
use Symfony\Component\Config\Definition\Builder\TreeBuilder;
use Symfony\Component\Config\Definition\ConfigurationInterface;
use Symfony\Component\Config\Definition\Exception\InvalidConfigurationException;

class Configuration implements ConfigurationInterface
{
    protected const string POST_DEPLOY_TASK_NAME_PATTERN = '/^[a-z][a-z0-9_]*$/';

    protected const array WYSIWYG_REQUIRED_MODES = ['default', 'simple'];

    protected const array WYSIWYG_STYLE_ELEMENTS = ['image', 'paragraph', 'heading', 'bulletList', 'orderedList', 'table', 'text'];

    #[Override]
    public function getConfigTreeBuilder(): TreeBuilder
    {
        $treeBuilder = new TreeBuilder('shopsys_framework');
        $rootNode = $treeBuilder->getRootNode();

        $this->addOrderSection($rootNode);
        $this->addProductSection($rootNode);
        $this->addAdminContextSection($rootNode);
        $this->addPostDeploySection($rootNode);
        $this->addMediaSection($rootNode);
        $this->addWysiwygSection($rootNode);

        return $treeBuilder;
    }

    protected function addOrderSection(ArrayNodeDefinition $rootNode): void
    {
        $rootNode
            ->children()
                ->arrayNode('order')
                    ->children()
                        ->arrayNode('processing_middlewares')
                            ->scalarPrototype()->end()
                        ->end()
                    ->end()
                ->end()
            ->end();
    }

    protected function addProductSection(ArrayNodeDefinition $rootNode): void
    {
        $rootNode
            ->children()
                ->arrayNode('product')
                    ->addDefaultsIfNotSet()
                    ->children()
                        ->arrayNode('reviews')
                            ->addDefaultsIfNotSet()
                            ->children()
                                ->arrayNode('enabled_domain_ids')
                                    ->integerPrototype()->end()
                                    ->defaultValue([])
                                ->end()
                            ->end()
                        ->end()
                    ->end()
                ->end()
            ->end();
    }

    protected function addAdminContextSection(ArrayNodeDefinition $rootNode): void
    {
        $rootNode
            ->children()
                ->arrayNode('admin_context_additional_path_prefixes')
                    ->scalarPrototype()->end()
                ->end()
            ->end();
    }

    protected function addPostDeploySection(ArrayNodeDefinition $rootNode): void
    {
        $rootNode
            ->children()
                ->arrayNode('post_deploy')
                    ->addDefaultsIfNotSet()
                    ->children()
                        ->arrayNode('tasks')
                            ->normalizeKeys(false)
                            ->useAttributeAsKey('name')
                            ->arrayPrototype()
                                ->children()
                                    ->enumNode('run')
                                        ->isRequired()
                                        ->values((new PostDeployTaskRunEnum())->getAllCases())
                                    ->end()
                                    ->integerNode('priority')
                                        ->defaultValue(0)
                                    ->end()
                                    ->scalarNode('service')
                                        ->cannotBeEmpty()
                                        ->defaultNull()
                                    ->end()
                                ->end()
                                ->validate()
                                    ->ifTrue(static fn (array $entry): bool => $entry['run'] !== PostDeployTaskRunEnum::NEVER && $entry['service'] === null)
                                    ->thenInvalid('Field "service" is required when "run" is "one_time" or "always".')
                                ->end()
                            ->end()
                            ->validate()
                                ->always(static function (array $tasks): array {
                                    foreach (array_keys($tasks) as $name) {
                                        if (preg_match(self::POST_DEPLOY_TASK_NAME_PATTERN, (string)$name) !== 1) {
                                            throw new InvalidConfigurationException(sprintf(
                                                'Post-deploy task key must be a non-empty snake_case string (lowercase letters, digits, underscores; starting with a letter); got "%s".',
                                                (string)$name,
                                            ));
                                        }
                                    }

                                    return $tasks;
                                })
                            ->end()
                        ->end()
                    ->end()
                ->end()
            ->end();
    }

    protected function addMediaSection(ArrayNodeDefinition $rootNode): void
    {
        $rootNode
            ->children()
                ->arrayNode('media')
                    ->addDefaultsIfNotSet()
                    ->children()
                        ->arrayNode('allowed_mime_types')
                            ->scalarPrototype()->end()
                            ->defaultValue([
                                'image/png',
                                'image/jpg',
                                'image/jpeg',
                                'image/gif',
                                'image/webp',
                                'text/csv',
                                'text/plain',
                                'application/pdf',
                                'application/msword',
                                'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                                'application/vnd.ms-excel',
                                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                                'application/vnd.ms-powerpoint',
                                'application/vnd.openxmlformats-officedocument.presentationml.presentation',
                                'application/zip',
                                'video/quicktime',
                            ])
                        ->end()
                        ->scalarNode('max_upload_size')
                            ->cannotBeEmpty()
                            ->defaultValue('30M')
                        ->end()
                    ->end()
                ->end()
            ->end();
    }

    protected function addWysiwygSection(ArrayNodeDefinition $rootNode): void
    {
        $rootNode
            ->children()
                ->arrayNode('wysiwyg')
                    ->isRequired()
                    ->children()
                        ->arrayNode('modes')
                            ->isRequired()
                            ->normalizeKeys(false)
                            ->useAttributeAsKey('name')
                            ->arrayPrototype()
                                ->performNoDeepMerging()
                                ->children()
                                    ->arrayNode('toolbar')
                                        ->isRequired()
                                        ->scalarPrototype()->end()
                                    ->end()
                                    ->arrayNode('styles')
                                        ->arrayPrototype()
                                            ->children()
                                                ->scalarNode('name')->isRequired()->cannotBeEmpty()->end()
                                                ->scalarNode('title')->isRequired()->cannotBeEmpty()->end()
                                                ->enumNode('element')
                                                    ->isRequired()
                                                    ->values(self::WYSIWYG_STYLE_ELEMENTS)
                                                ->end()
                                                ->scalarNode('class_name')->isRequired()->cannotBeEmpty()->end()
                                            ->end()
                                        ->end()
                                    ->end()
                                ->end()
                            ->end()
                            ->validate()
                                ->ifTrue(static fn (array $modes): bool => count(array_diff(self::WYSIWYG_REQUIRED_MODES, array_keys($modes))) > 0)
                                ->thenInvalid(sprintf('The modes "%s" are required, framework forms use them.', implode('", "', self::WYSIWYG_REQUIRED_MODES)))
                            ->end()
                        ->end()
                        ->arrayNode('image_widths')
                            ->isRequired()
                            ->integerPrototype()->end()
                        ->end()
                        ->integerNode('image_default_width')
                            ->isRequired()
                        ->end()
                    ->end()
                ->end()
            ->end();
    }
}
