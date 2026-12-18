import { Controller } from '@hotwired/stimulus';
import Translator from 'bazinga-translator';
import { escapeHtml } from 'framework/common/utils/escapeHtml';
import $ from 'jquery';
import ConfirmWindow from '../js/utils/confirmWindow';
import ModalWindow from '../js/utils/modalWindow';
import { formatSize, getParentPath, joinPath, splitFileName, toWebSafeName } from './media_manager_helpers';

const CHUNK_SIZE = 100;
const DRAG_DATA_TYPE = 'application/x-shopsys-media-paths';
const CONFLICT_ASK = 'ask';
const VIEW_STORAGE_KEY = 'admin-media-view';
const VIEW_TILES = 'tiles';
const VIEW_LIST = 'list';
const ROW_CLASS_NAME = 'list-group-item list-group-item-action d-flex align-items-center gap-3 py-2';

class MediaOperationError extends Error {
    constructor(message, status = null) {
        super(message);
        this.status = status;
    }
}

export default class extends Controller {
    static targets = [
        'breadcrumb',
        'copyUrlButton',
        'createDirectoryButton',
        'deleteButton',
        'downloadButton',
        'dropZone',
        'emptyFilter',
        'emptyFolder',
        'errors',
        'fileInput',
        'filter',
        'grid',
        'icon',
        'moveButton',
        'renameButton',
        'selectButton',
        'sentinel',
        'sort',
        'status',
        'viewInput',
    ];

    static values = {
        itemsUrl: String,
        uploadUrl: String,
        createDirectoryUrl: String,
        renameUrl: String,
        moveUrl: String,
        deleteUrl: String,
        downloadUrl: String,
        allowedExtensions: Array,
        maxUploadSize: Number,
        mode: String,
    };

