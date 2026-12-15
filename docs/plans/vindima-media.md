# Project Vindima: Media (elFinder replacement) Implementation Plan

## Overview

Media replaces elFinder (SSP-4646, AC2). It is a simple file manager in the administration design that works directly over the existing Flysystem storage `wysiwyg_filesystem` (local disk or S3), on the files elFinder created. It is one component with two modes: a page under Files → Media and a picker that the old CKEditor and GrapesJS open instead of elFinder. elFinder is removed at the end of this plan, so Media can be released on its own if we decide so.

This is the first part of Project Vindima. The Tiptap WYSIWYG (AC1) and the block editor (AC3) follow in their own plans.

## Current State Analysis

- elFinder (`helios-ag/fm-elfinder-bundle`, `barryvdh/elfinder-flysystem-driver`) is opened only from editors. It has no menu page.
    - CKEditor 4 opens it as a popup through `filebrowserBrowseRoute: elfinder` (`project-base/app/config/packages/fos_ck_editor.yaml:9,35`) and gets the URL back through `window.opener.CKEDITOR.tools.callFunction` (`project-base/app/templates/bundles/FMElfinderBundle/Elfinder/ckeditor.html.twig:18-36`).
    - GrapesJS opens it in an iframe inside `ModalWindow` (`project-base/app/assets/js/admin/grapesjs/GrapesWebEditor.js:123-160`, `GrapesMailEditor.js:119-156`). The URL comes from `data-elfinder-url` (`packages/administration/templates/form/type/GrapesJs{,Mail}Type.html.twig:8`) and is returned through `window.document.fileManagerInsertImageCallback(selector, url)`.
- Storage: `wysiwyg_filesystem` = `MainFilesystemFactory::create('%shopsys.filemanager_upload_dir%')` (`packages/framework/src/Resources/config/services.yaml:1003-1009`), i.e. `web/content/wysiwyg`. On S3 it gets its adapter from the `s3-bridge` decorator; `google-cloud-bundle` has another decorator.
- elFinder stores its thumbnails in `content/wysiwyg/_thumbnails` and hides that folder and dotfiles (`fm_elfinder.yaml:38-44`).
- elFinder accepts any name that does not start with a dot. Existing files can contain spaces, diacritics and uppercase letters. Their URLs are built with `rawurlencode` per path segment (`VolumeDriver.php:300-302`) and are stored as absolute URLs in HTML.
- Access: anyone with CREATE or EDIT permission in any role (`ElfinderController.php:64-69`). The routes are in `AccessControlConfiguration::DEFAULT_EXCLUDED_ROUTES`.
- Allowed MIME types (`fm_elfinder.yaml:21-37`, 16 entries) and `upload_max_size: 30M`. PHP and nginx allow 32M. Uploads are serial (`upload_max_conn: -1`).

## Desired End State

- Files → Media shows the storage root. An admin can:
    - create, rename, move and delete folders;
    - upload one or more files by drag and drop or by file selection;
    - rename, move, delete and download files;
    - copy a file's absolute URL;
    - filter the current folder by name and sort it by name, size or modification time;
    - select several items and move or delete them at once, also by dragging them onto a folder;
    - upload whole folders by drag and drop.
- Images show a thumbnail served by `imageResizer` (`?width=256`). Other files show a type icon.
- On a name collision (upload, rename, move), the admin chooses between overwriting and saving as `name-1.ext`.
- In CKEditor (both configs) and in GrapesJS (web and mail), "browse server" opens the Media picker. Selecting a file inserts its absolute URL.
- elFinder, its bundle, routes, configs, templates and composer dependencies are gone.
- Existing files, including names with spaces and diacritics, are listed, previewed and keep working URLs.

Verification: run the automated checks in each phase, then do the manual test steps under _Testing Strategy_ on a local environment, and on S3 if available.

### Key Discoveries

- **Listing:** `Filesystem::listContents` returns a lazy `DirectoryListing`.
    - On S3, a shallow listing is a paginated `ListObjectsV2` with `Delimiter '/'` (1,000 keys per page). Items have size and last-modified time but **no MIME type**; `mimeType()` costs one `HeadObject` per file. The local adapter does not return a MIME type either.
    - So the MIME type is derived from the extension.
- **Paging:** neither storage supports offset paging. S3 has only a forward-only token, and the local adapter lists in no defined order. The server therefore reads the whole folder and sorts it.
- **Folders on S3:**
    - Folders are virtual: `createDirectory` writes a `dir/` marker object.
    - `move()` copies and deletes **one key**, so it fails for a folder prefix. Folder rename and move must move each file (deep listing), then create the new folder and delete the old one.
    - `copy`/`move` read the ACL per file unless visibility is passed explicitly (`Filesystem::resolveConfigForMoveAndCopy`). Pass `Visibility::PUBLIC`, as `CreateApplicationDirectoriesCommand.php:60` does.
- **Overwrites:** POSIX `rename` and S3 copy overwrite the target silently. The collision check has to run before rename and move, not only before upload.
- **Path traversal:** `WhitespacePathNormalizer` throws `PathTraversalDetected` and `CorruptedPathDetected`. Names must still be validated: no `/`, `\`, NUL, `.`/`..`, and no leading dot.
- **File type check:** elFinder checks the MIME type from the **extension** on upload _and_ on rename (`elFinderVolumeDriver.class.php:2310,2389,2492`). Without the check on rename, a renamed `.html` file would be stored XSS.
- **Route access:**
    - Admin routes without access rules are denied (`RouteAccessChecker::hasAccess`).
    - `RequireRole` with several roles is an AND, so "any role with CREATE/EDIT" cannot be expressed as an attribute.
    - Precedent for the check in code: `ElfinderController::denyUnlessHasFileManagerAccess()` (`ElfinderController.php:64-69`).
- **CSRF:** `#[CsrfProtection]` reads `routeCsrfToken` only from the query string or a POST form field (`RouteCsrfProtector.php:22,47-48`), never from a JSON body or a header.
- **XHR access denial:** `AccessDeniedHandler` returns 403 only for XHR (`X-Requested-With: XMLHttpRequest`), so the JS must send that header.
- **Admin JS:**
    - Stimulus controllers in `packages/administration/assets/src/controllers/` are registered automatically (`project-base/app/assets/stimulus_bootstrap.js:7-14`).
    - Helpers to reuse: `ModalWindow` (several buttons), `ConfirmWindow`, the `fetch` pattern in `order_detail_tabs_controller.js:57-77`, and `Translator` from `bazinga-translator`.
    - There is no JS toast API for fetch responses.
