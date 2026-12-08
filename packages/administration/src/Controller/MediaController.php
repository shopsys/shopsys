<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Controller;

use Shopsys\FrameworkBundle\Component\Media\Enum\MediaConflictResolutionEnum;
use Shopsys\FrameworkBundle\Component\Media\Exception\InvalidMediaOperationException;
use Shopsys\FrameworkBundle\Component\Media\Exception\MediaItemAlreadyExistsException;
use Shopsys\FrameworkBundle\Component\Media\MediaAccessChecker;
use Shopsys\FrameworkBundle\Component\Media\MediaConfig;
use Shopsys\FrameworkBundle\Component\Media\MediaFacade;
use Shopsys\FrameworkBundle\Component\Media\MediaItem;
use Shopsys\FrameworkBundle\Component\Media\MediaUrlProvider;
use Shopsys\FrameworkBundle\Component\Router\Security\Attribute\CsrfProtection;
use Shopsys\FrameworkBundle\Component\Security\Attribute\RequireRole;
use Shopsys\FrameworkBundle\Component\Security\Role\SystemRole;
use Shopsys\FrameworkBundle\Component\String\TransformStringHelper;
use Shopsys\FrameworkBundle\Controller\Admin\AdminBaseController;
use Shopsys\FrameworkBundle\Twig\FileThumbnail\FileThumbnailExtension;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\HttpFoundation\HeaderUtils;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Routing\Attribute\Route;

class MediaController extends AdminBaseController
{
    public function __construct(
        protected readonly MediaFacade $mediaFacade,
        protected readonly MediaAccessChecker $mediaAccessChecker,
        protected readonly MediaUrlProvider $mediaUrlProvider,
        protected readonly FileThumbnailExtension $fileThumbnailExtension,
        protected readonly TransformStringHelper $transformStringHelper,
        protected readonly MediaConfig $mediaConfig,
    ) {
    }

    #[Route(path: '/media/', name: 'admin_media_list', methods: ['get'])]
    #[RequireRole(SystemRole::ADMIN)]
    public function listAction(): Response
    {
        $this->mediaAccessChecker->denyUnlessHasAccess();

        return $this->render('@ShopsysAdministration/content/media/list.html.twig', $this->getManagerViewParameters());
    }

    #[Route(path: '/media/picker', name: 'admin_media_picker', methods: ['get'])]
    #[RequireRole(SystemRole::ADMIN)]
    public function pickerAction(): Response
    {
        $this->mediaAccessChecker->denyUnlessHasAccess();

        return $this->render('@ShopsysAdministration/content/media/picker.html.twig', $this->getManagerViewParameters());
    }

    #[Route(path: '/media/items', name: 'admin_media_items', methods: ['get'], condition: 'request.isXmlHttpRequest()')]
    #[RequireRole(SystemRole::ADMIN)]
    public function itemsAction(Request $request): Response
    {
        $this->mediaAccessChecker->denyUnlessHasAccess();

        return $this->executeMediaOperation(fn () => array_map(
            $this->createItemData(...),
            $this->mediaFacade->getItems($request->query->getString('path')),
        ));
    }