    connect() {
        this.locale = document.documentElement.lang || undefined;
        this.collator = new Intl.Collator(this.locale, { numeric: true });
        this.dateFormatter = new Intl.DateTimeFormat(this.locale, { dateStyle: 'medium', timeStyle: 'short' });
        this.currentPath = new URL(window.location.href).searchParams.get('path') ?? '';
        this.items = [];
        this.sortedItems = [];
        this.visibleItems = [];
        this.renderedCount = 0;
        this.selectedPaths = new Set();
        this.listRequestId = 0;
        this.isLoading = false;
        this.queue = [];
        this.isQueueRunning = false;
        this.uploadCount = 0;
        this.uploadedCount = 0;
        this.errorLines = [];
        this.internalDrag = null;
        this.clickedTile = null;
        this.view = this.readView();
        this.applyView();

        this.sentinelObserver = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting) && this.renderedCount < this.visibleItems.length) {
                this.renderNextChunk();
                this.sentinelObserver.unobserve(this.sentinelTarget);
                this.sentinelObserver.observe(this.sentinelTarget);
            }
        });
        this.sentinelObserver.observe(this.sentinelTarget);

        this.loadItems(false);
    }

    disconnect() {
        this.sentinelObserver.disconnect();
    }

    async loadItems(keepSelection) {
        const requestId = ++this.listRequestId;
        const path = this.currentPath;
        let items;

        this.isLoading = true;

        try {
            items = await this.fetchItems(path);
        } catch (error) {
            if (requestId !== this.listRequestId) {
                return;
            }

            this.isLoading = false;
            this.addErrorLine(this.getErrorMessage(error));

            if (path !== '' && error.status === 422) {
                this.changePath('');
                this.loadItems(false);
            }

            return;
        }

        if (requestId !== this.listRequestId) {
            return;
        }

        this.isLoading = false;
        this.items = items;
        this.items.forEach(item => {
            item.searchName = item.name.toLocaleLowerCase();
        });

        const existingPaths = new Set(this.items.map(item => item.path));
        this.selectedPaths = keepSelection
            ? new Set([...this.selectedPaths].filter(selectedPath => existingPaths.has(selectedPath)))
            : new Set();

        this.sortItems();
        this.render();
    }

    async fetchItems(path) {
        const url = new URL(this.itemsUrlValue, window.location.href);
        url.searchParams.set('path', path);

        const response = await fetch(url, {
            headers: { 'X-Requested-With': 'XMLHttpRequest' },
            credentials: 'same-origin',
        });

        if (!response.ok) {
            await this.throwResponseError(response);
        }

        return response.json();
    }

    changePath(path) {
        this.currentPath = path;

        const url = new URL(window.location.href);

        if (path === '') {
            url.searchParams.delete('path');
        } else {
            url.searchParams.set('path', path);
        }

        window.history.replaceState(window.history.state, '', url);
    }

    navigate(path) {
        this.clearMessages();
        this.changePath(path);
        this.selectedPaths = new Set();
        this.filterTarget.value = '';
        this.items = [];
        this.sortItems();
        this.isLoading = true;
        this.render();
        this.loadItems(false);
    }

    reload() {
        this.clearMessages();
        this.loadItems(true);
    }

    changeSort() {
        this.sortItems();
        this.render();
    }

    readView() {
        try {
            return window.localStorage.getItem(VIEW_STORAGE_KEY) === VIEW_LIST ? VIEW_LIST : VIEW_TILES;
        } catch {
            return VIEW_TILES;
        }
    }

    changeView(event) {
        this.view = event.target.value;

        try {
            window.localStorage.setItem(VIEW_STORAGE_KEY, this.view);
        } catch {}

        this.applyView();
        this.render();
    }

    applyView() {
        this.viewInputTargets.forEach(input => {
            input.checked = input.value === this.view;
        });
        this.gridTarget.className = this.view === VIEW_LIST ? 'media-list list-group list-group-flush' : 'media-grid';
    }

    getSelectedClass() {
        return this.view === VIEW_LIST ? 'active' : 'card-active';
    }

    changeFilter() {
        this.render();

        const visiblePaths = new Set(this.visibleItems.map(item => item.path));
        this.selectedPaths = new Set([...this.selectedPaths].filter(path => visiblePaths.has(path)));
        this.updateSelectionView();
    }

    sortItems() {
        const [key, direction] = this.sortTarget.value.split('-');
        const compareNames = (first, second) => this.collator.compare(first.name, second.name);
        const sign = direction === 'desc' ? -1 : 1;

        this.sortedItems = [...this.items].sort((first, second) => {
            if (first.isDirectory !== second.isDirectory) {
                return first.isDirectory ? -1 : 1;
            }

            if (key === 'name') {
                return sign * compareNames(first, second);
            }

            if (key === 'size') {
                if (first.isDirectory) {
                    return compareNames(first, second);
                }

                return sign * (first.size - second.size) || compareNames(first, second);
            }

            if (first.lastModified === null || second.lastModified === null) {
                if (first.lastModified === second.lastModified) {
                    return compareNames(first, second);
                }

                return first.lastModified === null ? 1 : -1;
            }

            return sign * (first.lastModified - second.lastModified) || compareNames(first, second);
        });
    }

    render() {
        const filter = this.filterTarget.value.trim().toLocaleLowerCase();
        this.visibleItems =
            filter === '' ? this.sortedItems : this.sortedItems.filter(item => item.searchName.includes(filter));
        this.renderedCount = 0;

        this.gridTarget.replaceChildren();

        if (this.currentPath !== '') {
            this.gridTarget.append(this.view === VIEW_LIST ? this.createUpRow() : this.createUpTile());
        }

        this.renderNextChunk();
        this.emptyFolderTarget.classList.toggle('d-none', this.isLoading || this.items.length > 0);
        this.emptyFilterTarget.classList.toggle('d-none', this.items.length === 0 || this.visibleItems.length > 0);
        this.renderBreadcrumb(this.breadcrumbTarget, this.currentPath, true);
        this.updateToolbar();

        this.sentinelObserver.unobserve(this.sentinelTarget);
        this.sentinelObserver.observe(this.sentinelTarget);
    }

    renderNextChunk() {
        const fragment = document.createDocumentFragment();
        const chunk = this.visibleItems.slice(this.renderedCount, this.renderedCount + CHUNK_SIZE);

        for (const item of chunk) {
            fragment.append(this.view === VIEW_LIST ? this.createRow(item) : this.createTile(item));
        }
        this.gridTarget.append(fragment);
        this.renderedCount += chunk.length;
    }

    createItemElement(item, className, checkboxClassName) {
        const element = document.createElement('div');
        element.className = `${className} media-tile cursor-pointer user-select-none`;
        element.draggable = true;
        element.dataset.path = item.path;
        element.setAttribute('aria-label', item.name);
        element.title = this.getTooltip(item);

        if (item.isDirectory) {
            element.dataset.mediaDropPath = item.path;
        }

        const isSelected = this.selectedPaths.has(item.path);
        element.classList.toggle(this.getSelectedClass(), isSelected);

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = `form-check-input media-tile-checkbox ${checkboxClassName}`;
        checkbox.checked = isSelected;
        element.append(checkbox);

        return element;
    }

    createUpElement(className) {
        const element = document.createElement('div');
        element.className = `${className} media-tile cursor-pointer user-select-none`;
        element.dataset.mediaUp = '';
        element.dataset.mediaDropPath = getParentPath(this.currentPath);
        element.title = Translator.trans('Parent folder');
        element.setAttribute('aria-label', Translator.trans('Parent folder'));

        return element;
    }

    createTile(item) {
        const tile = this.createItemElement(
            item,
            'card card-sm position-relative mb-0',
            'position-absolute top-0 start-0 m-2 z-1',
        );

        const preview = document.createElement('div');
        preview.className =
            'media-tile-preview card-img-top d-flex align-items-center justify-content-center overflow-hidden bg-surface-secondary';
        preview.append(this.createPreview(item));

        const body = document.createElement('div');
        body.className = 'card-body d-flex';

        const name = document.createElement('span');
        name.className = 'text-truncate';
        name.textContent = item.name;
        body.append(name);

        tile.append(preview, body);

        const { extension } = splitFileName(item.name);

        if (!item.isDirectory && extension !== '') {
            const ribbon = document.createElement('div');
            ribbon.className = 'ribbon bg-secondary';
            ribbon.textContent = extension.toUpperCase();
            tile.append(ribbon);
        }

        return tile;
    }

    createUpTile() {
        const tile = this.createUpElement('card card-sm position-relative mb-0');

        const preview = document.createElement('div');
        preview.className =
            'media-tile-preview card-img-top d-flex align-items-center justify-content-center overflow-hidden bg-surface-secondary';
        preview.append(this.createIcon('folder-up'));

        const body = document.createElement('div');
        body.className = 'card-body';
        body.textContent = '..';

        tile.append(preview, body);

        return tile;
    }

    createRow(item) {
        const row = this.createItemElement(item, ROW_CLASS_NAME, 'm-0 flex-shrink-0');
        const isFile = !item.isDirectory;

        row.append(
            this.createRowPreview(this.createPreview(item)),
            this.createRowCell('media-row-name text-truncate', item.name),
            this.createRowCell(
                'media-row-extension text-secondary text-truncate',
                isFile ? splitFileName(item.name).extension.toUpperCase() : '',
            ),
            this.createRowCell(
                'media-row-size text-secondary text-end',
                isFile && item.size !== null ? formatSize(item.size, this.locale) : '',
            ),
            this.createRowCell(
                'media-row-modified text-secondary text-end',
                isFile && item.lastModified !== null ? this.formatLastModified(item.lastModified) : '',
            ),
        );

        return row;
    }

    createUpRow() {
        const row = this.createUpElement(ROW_CLASS_NAME);
        const checkboxPlaceholder = document.createElement('span');
        checkboxPlaceholder.className = 'form-check-input invisible m-0 flex-shrink-0';

        row.append(
            checkboxPlaceholder,
            this.createRowPreview(this.createIcon('folder-up')),
            this.createRowCell('media-row-name', '..'),
        );

        return row;
    }

    createRowPreview(content) {
        const preview = document.createElement('div');
        preview.className =
            'media-row-preview d-flex align-items-center justify-content-center flex-shrink-0 overflow-hidden';
        preview.append(content);

        return preview;
    }

    createRowCell(className, text) {
        const cell = document.createElement('span');
        cell.className = className;
        cell.textContent = text;

        return cell;
    }

    createPreview(item) {
        if (item.isDirectory) {
            return this.createIcon('folder');
        }

        const icon = this.createIcon(`file-${item.iconType}`);

        if (item.thumbnailUrl === null) {
            return icon;
        }

        const image = document.createElement('img');
        image.className = 'w-100 h-100 object-fit-contain';
        image.loading = 'lazy';
        image.draggable = false;
        image.alt = item.name;
        image.src = item.thumbnailUrl;
        image.addEventListener('error', () => image.replaceWith(icon), { once: true });

        return image;
    }

    createIcon(name) {
        const template =
            this.iconTargets.find(iconTemplate => iconTemplate.dataset.icon === name) ??
            this.iconTargets.find(iconTemplate => iconTemplate.dataset.icon === 'file-all');

        return template.content.firstElementChild.cloneNode(true);
    }

    getTooltip(item) {
        const lines = [item.name];

        if (!item.isDirectory) {
            if (item.size !== null) {
                lines.push(formatSize(item.size, this.locale));
            }

            if (item.lastModified !== null) {
                lines.push(this.formatLastModified(item.lastModified));
            }
        }

        return lines.join('\n');
    }

    formatLastModified(lastModified) {
        return this.dateFormatter.format(new Date(lastModified * 1000));
    }

    renderBreadcrumb(element, path, isDropTarget) {
        const segments = path === '' ? [] : path.split('/');
        const crumbs = [{ name: Translator.trans('Content media'), path: '' }];

        segments.forEach((segment, index) => {
            crumbs.push({ name: segment, path: segments.slice(0, index + 1).join('/') });
        });

        element.replaceChildren(
            ...crumbs.map((crumb, index) => {
                const listItem = document.createElement('li');
                listItem.className = 'breadcrumb-item';

                if (index === crumbs.length - 1) {
                    listItem.classList.add('active');
                    listItem.setAttribute('aria-current', 'page');
                    listItem.textContent = crumb.name;

                    return listItem;
                }

                const link = document.createElement('a');
                link.href = '#';
                link.draggable = false;
                link.dataset.path = crumb.path;
                link.textContent = crumb.name;

                if (isDropTarget) {
                    link.dataset.mediaDropPath = crumb.path;
                }

                listItem.append(link);

                return listItem;
            }),
        );
    }

    clickBreadcrumb(event) {
        const link = event.target.closest('a[data-path]');

        if (link) {
            event.preventDefault();
            this.navigate(link.dataset.path);
        }
    }

    clickTile(event) {
        if (event.target.classList.contains('media-tile-checkbox')) {
            return;
        }

        const tile = event.target.closest('.media-tile');

        if (!tile || (event.detail > 1 && tile !== this.clickedTile)) {
            return;
        }

        this.clickedTile = tile;

        if ('mediaUp' in tile.dataset) {
            this.navigate(tile.dataset.mediaDropPath);

            return;
        }

        const path = tile.dataset.path;

        if (event.ctrlKey || event.metaKey) {
            this.togglePath(path);
        } else {
            this.selectedPaths = new Set([path]);
        }

        this.updateSelectionView();
    }

    toggleTile(event) {
        if (!event.target.classList.contains('media-tile-checkbox')) {
            return;
        }

        this.togglePath(event.target.closest('.media-tile').dataset.path);
        this.updateSelectionView();
    }

    togglePath(path) {
        if (this.selectedPaths.has(path)) {
            this.selectedPaths.delete(path);
        } else {
            this.selectedPaths.add(path);
        }
    }

    openTile(event) {
        if (event.target.classList.contains('media-tile-checkbox')) {
            return;
        }

        const tile = event.target.closest('.media-tile[data-path]');
        const item = tile && tile === this.clickedTile ? this.findItem(tile.dataset.path) : null;

        if (!item) {
            return;
        }

        if (item.isDirectory) {
            this.navigate(item.path);
        } else if (this.modeValue === 'picker') {
            this.pickFile(item);
        } else {
            window.open(item.url, '_blank', 'noopener');
        }
    }

    selectFile() {
        const [item] = this.getSelectedItems();
        this.pickFile(item);
    }

    pickFile(item) {
        const ckEditorFuncNum = new URL(window.location.href).searchParams.get('CKEditorFuncNum');

        if (ckEditorFuncNum !== null) {
            window.opener.CKEDITOR.tools.callFunction(ckEditorFuncNum, item.url);
            window.close();
        } else {
            window.parent.document.fileManagerInsertImageCallback('media', item.url);
        }
    }

    selectAll() {
        this.selectedPaths = new Set(this.visibleItems.map(item => item.path));
        this.updateSelectionView();
    }

    selectNone() {
        this.selectedPaths = new Set();
        this.updateSelectionView();
    }

    updateSelectionView() {
        const selectedClass = this.getSelectedClass();

        this.gridTarget.querySelectorAll('.media-tile[data-path]').forEach(tile => {
            const isSelected = this.selectedPaths.has(tile.dataset.path);
            tile.classList.toggle(selectedClass, isSelected);
            tile.querySelector('.media-tile-checkbox').checked = isSelected;
        });

        this.updateToolbar();
    }

    updateToolbar() {
        const selectedItems = this.getSelectedItems();
        const isOneFileSelected = selectedItems.length === 1 && !selectedItems[0].isDirectory;

        this.copyUrlButtonTarget.disabled = !isOneFileSelected;
        this.downloadButtonTarget.disabled = !isOneFileSelected;
        this.renameButtonTarget.disabled = selectedItems.length !== 1 || this.isQueueRunning;
        this.moveButtonTarget.disabled = selectedItems.length === 0 || this.isQueueRunning;
        this.deleteButtonTarget.disabled = selectedItems.length === 0 || this.isQueueRunning;
        this.createDirectoryButtonTarget.disabled = this.isQueueRunning;

        if (this.hasSelectButtonTarget) {
            this.selectButtonTarget.disabled = !isOneFileSelected;
        }
    }

    getSelectedItems() {
        return this.items.filter(item => this.selectedPaths.has(item.path));
    }

    findItem(path) {
        return this.items.find(item => item.path === path) ?? null;
    }

    async copyUrl() {
        const [item] = this.getSelectedItems();
        this.clearMessages();

        try {
            await navigator.clipboard.writeText(item.url);
            this.setStatus(Translator.trans('URL of "%name%" was copied to the clipboard.', { name: item.name }));
        } catch {
            this.addErrorLine(Translator.trans('URL could not be copied to the clipboard.'));
        }
    }

    download() {
        const [item] = this.getSelectedItems();
        this.clearMessages();

        const url = new URL(this.downloadUrlValue, window.location.href);
        url.searchParams.set('path', item.path);
        window.location.assign(url);
    }

    async createDirectory() {
        this.clearMessages();

        const directory = this.currentPath;
        const name = await this.askName({
            title: Translator.trans('New folder'),
            submitText: Translator.trans('Create'),
            initialName: '',
            isFile: false,
            allowsNesting: true,
        });

        if (name === null) {
            return;
        }

        const segments = name.split('/');
        const listings = new Map();

        this.enqueue({
            label: name,
            run: async () => {
                let parentDirectory = directory;

                for (const segment of segments.slice(0, -1)) {
                    parentDirectory = await this.ensureDirectory(parentDirectory, segment, listings);
                }

                await this.sendOrThrow(this.createDirectoryUrlValue, { path: parentDirectory, name: segments.at(-1) });
            },
        });
    }

    async rename() {
        const [item] = this.getSelectedItems();
        this.clearMessages();

        const name = await this.askName({
            title: Translator.trans('Rename "%name%"', { name: escapeHtml(item.name) }),
            submitText: Translator.trans('Rename'),
            initialName: item.name,
            isFile: !item.isDirectory,
            allowsNesting: false,
        });

        if (name === null || name === item.name) {
            return;
        }

        this.enqueue({
            label: item.name,
            run: () => this.sendWithConflictResolution(this.renameUrlValue, { path: item.path, name }, name),
        });
    }

    async move() {
        const selectedItems = this.getSelectedItems();
        this.clearMessages();

        const excludedPaths = selectedItems.filter(item => item.isDirectory).map(item => item.path);
        const targetDirectory = await this.askMoveTarget(excludedPaths);

        if (targetDirectory === null) {
            return;
        }

        this.enqueueMoves(
            selectedItems.map(item => item.path),
            targetDirectory,
        );
    }

    enqueueMoves(paths, targetDirectory) {
        paths.forEach(path => {
            const name = path.split('/').pop();

            this.enqueue({
                label: name,
                run: () => this.sendWithConflictResolution(this.moveUrlValue, { path, target: targetDirectory }, name),
            });
        });
    }

    async delete() {
        const selectedItems = this.getSelectedItems();
        this.clearMessages();

        let content =
            selectedItems.length === 1
                ? Translator.trans('Do you really want to delete "%name%"?', {
                      name: escapeHtml(selectedItems[0].name),
                  })
                : Translator.transChoice(
                      'Do you really want to delete %count% item?|Do you really want to delete %count% items?',
                      selectedItems.length,
                  );

        if (selectedItems.some(item => item.isDirectory)) {
            content += `<br>${Translator.trans('Folders are deleted with all their content.')}`;
        }

        const isConfirmed = await new Promise(resolve => {
            let confirmed = false;

            ConfirmWindow.show({
                content,
                continueEvent: () => {
                    confirmed = true;
                },
            });

            $(document.body)
                .children('.modal')
                .last()
                .one('hidden.bs.modal', () => resolve(confirmed));
        });

        if (!isConfirmed) {
            return;
        }

        selectedItems.forEach(item => {
            this.enqueue({
                label: item.name,
                run: () => this.sendOrThrow(this.deleteUrlValue, { path: item.path }),
            });
        });
    }

    openFileDialog() {
        this.fileInputTarget.click();
    }

    uploadSelectedFiles() {
        const files = [...this.fileInputTarget.files];
        this.fileInputTarget.value = '';

        if (files.length === 0) {
            return;
        }

        this.clearMessages();
        this.enqueueUploads(files, this.currentPath);
    }

    enqueueUploads(files, directory) {
        this.enqueue(
            ...files.map(file => this.createUploadTask(file, directory, file.name)).filter(task => task !== null),
        );
    }

    createUploadTask(file, directory, label) {
        if (file.size > this.maxUploadSizeValue) {
            this.addErrorLine(`${label}: ${Translator.trans('File "%name%" is too big.', { name: file.name })}`);

            return null;
        }

        this.uploadCount++;

        return {
            label,
            run: async () => {
                this.uploadedCount++;
                this.setStatus(
                    Translator.trans('Uploading "%name%" (%current% of %total%)…', {
                        name: label,
                        current: this.uploadedCount,
                        total: this.uploadCount,
                    }),
                );

                await this.sendWithConflictResolution(this.uploadUrlValue, { path: directory, file }, file.name);
            },
        };
    }

    createDirectoryUploadTask(entry, parentDirectory, label, listings) {
        return {
            label,
            run: async () => {
                const directory = await this.ensureDirectory(parentDirectory, entry.name, listings);
                const tasks = [];

                for (const childEntry of await this.readDirectoryEntries(entry)) {
                    const task = await this.createEntryTask(
                        childEntry,
                        directory,
                        `${label}/${childEntry.name}`,
                        listings,
                    );

                    if (task !== null) {
                        tasks.push(task);
                    }
                }

                this.queue.unshift(...tasks);
            },
        };
    }

    async ensureDirectory(parentDirectory, name, listings) {
        const existingItem = (await this.getListing(listings, parentDirectory)).get(name);
        const directory = joinPath(parentDirectory, name);

        if (existingItem && !existingItem.isDirectory) {
            throw new MediaOperationError(Translator.trans('"%name%" already exists.', { name }));
        }

        if (!existingItem) {
            await this.sendOrThrow(this.createDirectoryUrlValue, { path: parentDirectory, name });
            listings.set(directory, Promise.resolve(new Map()));
        }

        return directory;
    }

    async createEntryTask(entry, directory, label, listings) {
        if (entry.name.startsWith('.')) {
            return null;
        }

        if (entry.isDirectory) {
            return this.createDirectoryUploadTask(entry, directory, label, listings);
        }

        try {
            const file = await new Promise((resolve, reject) => entry.file(resolve, reject));

            return this.createUploadTask(file, directory, label);
        } catch {
            this.addErrorLine(`${label}: ${Translator.trans('Error occurred, try again please.')}`);

            return null;
        }
    }

    getListing(listings, directory) {
        if (!listings.has(directory)) {
            listings.set(
                directory,
                this.fetchItems(directory).then(items => new Map(items.map(item => [item.name, item]))),
            );
        }

        return listings.get(directory);
    }

    async readDirectoryEntries(directoryEntry) {
        const reader = directoryEntry.createReader();
        const entries = [];
        let batch;

        do {
            batch = await new Promise((resolve, reject) => reader.readEntries(resolve, reject));
            entries.push(...batch);
        } while (batch.length > 0);

        return entries;
    }

    async uploadDroppedEntries(entries, directory) {
        const listings = new Map();
        const tasks = [];

        for (const entry of entries) {
            const task = await this.createEntryTask(entry, directory, entry.name, listings);

            if (task !== null) {
                tasks.push(task);
            }
        }

        this.enqueue(...tasks);
    }

    enqueue(...tasks) {
        if (tasks.length === 0) {
            return;
        }

        this.queue.push(...tasks);

        if (!this.isQueueRunning) {
            this.runQueue();
        }
    }

    async runQueue() {
        this.isQueueRunning = true;
        this.updateToolbar();

        while (this.queue.length > 0) {
            const task = this.queue.shift();

            try {
                await task.run();
            } catch (error) {
                this.addErrorLine(`${task.label}: ${this.getErrorMessage(error)}`);
            }
        }

        this.isQueueRunning = false;
        this.uploadCount = 0;
        this.uploadedCount = 0;
        this.setStatus('');
        this.updateToolbar();
        this.loadItems(true);
    }

    async sendOrThrow(url, data) {
        const response = await this.send(url, data);

        if (!response.ok) {
            await this.throwResponseError(response);
        }
    }

    async sendWithConflictResolution(url, data, sentName) {
        let response = await this.send(url, { ...data, conflict: CONFLICT_ASK });

        if (response.status === 409) {
            const { suggestedName } = await response.json();
            const conflictResolution = await this.askConflictResolution(sentName, suggestedName);

            if (conflictResolution === null) {
                return;
            }

            response = await this.send(url, { ...data, conflict: conflictResolution });
        }

        if (!response.ok) {
            await this.throwResponseError(response);
        }
    }

    send(url, data) {
        const formData = new FormData();
        for (const [key, value] of Object.entries(data)) {
            formData.append(key, value);
        }

        return fetch(url, {
            method: 'POST',
            body: formData,
            headers: { 'X-Requested-With': 'XMLHttpRequest' },
            credentials: 'same-origin',
        });
    }

    async throwResponseError(response) {
        if (response.status === 422) {
            const { message } = await response.json();

            throw new MediaOperationError(message, response.status);
        }

        throw new MediaOperationError(Translator.trans('Error occurred, try again please.'), response.status);
    }

    getErrorMessage(error) {
        return error instanceof MediaOperationError
            ? error.message
            : Translator.trans('Error occurred, try again please.');
    }

    openDialog({ title, content, style = null, buttons }) {
        let result = 'cancel';

        const modalWindow = new ModalWindow({
            title,
            content,
            style,
            size: 'md',
            buttons: buttons.map(button => ({
                text: button.text,
                style: button.style,
                classAttribute: button.classAttribute,
                event: () => {
                    if (result === 'cancel') {
                        result = button.onClick ? button.onClick() : button.id;
                    }
                },
            })),
        });
        const element = modalWindow.element;
        const closed = new Promise(resolve => element.one('hidden.bs.modal', () => resolve(result)));

        return { element: element[0], closed };
    }

    async askName({ title, submitText, initialName, isFile, allowsNesting }) {
        const oldExtension = isFile ? splitFileName(initialName).extension : '';
        let submittedName = null;

        const { element, closed } = this.openDialog({
            title,
            content: `
                <div class="text-start">
                    <input type="text" class="form-control js-media-name-input">
                    <div class="invalid-feedback js-media-name-error"></div>
                    <div class="form-hint mt-2 d-none js-media-web-safe">
                        ${escapeHtml(Translator.trans('Web-safe name:'))}
                        <span class="fw-bold js-media-web-safe-name"></span>
                        <a href="#" class="ms-1 js-media-web-safe-use">${escapeHtml(Translator.trans('Use this name'))}</a>
                    </div>
                </div>
            `,
            buttons: [
                { id: 'cancel', text: escapeHtml(Translator.trans('Cancel')) },
                {
                    id: 'submit',
                    text: escapeHtml(submitText),
                    style: 'primary',
                    classAttribute: 'js-media-name-submit',
                    onClick: () => {
                        if (this.validateName(input.value, isFile, allowsNesting) !== null) {
                            return 'cancel';
                        }

                        submittedName = input.value;

                        return 'submit';
                    },
                },
            ],
        });

        const input = element.querySelector('.js-media-name-input');
        input.setAttribute('aria-label', Translator.trans('Name'));
        const error = element.querySelector('.js-media-name-error');
        const webSafe = element.querySelector('.js-media-web-safe');
        const webSafeName = element.querySelector('.js-media-web-safe-name');
        const submitButton = element.querySelector('.js-media-name-submit');
        let suggestedName = null;

        const update = showError => {
            const errorMessage = this.validateName(input.value, isFile, allowsNesting);
            const isValid = errorMessage === null;

            input.classList.toggle('is-invalid', !isValid && showError);
            error.textContent = isValid ? '' : errorMessage;
            submitButton.classList.toggle('disabled', !isValid);
            submitButton.setAttribute('aria-disabled', String(!isValid));
            submitButton.tabIndex = isValid ? 0 : -1;

            suggestedName = isValid ? this.getWebSafeSuggestion(input.value, isFile, oldExtension) : null;
            webSafe.classList.toggle('d-none', suggestedName === null);
            webSafeName.textContent = suggestedName ?? '';
        };

        input.value = initialName;
        update(initialName !== '');

        input.addEventListener('input', () => update(true));
        input.addEventListener('keydown', event => {
            if (event.key !== 'Enter') {
                return;
            }

            event.preventDefault();

            if (this.validateName(input.value, isFile, allowsNesting) === null) {
                submitButton.click();
            }
        });
        element.querySelector('.js-media-web-safe-use').addEventListener('click', event => {
            event.preventDefault();
            input.value = suggestedName;
            update(true);
            input.focus();
        });
        $(element).one('shown.bs.modal', () => {
            input.focus();
            const baseNameLength = isFile ? splitFileName(input.value).baseName.length : input.value.length;
            input.setSelectionRange(0, baseNameLength);
        });

        if ((await closed) !== 'submit') {
            return null;
        }

        return isFile ? this.resolveFileName(submittedName, oldExtension) : submittedName;
    }

    validateName(name, isFile, allowsNesting) {
        if (name === '') {
            return Translator.trans('Enter a name.');
        }

        if (allowsNesting) {
            return this.validateNestedFolderName(name);
        }

        if (name.startsWith('.')) {
            return Translator.trans('The name must not start with a dot.');
        }

        if (name.includes('/') || name.includes('\\')) {
            return Translator.trans('The name must not contain a slash or a backslash.');
        }

        const { extension } = splitFileName(name);

        if (isFile && extension !== '' && !this.allowedExtensionsValue.includes(extension.toLowerCase())) {
            return Translator.trans('Allowed extensions: %extensions%', {
                extensions: this.allowedExtensionsValue.join(', '),
            });
        }

        return null;
    }

    validateNestedFolderName(name) {
        if (name.includes('\\')) {
            return Translator.trans('The name must not contain a backslash.');
        }

        const segments = name.split('/');

        if (segments.includes('')) {
            return Translator.trans('Folder names separated by a slash must not be empty.');
        }

        if (segments.some(segment => segment.startsWith('.'))) {
            return Translator.trans('The name must not start with a dot.');
        }

        return null;
    }

    getWebSafeSuggestion(name, isFile, oldExtension) {
        if (!isFile) {
            const webSafeSegments = name.split('/').map(toWebSafeName);
            const webSafeName = webSafeSegments.join('/');

            return !webSafeSegments.includes('') && webSafeName !== name ? webSafeName : null;
        }

        const { baseName, extension } = splitFileName(name);
        const finalExtension = extension === '' ? oldExtension : extension;
        const finalName = extension === '' && oldExtension !== '' ? `${name}.${oldExtension}` : name;
        const webSafeBaseName = toWebSafeName(baseName);

        if (webSafeBaseName === '') {
            return null;
        }

        const webSafeName =
            finalExtension === '' ? webSafeBaseName : `${webSafeBaseName}.${finalExtension.toLowerCase()}`;

        return webSafeName !== finalName ? webSafeName : null;
    }

    async resolveFileName(name, oldExtension) {
        const { baseName, extension } = splitFileName(name);

        if (extension === '') {
            return oldExtension === '' ? name : `${name}.${oldExtension}`;
        }

        if (oldExtension === '' || extension.toLowerCase() === oldExtension.toLowerCase()) {
            return name;
        }

        const { closed } = this.openDialog({
            title: escapeHtml(Translator.trans('Change the extension?')),
            content: escapeHtml(
                Translator.trans('Do you want to change the extension from ".%oldExtension%" to ".%newExtension%"?', {
                    oldExtension,
                    newExtension: extension,
                }),
            ),
            style: 'warning',
            buttons: [
                { id: 'keep', text: escapeHtml(Translator.trans('Keep .%extension%', { extension: oldExtension })) },
                {
                    id: 'use',
                    text: escapeHtml(Translator.trans('Use .%extension%', { extension })),
                    style: 'primary',
                },
            ],
        });

        return (await closed) === 'use' ? name : `${baseName}.${oldExtension}`;
    }

    async askConflictResolution(name, suggestedName) {
        const { closed } = this.openDialog({
            title: escapeHtml(Translator.trans('File already exists')),
            content: escapeHtml(
                Translator.trans(
                    '"%name%" already exists in the folder. Do you want to overwrite it, or save it as "%suggestedName%"?',
                    { name, suggestedName },
                ),
            ),
            style: 'warning',
            buttons: [
                { id: 'cancel', text: escapeHtml(Translator.trans('Cancel')) },
                { id: 'overwrite', text: escapeHtml(Translator.trans('Overwrite')), style: 'danger' },
                { id: 'rename', text: escapeHtml(Translator.trans('Save under the new name')), style: 'primary' },
            ],
        });
        const result = await closed;

        return result === 'cancel' ? null : result;
    }

    async askMoveTarget(excludedPaths) {
        let directory = '';
        let requestId = 0;

        const { element, closed } = this.openDialog({
            title: escapeHtml(Translator.trans('Move to folder')),
            content: `
                <div class="text-start">
                    <ol class="breadcrumb breadcrumb-arrows mb-2 js-media-move-breadcrumb"></ol>
                    <div class="list-group overflow-auto media-move-folders js-media-move-folders"></div>
                </div>
            `,
            buttons: [
                { id: 'cancel', text: escapeHtml(Translator.trans('Cancel')) },
                { id: 'move', text: escapeHtml(Translator.trans('Move here')), style: 'primary' },
            ],
        });

        const breadcrumb = element.querySelector('.js-media-move-breadcrumb');
        const folderList = element.querySelector('.js-media-move-folders');

        const showMessage = message => {
            const messageElement = document.createElement('div');
            messageElement.className = 'list-group-item text-secondary';
            messageElement.textContent = message;
            folderList.replaceChildren(messageElement);
        };

        const createFolderButton = (name, path, iconName) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'list-group-item list-group-item-action d-flex align-items-center gap-2';
            button.dataset.path = path;

            const icon = this.createIcon(iconName);
            icon.classList.remove('icon-lg');

            const label = document.createElement('span');
            label.className = 'text-truncate';
            label.textContent = name;

            button.append(icon, label);

            return button;
        };

        const open = async path => {
            const currentRequestId = ++requestId;
            directory = path;
            this.renderBreadcrumb(breadcrumb, path, false);
            showMessage(Translator.trans('Loading...'));

            let items;

            try {
                items = await this.fetchItems(path);
            } catch (error) {
                if (currentRequestId === requestId) {
                    showMessage(this.getErrorMessage(error));
                }

                return;
            }

            if (currentRequestId !== requestId) {
                return;
            }

            const folders = items
                .filter(item => item.isDirectory && !excludedPaths.includes(item.path))
                .sort((first, second) => this.collator.compare(first.name, second.name));
            const buttons = folders.map(folder => createFolderButton(folder.name, folder.path, 'folder'));

            if (path !== '') {
                buttons.unshift(createFolderButton('..', getParentPath(path), 'folder-up'));
            }

            if (buttons.length === 0) {
                showMessage(Translator.trans('This folder has no subfolders.'));

                return;
            }

            folderList.replaceChildren(...buttons);
        };

        breadcrumb.addEventListener('click', event => {
            const link = event.target.closest('a[data-path]');

            if (link) {
                event.preventDefault();
                open(link.dataset.path);
            }
        });
        folderList.addEventListener('click', event => {
            const button = event.target.closest('button[data-path]');

            if (button) {
                open(button.dataset.path);
            }
        });

        open('');

        return (await closed) === 'move' ? directory : null;
    }

    startDrag(event) {
        const tile = event.target.closest?.('.media-tile[data-path]');

        if (!tile) {
            return;
        }

        const path = tile.dataset.path;
        const paths = this.selectedPaths.has(path) ? [...this.selectedPaths] : [path];

        this.internalDrag = { paths };
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData(DRAG_DATA_TYPE, JSON.stringify(paths));
    }

    endDrag() {
        this.internalDrag = null;
        this.clearDragHighlights();
    }

    dragOver(event) {
        if (this.isInternalDrag(event)) {
            const dropTarget = this.getMoveDropTarget(event);
            this.highlightDropTarget(dropTarget);

            if (dropTarget !== null || this.dropZoneTarget.contains(event.target)) {
                event.preventDefault();
                event.dataTransfer.dropEffect = dropTarget === null ? 'none' : 'move';
            }

            return;
        }

        const isOverDropZone = this.dropZoneTarget.contains(event.target) && this.isFileDrag(event);
        this.dropZoneTarget.classList.toggle('media-drop-zone-active', isOverDropZone);

        if (isOverDropZone) {
            event.preventDefault();
            event.dataTransfer.dropEffect = 'copy';
        }
    }

    dragLeave(event) {
        if (event.relatedTarget === null || !this.element.contains(event.relatedTarget)) {
            this.clearDragHighlights();
        }
    }

    drop(event) {
        this.clearDragHighlights();

        if (this.isInternalDrag(event)) {
            event.preventDefault();

            const dropTarget = this.getMoveDropTarget(event);

            if (dropTarget !== null && this.internalDrag !== null) {
                this.clearMessages();
                this.enqueueMoves(this.internalDrag.paths, dropTarget.dataset.mediaDropPath);
            }

            return;
        }

        if (!this.dropZoneTarget.contains(event.target) || !this.isFileDrag(event)) {
            return;
        }

        event.preventDefault();

        const entries = [...event.dataTransfer.items]
            .filter(item => item.kind === 'file')
            .map(item => item.webkitGetAsEntry())
            .filter(entry => entry !== null);

        this.clearMessages();
        this.uploadDroppedEntries(entries, this.currentPath);
    }

    isInternalDrag(event) {
        return this.internalDrag !== null || event.dataTransfer.types.includes(DRAG_DATA_TYPE);
    }

    isFileDrag(event) {
        return event.dataTransfer.types.includes('Files');
    }

    getMoveDropTarget(event) {
        const element = event.target instanceof Element ? event.target : event.target.parentElement;
        const dropTarget = element?.closest('[data-media-drop-path]');

        if (!dropTarget || !this.element.contains(dropTarget) || this.internalDrag === null) {
            return null;
        }

        const targetPath = dropTarget.dataset.mediaDropPath;
        const isDraggedOrDescendant = this.internalDrag.paths.some(
            path => targetPath === path || targetPath.startsWith(`${path}/`),
        );

        return isDraggedOrDescendant || targetPath === this.currentPath ? null : dropTarget;
    }

    highlightDropTarget(dropTarget) {
        this.element.querySelectorAll('.media-drop-target').forEach(element => {
            if (element !== dropTarget) {
                element.classList.remove('media-drop-target');
            }
        });
        dropTarget?.classList.add('media-drop-target');
    }

    clearDragHighlights() {
        this.highlightDropTarget(null);
        this.dropZoneTarget.classList.remove('media-drop-zone-active');
    }

    clearMessages() {
        if (this.isQueueRunning) {
            return;
        }

        this.errorLines = [];
        this.renderErrors();
        this.setStatus('');
    }

    addErrorLine(message) {
        this.errorLines.push(message);
        this.renderErrors();
    }

    renderErrors() {
        this.errorsTarget.replaceChildren(
            ...this.errorLines.map(line => {
                const lineElement = document.createElement('div');
                lineElement.textContent = line;

                return lineElement;
            }),
        );
        this.errorsTarget.classList.toggle('d-none', this.errorLines.length === 0);
    }

    setStatus(message) {
        this.statusTarget.textContent = message;
        this.statusTarget.classList.toggle('d-none', message === '');
    }
}
