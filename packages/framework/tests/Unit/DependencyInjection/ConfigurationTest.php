<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\DependencyInjection;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Component\PostDeploy\Task\PostDeployTaskRunEnum;
use Shopsys\FrameworkBundle\Component\PostDeploy\Task\RecalculateFileSizesTask;
use Shopsys\FrameworkBundle\DependencyInjection\Configuration;
use Symfony\Component\Config\Definition\Exception\InvalidConfigurationException;
use Symfony\Component\Config\Definition\Processor;

class ConfigurationTest extends TestCase
{
    public function testPostDeployTaskCanBeOverriddenByProjectConfiguration(): void
    {
        $config = $this->processConfiguration([
            [
                'post_deploy' => [
                    'tasks' => [
                        'recalculate_file_sizes' => [
                            'run' => PostDeployTaskRunEnum::ALWAYS,
                            'priority' => 100,
                            'service' => RecalculateFileSizesTask::class,
                        ],
                    ],
                ],
            ],
            [
                'post_deploy' => [
                    'tasks' => [
                        'recalculate_file_sizes' => [
                            'run' => PostDeployTaskRunEnum::NEVER,
                        ],
                    ],
                ],
            ],
        ]);

        $this->assertSame(
            [
                'run' => PostDeployTaskRunEnum::NEVER,
                'priority' => 100,
                'service' => RecalculateFileSizesTask::class,
            ],
            $config['post_deploy']['tasks']['recalculate_file_sizes'],
        );
    }

    public function testPostDeployTaskRequiresServiceWhenItRuns(): void
    {
        $this->expectException(InvalidConfigurationException::class);
        $this->expectExceptionMessage('"service" is required');

        $this->processConfiguration([
            [
                'post_deploy' => [
                    'tasks' => [
                        'missing_service' => [
                            'run' => PostDeployTaskRunEnum::ALWAYS,
                        ],
                    ],
                ],
            ],
        ]);
    }

    public function testPostDeployTaskCanBeNeverWithoutService(): void
    {
        $config = $this->processConfiguration([
            [
                'post_deploy' => [
                    'tasks' => [
                        'disabled_task' => [
                            'run' => PostDeployTaskRunEnum::NEVER,
                        ],
                    ],
                ],
            ],
        ]);

        $this->assertSame(
            [
                'run' => PostDeployTaskRunEnum::NEVER,
                'priority' => 0,
                'service' => null,
            ],
            $config['post_deploy']['tasks']['disabled_task'],
        );
    }

    public function testPostDeployTaskNameMustBeSnakeCase(): void
    {
        $this->expectException(InvalidConfigurationException::class);
        $this->expectExceptionMessage('snake_case');

        $this->processConfiguration([
            [
                'post_deploy' => [
                    'tasks' => [
                        'BadName' => [
                            'run' => PostDeployTaskRunEnum::NEVER,
                        ],
                    ],
                ],
            ],
        ]);
    }

    public function testMediaDefaultsAllowTheSameFileTypesAndSizeAsBefore(): void
    {
        $config = $this->processConfiguration([]);

        $this->assertSame(
            [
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
            ],
            $config['media']['allowed_mime_types'],
        );
        $this->assertSame('30M', $config['media']['max_upload_size']);
    }

    public function testMediaAllowedMimeTypesFromProjectReplaceTheDefaults(): void
    {
        $config = $this->processConfiguration([
            [
                'media' => [
                    'allowed_mime_types' => ['image/png'],
                ],
            ],
        ]);

        $this->assertSame(['image/png'], $config['media']['allowed_mime_types']);
    }

    public function testWysiwygModeDefinedAgainReplacesTheWholeModeAndKeepsTheOthers(): void
    {
        $config = $this->processConfiguration([
            [
                'wysiwyg' => [
                    'modes' => [
                        'simple' => ['toolbar' => ['bold', 'superscript']],
                        'perex' => ['toolbar' => ['image']],
                    ],
                ],
            ],
        ]);

        $this->assertSame(['toolbar' => ['bold', 'superscript'], 'styles' => []], $config['wysiwyg']['modes']['simple']);
        $this->assertSame(['default', 'simple', 'perex'], array_keys($config['wysiwyg']['modes']));
    }

    public function testWysiwygWithoutBuiltInModeIsRefused(): void
    {
        $this->expectException(InvalidConfigurationException::class);
        $this->expectExceptionMessage('"default", "simple" are required');

        (new Processor())->processConfiguration(new Configuration(), [
            ['wysiwyg' => ['modes' => ['default' => ['toolbar' => ['bold']]], 'image_widths' => [480], 'image_default_width' => 480]],
        ]);
    }

    /**
     * @param array<string, string> $style
     */
    #[DataProvider('getInvalidWysiwygStyleData')]
    public function testInvalidWysiwygStyleIsRefused(array $style, string $expectedMessage): void
    {
        $this->expectException(InvalidConfigurationException::class);
        $this->expectExceptionMessage($expectedMessage);

        $this->processConfiguration([
            ['wysiwyg' => ['modes' => ['default' => ['toolbar' => ['image'], 'styles' => [$style]]]]],
        ]);
    }

    /**
     * @return iterable<string, array{style: array<string, string>, expectedMessage: string}>
     */
    public static function getInvalidWysiwygStyleData(): iterable
    {
        yield 'missing title' => [
            'style' => ['name' => 'rounded', 'element' => 'image', 'class_name' => 'image-rounded'],
            'expectedMessage' => '"title"',
        ];

        yield 'unknown element' => [
            'style' => ['name' => 'rounded', 'title' => 'Rounded', 'element' => 'video', 'class_name' => 'image-rounded'],
            'expectedMessage' => '"video" is not allowed',
        ];
    }

    /**
     * @param array<int, array<string, mixed>> $configs
     * @return array<string, mixed>
     */
    private function processConfiguration(array $configs): array
    {
        return (new Processor())->processConfiguration(
            new Configuration(),
            [self::getMinimalWysiwygConfig(), ...$configs],
        );
    }

    /**
     * @return array<string, mixed>
     */
    public static function getMinimalWysiwygConfig(): array
    {
        return [
            'wysiwyg' => [
                'modes' => [
                    'default' => ['toolbar' => ['bold']],
                    'simple' => ['toolbar' => ['bold']],
                ],
                'image_widths' => [480],
                'image_default_width' => 480,
            ],
        ];
    }
}