- **Picker page:** the picker must work as a standalone page without admin chrome. CKEditor opens a popup and GrapesJS an iframe. Use `@ShopsysAdministration/layout/layout_window.html.twig`, as `content/filePicker/list.html.twig:1` does.
- **CKEditor dialogs:** they fall back to `filebrowserBrowseUrl` for the Image, Link and Flash dialogs. So the picker opened from CKEditor offers every allowed type, not only images. CKEditor appends `CKEditor`, `CKEditorFuncNum` and `langCode` to the query.
- **`imageResizer.php` encoding:** the script puts the already-decoded `$_SERVER['DOCUMENT_URI']` into the imgproxy and CDN URLs without encoding (`:26,67,86`). Thumbnails of files with spaces, `@`, `%` or `?` would break.
- **Absolute URL:** the pattern is `CdnFacade::resolveDomainUrlForAssets($domain->getDomainConfigById(Domain::FIRST_DOMAIN_ID))` (`ImageFacade.php:191`). It returns the CDN or the first domain's base URL. `shopsys.filemanager_upload_web_dir` = `content/wysiwyg` (no leading slash).
- **Download:** stream it as `UploadedFileResponseFactory::createInlineViewResponse` does (`readStream` + `fpassthru`, `HeaderUtils::makeDisposition`). `createDownloadResponse` loads the whole file into memory.
- **Unit tests:** `league/flysystem-memory` is not installed. Pattern: a `LocalFilesystemAdapter` in a temp dir (`VolumeDriverTest.php:36-62`).

## What We're NOT Doing

- No DB entity, no file IDs, no usage tracking. Rename, move and delete do not warn about or rewrite links in content (decision 2026-12-04).
- No merge with the existing "Soubory" (`UploadedFile`) module.
- No new admin role. Permissions are the same as elFinder today.
- No stored thumbnails. The elFinder `_thumbnails` folder is deleted once by a post-deploy task (phase 5).
- No recursive search. The filter applies to the current folder only.
- No server-side paging. Paging is not possible on S3 (see _Key Discoveries_).
- No sanitising of names on upload or on the server. Names are kept as uploaded, as elFinder did. The name dialogs only suggest a web-safe name, computed in the browser (decision 2026-12-08).
- No creation time. Flysystem has none (S3 and local disk cannot provide it), so the requested "created" sort is a sort by last modification time. On S3 a move or rename copies the file, so it gets a new modification time.
- No locking against concurrent uploads with the same name. The last write wins, as with elFinder.
- No changes to CKEditor or GrapesJS beyond pointing them to the picker. Their replacement is AC1 and AC3.
- No Jest setup in `packages/administration/assets`. The JS is verified manually in the browser (see the phase 2 manual criteria); storage logic is tested in PHP.

## Implementation Approach

Bottom-up, one reviewable commit (or small group of commits) per phase:

1. Storage logic with unit tests.
2. Admin page.
3. Thumbnails.
4. Picker and bridges.
5. elFinder removal and upgrade notes.

The work happens on a feature branch based on `21.0`, without the prototype branch `pk/content-editor-impl`. Nothing from its `Media` component is reused.

### Design decisions

- **Reuse the storage:** Media uses the existing `wysiwyg_filesystem` service. Local, S3 and Google Cloud keep working through the existing factory decorators, and the files elFinder wrote are the same files (AC2.6).
- **No parallel URL logic:**
    - URLs come from one `MediaUrlProvider`, which follows the `ImageFacade::getImageUrl` pattern and encodes each path segment with `rawurlencode` like `VolumeDriver`. URLs of existing files therefore stay the same.
    - Inserted URLs are absolute (decision 2026-12-04). The CDN rewrite on save (`WysiwygCdnDataTransformer`) keeps working unchanged.
- **MIME from the extension:**
    - Listing needs no MIME type at all: the thumbnail and the icon are decided by the extension, so the hot path makes no per-file storage request. File type checks use Symfony `MimeTypes` by extension, as `AbstractUploadedFileFacade::getMimeTypeByExtension()` does.
    - Upload and rename check only the extension-derived MIME type, as elFinder does with its Flysystem driver. A content check would reject valid files, such as an empty `.txt` (`application/x-empty`).
- **Type icons:** reuse the extension → icon mapping of `FileThumbnailExtension::getIconTypeByFilename()` (made `public`) instead of a second mapping. The mapping itself is not extended, so the "Soubory" module stays unchanged; unmapped types use the existing `all` icon.
- **Listing cost:** a request reads one folder once: `ceil(n/1000)` `ListObjectsV2` calls on S3 and no `HeadObject` calls. The JSON is compact. Filtering and chunked rendering (about 100 items per chunk, more when an `IntersectionObserver` sentinel is reached) run in the browser, and thumbnails use `loading="lazy"`.
- **Access:**
    - Every action has `#[RequireRole(SystemRole::ADMIN)]` and calls one `MediaAccessChecker`. It holds the elFinder rule: any role with CREATE/EDIT on `AdminContext`.
    - The menu subscriber uses the same checker, so the menu, page, picker and endpoints cannot disagree.
- **CSRF:** every mutating endpoint has `#[CsrfProtection]`. The page renders URLs with `routeCsrfToken` as Stimulus values. Requests send `FormData`, which upload needs anyway.
- **Menu:** a subscriber on `ConfigureMenuEvent::SIDE_MENU_ROOT` adds the item into the Files section (`SideMenuBuilder::ROOT_FILE`, decision 2026-12-08), following `packages/mcp/src/EventSubscriber/AdminMenuSubscriber.php`. The `SideMenuBuilder` constructor stays unchanged.
- **Configuration:**
    - `shopsys_framework.media.allowed_mime_types` and `max_upload_size` use `defaultValue`, not `prepend`, so a project can also remove a type.
    - The defaults are the current elFinder list and `30M`.
    - `max_upload_size` cannot be empty, because an empty value would mean 0 bytes and reject every upload.
- **Picker:** one page, two callbacks:
    - `window.opener.CKEDITOR.tools.callFunction` when `CKEditorFuncNum` is in the query;
    - `window.parent.document.fileManagerInsertImageCallback` in an iframe;

## Phase 1: Storage logic (`framework/src/Component/Media`)

### Overview

The service layer over `wysiwyg_filesystem`, with validation, collision handling and configuration. It has no UI.

### Changes Required

#### 1. Configuration

**Files:**

- `packages/framework/src/DependencyInjection/Configuration.php`: add `addMediaSection()` in the shape of `addProductSection` (`:46-65`).
- `packages/framework/src/DependencyInjection/ShopsysFrameworkExtension.php`: pass the values to `MediaConfig` (pattern `:106`, `:179-183`).
- `packages/framework/src/Resources/config/services.yaml`: register `MediaConfig: ~` and pass `$filesystem: '@wysiwyg_filesystem'` to `MediaFacade`.

```php
$rootNode->children()
    ->arrayNode('media')->addDefaultsIfNotSet()->children()
        ->arrayNode('allowed_mime_types')->scalarPrototype()->end()->defaultValue([/* fm_elfinder.yaml:21-37 */])->end()
        ->scalarNode('max_upload_size')->defaultValue('30M')->end()
    ->end()->end();
```