    #[Route(path: '/media/upload', name: 'admin_media_upload', methods: ['post'], condition: 'request.isXmlHttpRequest()')]
    #[RequireRole(SystemRole::ADMIN)]
    #[CsrfProtection]
    public function uploadAction(Request $request): Response
    {
        $this->mediaAccessChecker->denyUnlessHasAccess();

        $uploadedFile = $request->files->get('file');

        if (!$uploadedFile instanceof UploadedFile) {
            return new JsonResponse(['message' => t('No file was uploaded.')], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        return $this->executeMediaOperation(fn () => $this->mediaFacade->upload(
            $request->request->getString('path'),
            $uploadedFile,
            $this->getConflictResolution($request),
        ));
    }

    #[Route(path: '/media/create-directory', name: 'admin_media_create_directory', methods: ['post'], condition: 'request.isXmlHttpRequest()')]
    #[RequireRole(SystemRole::ADMIN)]
    #[CsrfProtection]
    public function createDirectoryAction(Request $request): Response
    {
        $this->mediaAccessChecker->denyUnlessHasAccess();

        return $this->executeMediaOperation(fn () => $this->mediaFacade->createDirectory(
            $request->request->getString('path'),
            $request->request->getString('name'),
        ));
    }

    #[Route(path: '/media/rename', name: 'admin_media_rename', methods: ['post'], condition: 'request.isXmlHttpRequest()')]
    #[RequireRole(SystemRole::ADMIN)]
    #[CsrfProtection]
    public function renameAction(Request $request): Response
    {
        $this->mediaAccessChecker->denyUnlessHasAccess();

        return $this->executeMediaOperation(fn () => $this->mediaFacade->rename(
            $request->request->getString('path'),
            $request->request->getString('name'),
            $this->getConflictResolution($request),
        ));
    }

    #[Route(path: '/media/move', name: 'admin_media_move', methods: ['post'], condition: 'request.isXmlHttpRequest()')]
    #[RequireRole(SystemRole::ADMIN)]
    #[CsrfProtection]
    public function moveAction(Request $request): Response
    {
        $this->mediaAccessChecker->denyUnlessHasAccess();

        return $this->executeMediaOperation(fn () => $this->mediaFacade->move(
            $request->request->getString('path'),
            $request->request->getString('target'),
            $this->getConflictResolution($request),
        ));
    }

    #[Route(path: '/media/delete', name: 'admin_media_delete', methods: ['post'], condition: 'request.isXmlHttpRequest()')]
    #[RequireRole(SystemRole::ADMIN)]
    #[CsrfProtection]
    public function deleteAction(Request $request): Response
    {
        $this->mediaAccessChecker->denyUnlessHasAccess();

        return $this->executeMediaOperation(fn () => $this->mediaFacade->delete($request->request->getString('path')));
    }

    #[Route(path: '/media/download', name: 'admin_media_download', methods: ['get'])]
    #[RequireRole(SystemRole::ADMIN)]
    public function downloadAction(Request $request): StreamedResponse
    {
        $this->mediaAccessChecker->denyUnlessHasAccess();

        $path = $request->query->getString('path');

        try {
            $stream = $this->mediaFacade->readStream($path);
        } catch (InvalidMediaOperationException $exception) {
            throw new NotFoundHttpException($exception->getMessage(), $exception);
        }

        $name = basename($path);

        return new StreamedResponse(static function () use ($stream): void {
            fpassthru($stream);
            fclose($stream);
        }, Response::HTTP_OK, [
            'Content-Type' => 'application/octet-stream',
            'Content-Disposition' => HeaderUtils::makeDisposition(
                HeaderUtils::DISPOSITION_ATTACHMENT,
                $name,
                $this->transformStringHelper->safeFilename($name) ?: 'file',
            ),
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    /**
     * @return array{allowedExtensions: string[], maxUploadSizeInBytes: int}
     */
    protected function getManagerViewParameters(): array
    {
        return [
            'allowedExtensions' => $this->mediaConfig->getAllowedExtensions(),
            'maxUploadSizeInBytes' => $this->mediaConfig->getMaxUploadSizeInBytes(),
        ];
    }

    protected function executeMediaOperation(callable $operation): Response
    {
        try {
            $result = $operation();
        } catch (MediaItemAlreadyExistsException $exception) {
            return new JsonResponse(['suggestedName' => $exception->getSuggestedName()], Response::HTTP_CONFLICT);
        } catch (InvalidMediaOperationException $exception) {
            return new JsonResponse(['message' => $exception->getMessage()], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        return is_array($result) ? new JsonResponse($result) : new Response(null, Response::HTTP_NO_CONTENT);
    }

    /**
     * @return array{name: string, path: string, isDirectory: bool, size: int|null, lastModified: int|null, url: string|null, thumbnailUrl: string|null, iconType: string|null}
     */
    protected function createItemData(MediaItem $mediaItem): array
    {
        if ($mediaItem->isDirectory) {
            return [
                'name' => $mediaItem->name,
                'path' => $mediaItem->path,
                'isDirectory' => true,
                'size' => $mediaItem->size,
                'lastModified' => $mediaItem->lastModified,
                'url' => null,
                'thumbnailUrl' => null,
                'iconType' => null,
            ];
        }

        return [
            'name' => $mediaItem->name,
            'path' => $mediaItem->path,
            'isDirectory' => false,
            'size' => $mediaItem->size,
            'lastModified' => $mediaItem->lastModified,
            'url' => $this->mediaUrlProvider->getUrl($mediaItem->path),
            'thumbnailUrl' => $this->mediaUrlProvider->getThumbnailUrl($mediaItem->path),
            'iconType' => $this->fileThumbnailExtension->getIconTypeByFilename($mediaItem->name),
        ];
    }

    protected function getConflictResolution(Request $request): string
    {
        return $request->request->getString('conflict', MediaConflictResolutionEnum::ASK);
    }
}