#### 2. Media component

**Directory:** `packages/framework/src/Component/Media/`

| Class                              | Responsibility                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MediaFacade`                      | `getItems(string $directory): MediaItem[]`, `createDirectory($parent, $name)`, `upload($directory, UploadedFile $file, string $conflictResolution)`, `rename($path, $newName, string $conflictResolution)`, `move($path, $targetDirectory, string $conflictResolution)`, `delete($path)`, `readStream($path)`. Name and path validation are protected methods of the facade: empty names, `/`, `\`, control and invisible characters (`\p{C}`, as Flysystem), a leading dot (also covers `.` and `..`) and names over 255 bytes are rejected; files also need an allowed extension. |
| `MediaItem`                        | Value object: name, path, isDirectory, size (bytes, `null` for folders), lastModified (Unix timestamp, `null` when the storage does not report it, e.g. S3 folders). Size and time come from the attributes `listContents()` already returns (`FileAttributes::fileSize()`, `StorageAttributes::lastModified()`), so the listing makes no extra storage request.                                                                                                                                                                                                                    |
| `Enum/MediaConflictResolutionEnum` | Shopsys enum (`AbstractEnum`): `ASK`, `OVERWRITE`, `RENAME`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `MediaConfig`                      | Allowed MIME types and max upload size (bytes, parsed from `30M`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `MediaUrlProvider`                 | `getUrl($path)` and `getThumbnailUrl($path)` (`getUrl($path)` + `?width=256`). Both use the CDN when configured, otherwise the first domain's base URL. Paths are encoded per segment with `rawurlencode`.                                                                                                                                                                                                                                                                                                                                                                          |
| `MediaAccessChecker`               | `hasAccess(): bool`, `denyUnlessHasAccess()`. The rule moves from `ElfinderController::denyUnlessHasFileManagerAccess`.                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `Exception/*`                      | `MediaItemAlreadyExistsException` (carries `suggestedName`, the only error the UI handles differently) and `InvalidMediaOperationException` (translated message: not found, disallowed type, too large, invalid name, folder moved into itself or into a descendant)                                                                                                                                                                                                                                                                                                                |

Rules:

- Every class is non-final, with `protected` members (package conventions).
- **Hidden entries:** any name starting with `.` at any depth. Such entries are hidden from listing, cannot be targeted, and cannot be created through rename or a new folder.
- **Sorting:** folders first, then `strnatcasecmp` by name.
- **Collisions:**
    - With `ASK`, an existing target throws `MediaItemAlreadyExistsException` with `suggestedName`. The name is computed from **one** shallow listing of the target folder (`name-1.ext`, `name-2.ext`, … matching elFinder's `uniqueName($dst, $name, '-', false)`).
    - With `RENAME`, the suggested name is used.
    - A numbered name is shortened so that it stays within 255 bytes.
    - With `OVERWRITE`, the target is replaced. This applies to files only. An existing target folder on folder rename or move is always an error.
- **Folder rename and move:** deep `listContents` → `move` each file with `[Config::OPTION_VISIBILITY => Visibility::PUBLIC]` → `createDirectory(new)` → `deleteDirectory(old)`. The same code runs on local disk and S3.
- **Names are never changed by the server.** The web-safe name is only a suggestion computed in the browser (phase 2b). Upload and rename store the name as sent, after validation.
- **Upload:**
    - The size is checked against `MediaConfig`.
    - A failed PHP upload (`UploadedFile::isValid()`) is rejected with a message.
    - The extension-derived MIME type must be in the allowed list (`image/jpg` stays in the list as before).
    - The file is written with `writeStream(path, fopen(...,'rb'))`.

### Success Criteria

#### Automated Verification

- [ ] Unit tests pass: `docker compose exec php-fpm php phing tests-unit`
- [ ] Coding standards pass: `docker compose exec php-fpm php phing standards-fix`
- [ ] PHPStan passes on changed files: `docker compose exec php-fpm vendor/bin/phpstan analyse -c phpstan.neon --level=5 --memory-limit=2G <changed files>`

#### Manual Verification

- [ ] Review the facade API before UI work starts.

---

## Phase 2: Admin page Files → Media

### Overview

The page, the JSON endpoints, the Stimulus controller and the menu item.

### Changes Required

#### 1. Controller

**File:** `packages/administration/src/Controller/MediaController.php`. It extends `AdminBaseController`, following `ProductReviewPolicyController.php:22-35`. Route names are explicit, so the HTTP smoke test covers the page (`RouteConfigCustomization.php:73-76`).

| Route                                | Method          | Notes                                                                                                                                                                                                                           |
| ------------------------------------ | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `admin_media_list` `/media/`         | GET             | page (`content/media/list.html.twig`)                                                                                                                                                                                           |
| `admin_media_items` `/media/items`   | GET, XHR        | `?path=` → JSON list of `MediaItem` (`name`, `path`, `isDirectory`, `size`, `lastModified`) + `url` + `thumbnailUrl` + `iconType`                                                                                               |
| `admin_media_upload` `/media/upload` | POST, XHR, CSRF | `file`, `path`, `conflict`; 409 + `suggestedName` on collision                                                                                                                                                                  |
| `admin_media_create_directory`       | POST, XHR, CSRF | `path`, `name`                                                                                                                                                                                                                  |
| `admin_media_rename`                 | POST, XHR, CSRF | `path`, `name`, `conflict`                                                                                                                                                                                                      |
| `admin_media_move`                   | POST, XHR, CSRF | `path`, `target`, `conflict`                                                                                                                                                                                                    |
| `admin_media_delete`                 | POST, XHR, CSRF | `path`                                                                                                                                                                                                                          |
| `admin_media_download`               | GET             | streamed with `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff`; a plain `<a download>` is not enough, because the file URL is on the CDN or the first domain and browsers ignore `download` cross-origin |

Rules:

- Every action has `#[RequireRole(SystemRole::ADMIN)]` and calls `MediaAccessChecker::denyUnlessHasAccess()`.
- Mutating actions have `#[CsrfProtection]`. XHR routes have `condition: 'request.isXmlHttpRequest()'`.
- `MediaItemAlreadyExistsException` maps to 409 with `suggestedName`; `InvalidMediaOperationException` maps to 422 with its message.

#### 2. Icon mapping reuse

**File:** `packages/framework/src/Twig/FileThumbnail/FileThumbnailExtension.php`

**Change:** `getIconTypeByFilename()` becomes `public`, so the controller adds `iconType` to each listed file. The mapping is not changed. The controller also adds `url` and `thumbnailUrl` (`null` for files without a thumbnail) from `MediaUrlProvider`.

#### 3. Menu

**File:** `packages/administration/src/Component/Media/MediaMenuSubscriber.php` on `ConfigureMenuEvent::SIDE_MENU_MARKETING`. It adds `media` → `admin_media_list` with the label `t('Media')` (Czech: Média) only when `MediaAccessChecker::hasAccess()` passes.

#### 4. Phase 2b: the Media UI

Phase 2a (controller, menu, functional tests) is committed. Phase 2b builds the UI on top of it and makes the small backend changes the UI needs (section 5). The requirements below come from the review of the first UI draft (decisions 2026-12-08 in the task brief); each one states the behaviour that must hold, not only the widget. Do not add features beyond this list.

**Files:**

- `packages/administration/templates/content/media/list.html.twig`: the page (exists, renders `_manager.html.twig`).
- `packages/administration/templates/content/media/_manager.html.twig`: the shared component, reused by the phase 4 picker. Its root has `data-controller="media-manager"` and Stimulus values for the URLs of every endpoint (the mutating ones through `protectedUrl()`), the allowed extensions (Array value) and the max upload size in bytes (Number value).
- `packages/administration/assets/src/controllers/media_manager_controller.js`: the Stimulus controller. Pure helpers (web-safe name, extension handling, size formatting) may live in a separate module next to it.
- `packages/administration/assets/src/styles/media.scss` with a `.media-` prefix, imported in `main.scss`. Prefer Tabler/Bootstrap utilities and components; add SCSS only for what they do not cover.
- `packages/administration/translations/messages.{cs,en,sk}.po` (`php phing translations-dump`, then fill cs and sk).

##### 4.1 Layout

1. **Toolbar** above the file area: Bootstrap `btn-toolbar` (`role="toolbar"`) made of `btn-group`s, wrapping on narrow screens. Groups, left to right:
    - Reload (re-reads the current folder);
    - New folder, Upload files (opens the file dialog);
    - Select all, Select none;
    - actions on the selection: Copy URL, Download, Rename, Move, Delete (4.4 says when each is enabled);
    - sort: one select with six orders (4.8);
    - the name filter (`input type=search`) at the end.

    Icon-only buttons have `title` and `aria-label`.

2. **Breadcrumb** (`breadcrumb breadcrumb-arrows`) from the root "Media" to the current folder; every crumb except the current one navigates.
3. **File area:** a `card`. The card body holds the grid of tiles. It is the drop zone for OS files and is visually distinct from the rest of the page. The drop hint ("You can also drop files here…") is in the `card-footer` (small, secondary text), so it does not blend with the tiles.
4. **Messages:** errors in an inline `alert alert-danger`, progress in an `alert alert-info` (`role="status"`), both above the card. There is no JS toast API for fetch.
5. **Empty states:** Tabler `.empty` component (`empty-icon`, `empty-title`, `empty-subtitle`, `empty-action`) inside the card body, as in `datagrid/grid.html.twig`:
    - empty folder: title "This folder is empty.", subtitle telling the user to drop files here or upload them, action button Upload files;
    - filter without match: title "No items match the filter.".

##### 4.2 Tiles

- Grid of cards (`auto-fill`, min width about 10rem). Folders first, then files, in the chosen sort order.
- **Up tile:** when the current folder is not the root, the first tile is "..", with a folder-up icon. A click goes to the parent folder. It cannot be selected. It is a drop target for moving (4.6).
- Each tile shows:
    - the preview: image thumbnail (`thumbnailUrl`, `loading="lazy"`, falls back to the type icon when it fails to load) or the folder / file-type icon coloured by its `file-icon-<type>` class (the class must be on the `svg` itself, otherwise the preview's `color` wins);
    - a **type ribbon** (not a badge; decision 2026-12-08) with the uppercase extension (`JPG`, `PDF`, …) for files: Tabler `ribbon` on the card (Tabler 1.7.4 has `ribbon`, `ribbon-top`, `ribbon-bottom`, `ribbon-start`, `ribbon-bookmark`; the default position is the end side; with a `bg-*` colour); folders have no ribbon;
    - the name (one line, truncated, full name in `title`);
    - no permanent size or date; they are shown on demand: the tile's `title` tooltip contains the name, and for files also the size (human readable, e.g. "1.2 MB") and the modification date in the admin locale (parts with a `null` value are left out);
    - a selection checkbox (`form-check-input`) in the corner, visible on hover and when selected.
- The tile has `aria-label` with the item name and the thumbnail `img` has `alt` with the item name, both set through the DOM.
- **No per-tile action buttons.** All actions are in the toolbar and work on the selection.
- A selected tile is clearly highlighted (e.g. `card-active` or a primary border).

##### 4.3 Selection and opening

- Click on a tile selects only that tile. Clicking its checkbox, or Ctrl/Cmd+click, adds it to the selection or removes it.
- Select all selects the **visible** items (after filtering), including those not rendered yet by the chunked rendering. Select none clears the selection.
- Selection is kept as data (a set of paths), not in the DOM, because tiles are rendered lazily. It is cleared on navigation. After a reload it keeps only still existing paths. When the filter changes, it keeps only the items that are still visible, so an action never touches an item the user cannot see.
- **Double-click** on a tile: a folder opens; a file opens in a new tab (`url`, `rel="noopener"`). A single click never opens anything.
- The image or link inside a tile must not be natively draggable (`draggable="false"`); the tile itself is draggable (4.6).

##### 4.4 Actions

| Action     | Enabled when               | Behaviour                                                                                                                                                                                                                                                                       |
| ---------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Copy URL   | exactly one file selected  | `navigator.clipboard.writeText(url)`, then a status message; a failure shows an error                                                                                                                                                                                           |
| Download   | exactly one file selected  | navigates to the download route (`?path=`)                                                                                                                                                                                                                                      |
| Rename     | exactly one item selected  | name dialog (4.5)                                                                                                                                                                                                                                                               |
| Move       | at least one item selected | target folder dialog: browses folders from the root, with "..", and does not offer the selected folders; "Move here" moves all selected items into the folder open in the dialog                                                                                                |
| Delete     | at least one item selected | one `ConfirmWindow` naming the item, or giving the count for several items (`Translator.transChoice` with cs and sk plural forms), and warning that folders are deleted with their content; then one request per item; a double click on "Yes" must not send the requests twice |
| New folder | always                     | name dialog (4.5) without extension handling; a `/` in the name creates nested folders (4.5)                                                                                                                                                                                    |

**Operations queue:** uploads, moves, deletes, renames and new folders all run through one sequential queue, one item per request, through the existing single-item endpoints (no new batch endpoint). While it runs, Rename, Move, Delete and New folder are disabled; uploads and drops are appended to it; navigation stays allowed. The target folder of each queued item is fixed when it is queued. Every failed item adds an error line prefixed with its name (its relative path for folder uploads), the rest continue. When the queue is empty, the folder open at that moment is reloaded once.

##### 4.5 Dialogs

- **`ModalWindow` is used unchanged.** Each dialog is wrapped in a Promise that resolves on `hidden.bs.modal` (`element.one`) with the button that was clicked, or with "cancel" when the dialog was closed by X, Escape or the backdrop. The next dialog opens only after the previous Promise resolved, never from inside a button's `event`.
- Every name shown in a dialog (title, content, button text) is escaped, and an input value is set through the DOM (`.value`), **never interpolated into the HTML**: names may contain `"`, `<`, `&`.

**Name dialog (New folder, Rename):**

- A text input, focused in a `shown.bs.modal` handler. For a file, only the **base name is selected** (not the extension), as macOS Finder does. Enter in the input clicks the submit button when the name is valid.
- **Validation as you type**, before any request: an invalid name gets `is-invalid` with the message in an `invalid-feedback` element, and the submit button gets the `disabled` class. Invalid: an empty name, a name starting with a dot, or containing `/` or `\` (for New folder, `/` is allowed as a separator, see below). For a file also an extension that is not allowed; the message lists the allowed extensions (e.g. "Allowed extensions: jpg, png, pdf, …"). Extensions are compared lowercased, so an unchanged `IMG.JPG` is valid.
- **Nested folders** (decision 2026-12-08): in New folder, `a/b/c` creates `a` in the current folder, `b` inside it and `c` inside that. Each segment is validated like a folder name (empty segments from `//`, a leading or trailing `/`, segments starting with a dot and `\` are invalid). Existing folders on the way are reused, as in the folder upload (4.6: read the parent's listing once); a file with the name of a segment is an error. Only the existing single-folder endpoint is used, one request per created segment; no backend change.
- **A file name without an extension silently keeps the old extension:** the request sends the typed base name plus the old extension; the dialog says nothing about it. The user never gets "file type is not allowed" for a rename.
- **Changing the extension** of a file is possible but not easy, as in macOS Finder: when the new extension is allowed and differs from the old one (case-insensitive), a second dialog asks "Do you want to change the extension from ".jpg" to ".png"?" with the buttons "Keep .jpg" and "Use .png". "Keep .jpg" (and closing the dialog) sends the typed base name with the old extension. A pure case change (`.JPG` → `.jpg`) needs no confirmation.
- **Web-safe suggestion** (replaces the old checkbox, so the user sees the final name before saving): while typing, the dialog shows the web-safe variant of the typed name, e.g. "Web-safe name: Letni_akce.jpg", with a "Use" link that puts it into the input. It is shown only when it differs from the typed name and is not empty. The browser computes it with the steps of `TransformStringHelper::safeFilename()`: runs of characters outside `[-.\p{L}0-9_]` → `_`, `..+` → `.`, trim `_`, transliterate to ASCII (`normalize('NFD')`, strip combining marks, a small map for letters that do not decompose such as `ß`, `æ`, `ø`, `ł`, `đ`), drop anything outside `[-.a-zA-Z0-9_]`, trim leading dots. For a file it is applied to the base name and the lowercased extension is appended (`Letní akce č.1.JPG` → `Letni_akce_c.1.jpg`); for a folder to the whole name. It does not have to match PHP for non-Latin scripts; it is only a suggestion.

**Conflict dialog** (409 on upload, rename, move):

- Text: ""%name%" already exists in the folder. Do you want to overwrite it, or save it as "%suggestedName%"?", where `%name%` is the name actually sent (the typed or suggested new name on rename, never the item's old name). Buttons: Cancel, Overwrite, Save under the new name.
- Overwrite and Save under the new name repeat the same request with `conflict=overwrite` or `conflict=rename`; the server picks the free name.
- Cancel (and closing the dialog) skips the item: no request, no error line; the rest of the queue continues. On a single rename it ends the rename.
- A folder conflict on move or rename is a 422 from the server and is reported as an error line.

##### 4.6 Drag and drop

- **Uploading from the OS:** dragging OS files over the card highlights it (outline) and dropping uploads them into the current folder.
- **Internal drags never upload.** A drag that starts on a tile carries the paths of the dragged items (the whole selection when the dragged tile is selected, otherwise only that tile). It is recognised by an internal flag set in `dragstart` and cleared in `dragend` (plus a custom data type); `'Files'` in `dataTransfer.types` alone is not proof of an OS drag, because browsers expose a dragged `<img>` as a file. Dropping such a drag on the file area does nothing (no duplicate).
- **Moving by drag:** dropping dragged tiles on a folder tile, on the Up tile or on a breadcrumb crumb other than the current folder moves them there (decision 2026-12-08) through the queue. The target is highlighted while hovered. A folder cannot be dropped onto itself or one of the dragged folders.
- **Folder upload:** a dropped OS folder is uploaded with its content:
    - read the drop with `DataTransferItem.webkitGetAsEntry()`, called for every item synchronously in the drop handler before any `await`;
    - walk directories with `createReader().readEntries()` until it returns an empty batch (Chrome returns at most 100 per call);
    - before creating a folder, read the parent's listing once (cached per parent for this drop): an existing folder of that name is reused; an existing file of that name adds the error line `<relative path>: "<name>" already exists.` and the subtree is skipped; otherwise the folder is created;
    - files go through the queue into their folder; entries starting with a dot (e.g. `.DS_Store`) are skipped silently;
    - error lines name the file by its relative path, e.g. `test-files/bad.exe: File type of "bad.exe" is not allowed.`, never the folder alone.

##### 4.7 Upload

- Files go one per request through the queue. Status: "Uploading "%name%" (%current% of %total%)…". A second selection or drop while the queue runs is appended; it must not clear the errors or the status of the running batch.
- A file bigger than the max upload size is not sent; it adds the error line with the existing server msgid `File "%name%" is too big.`. Server limits above the configured size would otherwise answer with a misleading "No file was uploaded."
- Server errors (422 `message`) are shown as returned; other failures use the existing framework msgid "Error occurred, try again please." (no new msgid for it).

##### 4.8 Navigation, sorting, filter, reload

- **URL state:** the current folder is written to the page URL with `history.replaceState`, changing only the `path` query parameter and keeping all others (the phase 4 picker has its own parameters). The initial load reads it, so a refresh stays in the folder. When that folder does not exist, the root is shown with an error.
- **Stale responses:** only the response of the latest listing request may be rendered; a slower earlier response is ignored.
- **Sorting** in the browser on the loaded items, one select with six orders: Name A–Z, Name Z–A, Last modified first, First modified first, Smallest first, Largest first. Default: Name A–Z. Names compare with one cached `Intl.Collator` (`numeric: true`); ties in size or time fall back to Name A–Z. Folders always stay before files; for the size orders folders are sorted by name A–Z; for the time orders items with a `null` time go last. Modification time is used because Flysystem has no creation time (decision 2026-12-08). Changing the sort keeps the filter and the selection.
- **Filter** by name in the current folder, as you type; it resets on navigation.
- **Reload** re-reads the current folder and keeps the filter, the sort and the still existing selection.
- **Chunked rendering:** about 100 tiles per chunk, more when an `IntersectionObserver` sentinel becomes visible. A folder with 2,000+ files must list, sort and filter without noticeable delay.
- **Messages** clear when the user starts a new operation (navigation, reload, upload, drop, a toolbar action), except while the queue runs. Selecting, sorting and filtering do not clear them.

##### 4.9 Icons

`ux_icon` runs on the server only, so every icon the JS needs is rendered into a `<template>` element in `_manager.html.twig`. Existing aliases: `folder`, `plus`, `upload`, `download`, `trash`, `pencil`, `duplicate` (copy URL), `search`, `select-all`, `unselect-all`, `file-*`. The alias `move` (four-way arrows, also the drag handle in the datagrid) is **not** used. New aliases in `project-base/app/config/packages/ux_icons.yaml`, with the SVGs locked into `project-base/app/assets/icons/tabler/` (`bin/console ux:icons:lock`):

| Alias         | Tabler icon      | Use     |
| ------------- | ---------------- | ------- |
| `folder-move` | `folder-symlink` | Move    |
| `folder-up`   | `folder-up`      | Up tile |
| `refresh`     | `refresh`        | Reload  |

##### 4.10 Requests and strings

Every request is a `fetch` with `X-Requested-With: XMLHttpRequest` and `credentials: 'same-origin'`; mutating requests send `FormData`. Strings come from `Translator.trans()` / `Translator.transChoice()` called on an import named exactly `Translator`, with literal msgids, so `translations-dump` finds them.

#### 5. Backend changes for 2b

These change code committed in phase 1 (`5921014082`) and 2a (`6069809bfa`); they are committed as fixups of those commits.

- `MediaItem` gets `size` and `lastModified` (see phase 1); `MediaFacade::getItems()` fills them from the listing attributes; `MediaController::createItemData()` adds them to the JSON.
- Remove server-side webalize: the `webalize` parameter of `MediaFacade::rename()` and of `admin_media_rename`, `MediaFacade::webalizeName()`, and the then unused `TransformStringHelper` dependency of `MediaFacade` (constructor and `MediaFacadeTest` setup).
- Allowed extensions for the UI: a method (on `MediaConfig` or `MediaFacade`) returning the lowercase extensions of the allowed MIME types (Symfony `MimeTypes::getExtensions()`). `listAction` passes them and `MediaConfig::getMaxUploadSizeInBytes()` to the template; the extensions also fill the `accept` attribute of the file input. The server check stays authoritative.
- Tests: the listing returns `size` and `lastModified`; unit and functional rename tests no longer send `webalize` and the name is stored exactly as sent.

### Success Criteria

#### Automated Verification

- [ ] Unit and functional tests pass: `docker compose exec php-fpm php phing tests-unit tests-functional`
- [ ] Coding standards pass: `docker compose exec php-fpm php phing standards-fix`
- [ ] Admin assets build: `docker compose exec php-fpm php phing npm`
- [ ] HTTP smoke test covers `admin_media_list`

#### Manual Verification

- [ ] Every AC2.3 function works on the existing elFinder files, including names with spaces and diacritics.
- [ ] A folder with 2,000+ files lists quickly, scrolls smoothly, sorts and filters as you type.
- [ ] The `viewer` user (view-only) sees no menu item and gets 403 from the endpoints.
- [ ] Every point of 4.1–4.8 holds with **real mouse and keyboard input** in Chrome and Firefox, in particular:
    - dragging a tile inside the folder creates no duplicate; dragging it onto a folder, the Up tile or a crumb moves it;
    - several selected files move into a subfolder by drag and by the Move button, and are deleted at once;
    - renaming `a.jpg` to `a` keeps `.jpg`, to `a.exe` shows the inline error without a request, to `a.png` asks about the extension change;
    - the web-safe suggestion shows the final name before saving;
    - a refresh keeps the folder;
    - a dropped folder with an `.exe` inside uploads the rest and names `folder/file.exe` in the error;
    - a folder named `x" onfocus="alert(1)` renames and moves without running script.

---

## Phase 3: Thumbnails through `imageResizer`

### Overview

Route `content/wysiwyg` images that have query args to the existing resizer, and make the resizer accept any file name.

### Changes Required

#### 1. nginx

The WYSIWYG image location is **nested inside the existing generic static-file location**, so it inherits the dotfile block and does not depend on the order of the top-level regex locations (decision 2026-12-08). It is not merged into the product image location: that one rewrites the name to the image ID, sets `expires 1y` (WYSIWYG files can be overwritten under the same name) and matches case-sensitively without `webp`.

- `project-base/docker/nginx/nginx.conf`, inside `location ~ ^/(?:[^/]+/)?(public|content(-test)?)/`, after its dotfile block:

```nginx
location ~* ^/(?:[^/]+/)?content(?:-test)?/wysiwyg/.+\.(?:jpe?g|png|gif|webp)$ {
    if ($is_args != '') {
        return 468; # send to @imageResizer
    }

    try_files $uri @storefront;
}
```

- `project-base/app/orchestration/kubernetes/configmap/nginx.yaml`, inside `location ~ ^/(content)/`: the same nested location with `^/content/wysiwyg/…` (the parent matches no locale prefix). `error_page` and `proxy_pass` are not inherited by nested locations, so it repeats `error_page 403 404 = $custom_error_target;`, `error_page 468 = @imageResizer;` and `proxy_pass {{S3_ENDPOINT}}/{{PROJECT_NAME}}/web$request_uri;`.

#### 2. Resizer encoding

**File:** `project-base/app/web/imageResizer.php`. Build both the imgproxy URL and the CDN source URL from the path encoded per segment:

```php
$encodedImagePath = implode('/', array_map('rawurlencode', explode('/', $imagePath)));
```

imgproxy decodes the `plain/` source URL once, so the whole source URL (`WEBSERVER_INTERNAL_URL` + encoded path) is `rawurlencode`d once more; otherwise `%25` turns back into `%` and the fetch fails. `getExtension()` lowercases the extension, because the new location is case-insensitive and `.JPG` must map to `jpeg` in the CDN URL.

### Success Criteria

#### Automated Verification

- [ ] Coding standards pass: `docker compose exec php-fpm php phing standards-fix`

#### Manual Verification

- [ ] `/content/wysiwyg/<image>?width=256` returns a resized image locally (imgproxy). Tested names: `a b č.jpg`, `x@y.png`, `100%.webp`.
- [ ] The same image without query args is served unchanged.
- [ ] Thumbnails show in Media.
- [ ] On an environment with a CDN (review or devel), thumbnails load through the CDN URL with `?width=256`.

---

## Phase 4: Picker and bridges to CKEditor and GrapesJS

### Overview

The picker page and the two adapters that point the old editors at it.

### Changes Required

#### 1. Picker

**Route:** `admin_media_picker` `/media/picker` (GET) in `MediaController`, with the same access rules as the other actions.

**Template:** `packages/administration/templates/content/media/picker.html.twig` extends `@ShopsysAdministration/layout/layout_window.html.twig` and includes `_manager.html.twig` with `mode=picker`.

**JS:** `_manager.html.twig` gets a `mode` Stimulus value (`page` by default); `pickerAction` passes the same template variables as `listAction`. In picker mode the toolbar has a Select button, enabled when exactly one file is selected, and a double-click on a file selects it instead of opening a new tab. On select:

1. `CKEditorFuncNum` in the query → `window.opener.CKEDITOR.tools.callFunction(funcNum, url); window.close();`
2. Otherwise → `window.parent.document.fileManagerInsertImageCallback('media', url)`.

#### 2. CKEditor

**File:** `project-base/app/config/packages/fos_ck_editor.yaml`. In both `default` and `email`, replace `filebrowserBrowseRoute: elfinder` with `filebrowserBrowseRoute: admin_media_picker`.

#### 3. GrapesJS

**Templates:** in `packages/administration/templates/form/type/GrapesJsType.html.twig:8` and `GrapesJsMailType.html.twig:8` only the value changes: `data-elfinder-url="{{ url('admin_media_picker') }}"`. The attribute and the JS variable names stay, because AC3 deletes GrapesJS. The iframe modal and the `fileManagerInsertImageCallback` contract stay unchanged.

### Success Criteria

#### Automated Verification

- [ ] Unit and functional tests pass: `docker compose exec php-fpm php phing tests-unit tests-functional`
- [ ] Admin assets build

#### Manual Verification

- [ ] CKEditor (a product description and the mail footer): the Image and Link dialogs → "Browse server" open the Media popup, and selecting a file inserts its absolute URL.
- [ ] GrapesJS article, blog article and mail template: the image asset manager opens Media in the modal, and selecting an image sets `src`.
- [ ] An upload inside the picker works, including the collision dialog.

---

## Phase 5: Remove elFinder

### Overview

Delete elFinder and every reference to it, then write the upgrade notes. `MediaAccessChecker` duplicates the access rule of `ElfinderController` until then; the duplicate goes away with the controller.

### Changes Required

| Area                  | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Code and tests        | Delete:<br>• `packages/framework/src/Command/ElFinderInstallerCommand.php`<br>• `src/Controller/ElFinder/ElfinderController.php`<br>• `src/Component/Filesystem/Flysystem/VolumeDriver.php`<br>• `tests/Unit/Controller/ElFinder/ElfinderControllerTest.php`<br>• `tests/Unit/Component/Filesystem/Flysystem/VolumeDriverTest.php`<br>Its forged-path cases are already covered by `MediaFacadeTest`.                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| project-base files    | Delete:<br>• `config/packages/fm_elfinder.yaml`<br>• `config/routes-administration/fm_elfinder.yaml`<br>• `templates/bundles/FMElfinderBundle/Elfinder/ckeditor.html.twig`<br>• `templates/Admin/Inline/Elfinder/grapesjs-template.html.twig`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Composer              | Remove `helios-ag/fm-elfinder-bundle` and `barryvdh/elfinder-flysystem-driver` from root `composer.json:98,123`, `packages/framework/composer.json:45,65` and `project-base/app/composer.json:52`. Update `composer.lock`/`symfony.lock` in the root and project-base.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `bundles.php`         | `project-base/app/config/bundles.php:9`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Security              | `project-base/app/config/packages/security.yaml`: delete `:16-18`. The firewall pattern `:46` becomes `^/%admin_url%/`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Framework config      | `project-base/app/config/packages/shopsys_framework.yaml:2-4`: delete `admin_context_additional_path_prefixes`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ACL                   | `AccessControlConfiguration.php:21-23`; `RouteAccessControlDataProvider.php:172` becomes `['admin_']`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| nginx                 | `docker/nginx/nginx.conf:100` and `orchestration/kubernetes/configmap/nginx.yaml:213`: drop `\|elfinder(\.main\.js)?\|efconnect`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| CSP                   | `SecurityHeadersResponseListener.php:51,58`: drop the cdnjs dev entries. The DB default CSP migration stays.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Build, services, ECS  | `packages/framework/build.xml:113-119`; framework `services.yaml:51-59,561`; `wysiwyg_filesystem` no longer needs `public: true`; `ecs.php:95,147,203`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Licenses, docs        | License acknowledgements `:22,85,214`. `docs/introduction/abstract-filesystem.md:27-30` mentions Media instead of elFinder.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Upgrade notes         | `upgrade-notes/backend_<date +%Y%m%d_%H%M%S>.md`, generated with `/generate-upgrade-notes`. It covers:<br>• the removed elFinder classes, routes and composer packages;<br>• the nginx changes (elFinder routes removed, the nested WYSIWYG image location from phase 3 in `nginx.conf` and the k8s configmap) and the per-segment encoding in `imageResizer.php`;<br>• a project that customised `fm_elfinder.yaml` (extra MIME types, upload size) moves the values to `shopsys_framework.media.allowed_mime_types` / `max_upload_size`;<br>• deleting `web/bundles/fmelfinder`;<br>• `FileThumbnailExtension::getIconTypeByFilename()` is `public` now, so a project override must be `public` too;<br>• the new icon aliases from phase 2b (`folder-move`, `folder-up`, `refresh`) must be added to the project's `ux_icons.yaml` and locked. |
| `_thumbnails` cleanup | `packages/framework/src/Component/Media/DeleteElFinderThumbnailsTask.php`: a `PostDeployTaskInterface` with `PostDeployTaskRunEnum::ONE_TIME` (pattern `RecalculateFileSizesTask`). It calls `deleteDirectory('_thumbnails')` on `wysiwyg_filesystem` when the directory exists. Register it in the post-deploy task config the same way as `RecalculateFileSizesTask`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

### Success Criteria

#### Automated Verification

- [ ] `git grep -i -E 'elfinder|efconnect|barryvdh'` returns only upgrade notes, changelogs and the GrapesJS `elfinderUrl`/`data-elfinder-url` names (removed with AC3).
- [ ] `composer install` and a cache warmup pass.
- [ ] Full test run passes: `docker compose exec php-fpm php phing tests`
- [ ] Standards and PHPStan pass: `make php-checks`

#### Manual Verification

- [ ] The admin works without errors, and nothing in the browser console references elFinder.
- [ ] Phase 4 manual checks still pass.

---

## Phase 6: Tiles / list view switch

### Overview

The Media manager (page and picker) can show the current folder as tiles (today's view) or as a list. The list shows size and modification time of files in columns, so they can be compared without hovering.

### Changes Required

#### 1. Toolbar switch (`_manager.html.twig`)

- A `btn-group` with two `btn-check` radio inputs and icon labels: `layout-grid` ("Tiles") and `list` ("List"), `title` and `aria-label` on the labels. It sits right after the sort select.
- New `ux_icons.yaml` aliases `layout-grid: 'tabler:layout-grid'` and `list: 'tabler:list'`, with their SVGs locked in `project-base/app/assets/icons/tabler/` in the same format as the existing ones (if `ux:icons:lock` cannot reach the network in the container, fetch `https://api.iconify.design/tabler/<name>.svg` on the host and save it in the same shape as `folder-up.svg`).
- New msgids `Tiles` and `List`, cs translations "Dlaždice" and "Seznam" (`php phing translations-dump`).

#### 2. Controller (`media_manager_controller.js`)

- `view` is `tiles` (default) or `list`. It is a per-browser preference in `localStorage` (one key shared by the page and the picker), read in `connect()` and written on change; every access wrapped in `try/catch`, falling back to `tiles`. It is not put in the URL.
- Switching re-renders the current items without reloading them; selection, filter, sort, folder and scroll-loading (`CHUNK_SIZE` + sentinel) stay as they are.
- The list reuses the tile contract so the existing handlers stay unchanged: every row has the class `media-tile`, `data-path`, `draggable`, `title` tooltip, `aria-label`, a `media-tile-checkbox` checkbox, and folders have `data-media-drop-path`. The ".." up row works like the up tile (click/double-click opens the parent, it is a drop target).
- List row: checkbox, small preview (the same `createPreview()`: thumbnail or icon, fixed small square, `object-fit-contain`), name (truncated, grows), extension in upper case (files only), size (`formatSize`, files only), modification time (`dateFormatter`, files only). Folders leave the file-only cells empty.
- Container: tiles keep `.media-grid`; list uses Tabler `list-group list-group-flush` rows (`list-group-item list-group-item-action`). The selected state is `card-active` on tiles and `active` on rows; `updateSelectionView()` uses the one for the current view.
- No column headers and no click-to-sort; sorting stays in the select.

#### 3. Styles (`media.scss`)

Only what utilities cannot do (for example the fixed preview size and fixed widths of the size and date cells). The existing checkbox, drop-outline and preview rules keep working for rows.

### Success Criteria

#### Automated Verification

- [ ] `php phing npm` builds the administration assets
- [ ] Biome passes on the changed JS (in the php-fpm container)
- [ ] `php phing translations-dump` leaves no unused or missing msgids for the new texts
- [ ] `php phing standards` (twig-lint, yaml) passes

#### Manual Verification

- [ ] The switch toggles tiles ↔ list on `/admin/media/` and in the picker (CKEditor and GrapesJS), the choice survives a reload and is shared by page and picker
- [ ] In the list: click selects, double-click opens a folder / previews a file (picker: picks it), checkbox toggles, select all/none, rename/move/delete/copy URL/download work on the selected rows
- [ ] Dragging rows onto a folder row, the ".." row and a breadcrumb crumb moves them; dropping OS files and folders uploads them
- [ ] Filter, every sort order, empty folder and empty filter states, and scroll-loading of a folder with more than 100 items work in both views
- [ ] Switching keeps the selection and the filter
- [ ] With `localStorage` blocked the page works and shows tiles

## Testing Strategy

### Unit Tests (`packages/framework/tests/Unit/Component/Media/`, `LocalFilesystemAdapter` in a temp dir)

- Listing: hidden entries are excluded, folders come first, natural sort, and names with spaces and diacritics are handled.
- Collisions: `ASK` throws with the correct `suggestedName` when `name`, `name-1` and `name-2` exist; `RENAME` and `OVERWRITE` behave as described; on rename and move as well.
- Names: forged paths from `VolumeDriverTest` (`../`, `/`, `\`, NUL, leading dot) are rejected; a disallowed extension on upload and on rename is rejected.
- `DeleteElFinderThumbnailsTask`: deletes `_thumbnails` with its content and leaves everything else; passes when the folder does not exist.
- Listing: files carry size and last-modified time; folders have `null` size.
- Folder rename and move: the content is moved; moving a folder into itself or into a descendant is rejected.
- `MediaUrlProvider`: per-segment encoding gives the same URL elFinder built, with and without CDN.
- `Configuration`: a project value replaces the default list.

### Functional Tests (`project-base/app/tests/App/Functional/Controller/Admin/MediaControllerTest.php`)

- As `admin`: list, upload (with CSRF), 409 on a collision, rename, move, delete, download. Created files are cleaned up in `tearDown`.
- As `viewer` with `HTTP_X_REQUESTED_WITH`: 403.
- Without a CSRF token: rejected.

### Manual Testing Steps

1. Open Files → Media. Create a folder, upload 5 files by drag and drop (one of them a duplicate), choose "Save under the new name" for the duplicate, and check the `-1` suffix.
2. Rename a file using the web-safe suggestion, then move it to another folder, then download it and copy its URL. Open the URL in a new tab.
3. Rename a folder that contains files, then move it into another folder. Check that its content moved.
4. In a folder with 2,000+ files, scroll and filter.
5. Insert an image through CKEditor (product description) and through GrapesJS (article). Save, and check the stored URL is absolute and CDN-rewritten when a CDN is configured.
6. Repeat 1–3 with the S3 bridge if a bucket is available.

## Performance Considerations

- A listing costs `ceil(n/1000)` `ListObjectsV2` calls on S3, with no per-file metadata requests. 5,000 files produce about 0.5 MB of JSON.
- Folder rename and move on S3 cost 2 requests per file and are not atomic. A very large tree can exceed `max_execution_time`; an interrupted operation leaves the files split between the old and the new folder, and running it again finishes it. This is accepted for the admin tool.
- Thumbnails go through the CDN when configured, the same way as images in content, and are cached there or in imgproxy and in the browser. `loading="lazy"` keeps a large folder from requesting every thumbnail at once.

## Migration Notes

- No data migration. Media reads the same storage, and existing URLs do not change.
- `content/wysiwyg/_thumbnails` is deleted by the one-time post-deploy task `DeleteElFinderThumbnailsTask`.
- Projects that customised `fm_elfinder.yaml` (for example extra MIME types) move those values to `shopsys_framework.media.allowed_mime_types` (upgrade note).

## References

- Jira: SSP-4646 (AC2), task brief `~/.claude/briefs/SSP-4646.md`
- Controller pattern: `packages/administration/src/Controller/ProductReviewPolicyController.php:22-35`
- Menu subscriber pattern: `packages/mcp/src/EventSubscriber/AdminMenuSubscriber.php`
- Stimulus patterns: `packages/administration/assets/src/controllers/form_modal_controller.js`, `order_detail_tabs_controller.js:57-77`
- Absolute URL pattern: `packages/framework/src/Component/Image/ImageFacade.php:191`
- Streamed response pattern: `UploadedFileResponseFactory::createInlineViewResponse`
- Unit test pattern: `packages/framework/tests/Unit/Component/Filesystem/Flysystem/VolumeDriverTest.php:36-62`
