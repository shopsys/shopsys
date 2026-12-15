# Project Vindima: Tiptap WYSIWYG (CKEditor replacement) Implementation Plan

## Overview

A new WYSIWYG form type built on Tiptap (MIT packages only) replaces CKEditor in all 21 admin fields that use it today (SSP-4646, AC1). The editor has modes with different toolbars, defined per project in configuration; the framework ships two. Existing HTML loads without breaking: markup the editor cannot model is kept, and whatever cannot be kept is listed in a warning at the field.

This is the second part of Project Vindima, after Media (`docs/plans/vindima-media.md`). CKEditor inside GrapesJS stays until the block editor (AC3) removes GrapesJS.

## Current State Analysis

- 21 fields in 15 framework form types (`git grep "CKEditorType::class" packages`) use `FOS\CKEditorBundle\Form\Type\CKEditorType` with the FOS `default` config. The `email` config has no consumer.
- `packages/framework/src/Form/WysiwygTypeExtension.php` extends `CKEditorType`:
    - it adds `WysiwygCdnDataTransformer` (CDN rewrite on save);
    - it sets `contains_html`, so `HtmlContentTypeExtension` adds `rel="noopener"` on save;
    - it renders the `available_variables` help (Payment, Terms and conditions);
    - its `contentsCss` entry `admin-wysiwyg` no longer exists.
- `project-base/app/src/Form/Type/CKEditorTypeExtension.php` sets `allowedContent = true`, so stored HTML can contain anything.
- Click-to-edit: `CKEditorType.html.twig` shows a sanitized preview card (`shopsys.ckeditor_preview`) with an "Edit" button; `CKEditorRendererDecorator` starts CKEditor on a click on the preview; `CKEditorPreview.js` hides the card and blocks link navigation. The caret is not placed where the user clicked.
- The Media picker returns a URL to CKEditor through `CKEditorFuncNum` (popup) and to GrapesJS through `fileManagerInsertImageCallback` (modal iframe), `media_manager_controller.js:611-620`.
- CKEditor JS is loaded on every admin page by `ckeditor_init()` (`packages/administration/templates/layout/base.html.twig:20`). GrapesJS uses it through `grapesjs-plugin-ckeditor`.
- `FormChangeInfo.js:39-48` listens to `CKEDITOR.instances`; for other widgets it relies on a bubbling `change` event.

## Desired End State

- A mode is a named editor configuration (toolbar, styles) in the project's configuration, so a project gets an editor with only bold and italic, or one with only image, link and superscript, by adding a few lines of YAML (user decisions R5-2 and R5-3). The framework ships two modes, `default` and `simple`.
- All 21 fields use `WysiwygType` with a mode:
    - **default** (5): product description, category description, SEO mix description, brand description, additional service description.
    - **simple** (16): blog category description, notification bar text, store description and directions, the 4 customer communication texts, withdrawal instructions, contact form main text, the 2 personal data texts, payment instructions, transport instructions, tracking instructions, mail footer.
    - The 4 e-mail fragment fields (payment, transport and tracking instructions, mail footer) save a single paragraph without `<p>`, and Enter there inserts a line break instead of a new paragraph (design decision 5, user decision R5-Q1).
- Each field shows today's preview card of the stored HTML with the "Edit" button. A click anywhere on the card starts the editor with the caret where the user clicked (at the end when the click hits no text); the "Edit" button puts the caret at the start.
- Toolbars:
    - default: bold, italic, underline, strike, subscript, superscript, H2–H4, the "Style" dropdown, bullet and numbered list, text alignment, link, image, table, clear formatting, HTML source. No blockquote button: the storefront shows a quote like a plain paragraph (user decision Q1); stored quotes are preserved.
    - simple: bold, italic, link, HTML source.
    - Every mode keeps all markup (design decision 1); a mode without a button only cannot create that markup.
    - In every mode Enter starts a new paragraph and Shift+Enter inserts `<br>`.
    - Toolbar buttons show the state at the caret and have Tabler tooltips.
    - A started editor's toolbar stays visible while the user scrolls through that editor (design decision 11).
- Formatting behaviour (design decision 12):
    - Alignment: blocks that look the same show the same button state; a click on the lit button removes the alignment.
    - Clear formatting always has a visible effect, also with only a caret.
    - ArrowRight at the end of formatted text (bold, superscript, link, …) leaves the formatting without inserting anything.
- Links and images are edited next to the link or on the image, never in a panel that moves the content (design decisions 11 and 14):
    - Link: a popover with the URL; "Choose from Media" is a link-style action on the URL label's row, not part of the input (user decision R3-Q5); "Open in new window"; with the caret in a link a bubble offers "Remove link"; the text being linked stays highlighted while the popover has focus. A link confirmed in the link form, new or edited, on text or on an image, gets `tabindex="0"` and keeps its other attributes, as the removed CKEditor plugin `defaultlinkvalues` did in the link dialog (user decision R5-11).
    - Image (a mode with the image item): one click anywhere on an image selects it and shows a row of icons laid over the top of the image (like Froala or TinyMCE): replace (Media first, a quick upload by drag and drop or an upload button, any URL last, with a preview before it is confirmed; user decision R5-4), alt text, alignment none / left / right with text flowing around it, width, link, caption and styles. Each icon opens a small panel for that one setting. The row shows which settings the image has (user decision R4-2). A linked image is edited only there, never through a separate link bubble. While an image is selected, the toolbar actions that make no sense for an image are disabled.
    - Image width: one of the project's preset widths, the original width or a custom width in px; no drag resizing, no height, percent or aspect ratio (user decision R3-3). An image from the WYSIWYG storage is downloaded in that width (`?width=N`) and gets a `srcset`, so the browser picks a smaller or a sharper (HiDPI) variant (user decision R3-4).
    - A newly inserted or replaced image from the WYSIWYG storage gets the project's default width right away (smaller when the image itself is smaller), so it has `?width` and `srcset` without the admin doing anything (user decision R5-1). No image is ever given a width above the resizer's largest allowed size (1920 by default), not even with "Original" or a custom width.
    - Caption: an image can get a caption (`<figure>` with `<figcaption>`).
    - Styles: a mode can offer named styles that add a CSS class to an image, a paragraph, a heading, a list, a table or selected text (user decision R3-Q7). Image styles are in the image toolbar, the others in a "Style" dropdown of the main toolbar that lists only the styles for what is under the caret. The default mode ships "Border" and "Shadow" for images; a project defines its own.
- The editor writes markup and classes only; their storefront look is listed in _Storefront styling handoff_ and written by the frontend team (user decision R3-1). Until then a caption and the image styles look plain, in the editor and on the storefront alike.
- The preview and the editor show the content with the storefront look, as CKEditor does today, including classes and inline styles (a floated or styled image looks the same before and after the click, user decision R3-Q3). A bulleted or numbered list and a table cell look and are saved as with CKEditor (no paragraph gap inside them, design decision 10).
- The HTML source view shows block elements on separate lines (design decision 13).
- A disabled field shows the preview with its whole content (no height limit, fade or pointer cursor; the card gets `wysiwyg-disabled`, user decision R5-12), but a click does not start the editor.
- A field whose content cannot be fully represented shows a warning that lists what would be lost if the text is edited.
- A field whose HTML the user did not change is saved byte for byte as it was loaded (plus the existing server-side CDN rewrite and noopener), even after a click into it.
- An empty editor saves an empty value, never `<p></p>`.
- Only MIT runtime packages are added. No `CKEditorType`, `WysiwygTypeExtension`, `CKEditorRendererDecorator`, `CKEditorPreview.js` or `CKEditorFuncNum` bridge is left. The FOS bundle and CKEditor JS stay only for GrapesJS.

Verification: run the automated checks in each phase, then the manual steps under _Testing Strategy_.

### Key Discoveries

- **Performance** (benchmark in the brief): 120 eagerly started Tiptap editors block the page for 0.46 s (1.9 s at 4× CPU slowdown). Click-to-edit stays (user decision); one editor starts in 4–20 ms.
- **ProseMirror drops silently:** unknown elements (children kept), `script`/`style`/`object` with their content, and every attribute an extension does not declare. `enableContentCheck` reports only unknown elements, never attributes, so it cannot serve AC1.3.
- **Preservation that works with the MIT core** (verified with 3.35.2):
    - global attributes added to nodes and marks;
    - a generic block node for `div` and similar containers (`content: 'block+'`);
    - a raw HTML atom node that stores `outerHTML` and renders it back on serialization;
    - a generic inline mark for `font`, `span` and other unknown inline tags.
- **Preservation pitfalls** (verified in a scratchpad lab):
    - a generic inline mark that excludes itself collapses nesting: `<font size="3"><font color="maroon">` (demo product 126) loses `size`, and CKEditor's nested FontSize/TextColor spans lose the outer span;
    - a block-only raw atom splits `<p>text <iframe> text</p>` into three blocks, and "original minus output" does not notice, because nothing is missing;
    - a `div` with only inline content gains a `<p>` inside;
    - ProseMirror drops comments, including MSO conditional comments with their content.
- **Style conflicts:** a generic `style` attribute must leave out the properties an extension models (for example `text-align` from TextAlign), otherwise the output contains both and a changed alignment keeps the old one.
- **`contenteditable` in stored data** (`div[contenteditable=false]` in demo products) must be kept in the output but must not be applied in the editing view.
- **Image size and float:** `@tiptap/extension-image` 3.35.2 has a `resize` option with drag handles that writes `width`/`height` in px (`image.ts:34-38,153-263`). The user rejected it: the editor width is not the storefront width, so a dragged px size is a guess. Float has no extension; CKEditor's image dialog wrote it as inline `style="float:…"`. The storefront `user-text` styles `img` with `my-8 block max-w-full h-auto!` (`user-text.css:125-127`), so a stored width applies, the height follows the ratio and an inline float works; e-mails keep inline styles.
- **Silent changes to avoid:** StarterKit Link adds `target="_blank" rel="noopener noreferrer nofollow"` unless `HTMLAttributes {target: null, rel: null, class: null}`; Image must be `inline: true`, otherwise it splits paragraphs.
- **Harmless normalisation** happens only when the field is edited: `b` → `strong`, `i` → `em`, table `colgroup`/`col`, `rgb()` colours, whitespace at the end of a block (`text </h2>` → `text</h2>`). `&nbsp;` and `{variable}` hrefs survive.
- **`<li><p>` is not harmless** (Phase 2 user test): ListItem content is `paragraph block*`, so Tiptap writes `<li><p>…</p></li>` and `<td><p>…</p></td>`. `.user-text p` has `mb-6 lg:mb-8` and no `li > p` reset, so list items and cells become as far apart as paragraphs, in the editor and on the storefront after a save. CKEditor wrote `<li>text</li>`. A tight serializer that unwraps a lone attribute-less `<p>` round-trips to the same document (verified in jsdom, design decision 10).
- **Lessons from the Phase 2 user test** (verified with 3.35.2 unless noted):
    - `updateAttributes` on an image goes through `setNodeMarkup`, which replaces the leaf; NodeSelection maps to a text caret before the image. The image is then no longer "selected", the Image button opens an empty insert dialog (the "float did nothing on the first try" report), and a caret as tall as the image blinks next to it. `tr.setNodeAttribute(pos, …)` keeps the NodeSelection.
    - Image `draggable: true` turns a click with 3–6 px of mouse movement into a text selection; a `mousedown` handler that resolves `posAtCoords().inside` to an image and dispatches a NodeSelection selects it reliably.
    - `unsetAllMarks` does nothing on an empty selection (not even stored marks) and never touches alignment or block nodes. Tiptap `clearNodes` destroys a table with only a caret in a cell and lifts single list items, so it cannot serve clear formatting.
    - Mark `exitable` handles ArrowRight only at the very end of a text block and inserts a space (`Mark.ts:176-202`); Link has it on. An own ArrowRight handler that drops the marks ending at the caret from the stored marks works at a block end and in the middle of text.
    - TextAlign `defaultAlignment: null`: an unaligned block is `null`, an explicit stored left is `'left'`, so `isActive({textAlign: 'left'})` differs for blocks that look the same.
    - Focusing an input in the admin DOM clears the native selection inside the shadow root. `Selection` from `@tiptap/extensions` 3.35.2 (MIT, already installed through StarterKit) draws it as a decoration while the editor is blurred.
    - The admin header is `sticky-lg-top` (z-index 1020, about 72 px, 105 px with the mailer row); only `body` scrolls, so a `position: sticky` toolbar inside the field's card sticks under it and leaves with the card. Popper 2.11.8 (MIT) is already bundled through `@tabler/core` and finds scroll parents across the shadow boundary. Tiptap BubbleMenu hides on blur and on an empty selection, appends into the shadow root and has no Escape handling, so it fits a form popover badly.
    - The storefront `.user-text` has no rule for `blockquote` (preflight resets it to a plain block), no margin below `table`, and no side margin for a floated image. CKEditor had the same gaps (its `contents.css` was replaced by `tailwind-for-admin`).
    - Viewport media queries inside the shadow root follow the admin window, not the editor width, so the editor always shows desktop spacing; CKEditor's iframe showed mobile spacing in a narrow editor. Known limitation, not addressed.
    - Source view: Tiptap output is one line. Whitespace between block-level tags is ignored by ProseMirror and rendered by nothing in `.user-text`; whitespace between inline elements is not safe. js-beautify (non-MIT dependencies) and Prettier collapse `pre-wrap` text and rewrite `script`/`style`.
- **Lessons from the round 3 user test** (2026-12-12, research workflow wf_25b228b3-113, verified in code unless noted):
    - The popover had no shadow: `--tblr-box-shadow-dropdown` does not exist in Tabler 1.7.4 (`--tblr-shadow-dropdown` and `--tblr-shadow-lg` do), so it blended with the content.
    - Popper re-runs `flip` on every scroll, so a bubble with `bottom-start` and a `top-start` fallback jumped above and below the image; `preventOverflow` with `altAxis: true` pushed a tall form over a tall image.
    - A linked image is an inline `image` node with the `link` mark. The image bubble won over the link bubble, so the link was unreachable; the toolbar Link button turned the NodeSelection into a text selection; `isActive('link')` is true for the selected image. Bold on a selected image wraps the `<img>` in `<strong>`. `editor.can()` returns true for marks, lists and alignment on a selected image, so it cannot decide what to disable.
    - Only the table items had `isEnabled`; every other toolbar item stayed enabled with an image selected.
    - A stored `<figure><img><figcaption>` is saved as `<figure><p><img></p><figcaption>` without a warning (generic container plus inline image). Tiptap has no official figure extension, only an unmaintained experiment (`demos/src/Experiments/Figure`); "Image Node Pro" is paid and React-only.
    - `<picture>` is a raw HTML atom (placeholder in the editor). The resizer snaps width and height separately, so art-directed crops per breakpoint are not exact; `srcset` gives the responsive gain without `<picture>`.
    - Image resizer (`project-base/app/web/imageResizer.php`): `width`, `height`, `resize=fit|fill|auto|crop`, allowed sizes `16 … 1920`, the next larger one is used, never enlarged; WebP through `Accept`. The CDN rewrite on save keeps the query string and rewrites every URL in a `srcset`. The CDN resizes `/content/wysiwyg/…?width=N` (verified by the user).
    - The storefront renders the stored HTML as it is (`UserText.tsx`, no sanitizer): `figure`, `figcaption`, `srcset`, `sizes` and `class` reach the browser. `.user-text img` is `h-auto!`, so a stored height or ratio would be ignored. There are no rules for `figure` or `figcaption`.
    - The admin preview sanitizer `shopsys.ckeditor_preview` (`allow_safe_elements`) drops `class` and `style`, so a floated or classed image looked plain until the click.
    - CKEditor on 21.0 had one global config for all fields; its Styles dropdown was removed in 2014. Project-defined styles are new.
- **Fragment values:** demo data is one line of text, `<br>`, marks and links without `<p>`; it is substituted into `<p>…<br/>` in e-mails and on the order confirmation page. The 4 fields were edited with the CKEditor `default` config, which wraps text in `<p>`, so real project data also contains paragraphs. An `inline*` document would flatten those (`<p>a</p><p>b</p>` → `ab`), so Fragment keeps the normal document and only unwraps a single plain paragraph on output.
- **Storefront wrappers:** store and blog category are rendered inside `<p>`, contact and personal data inside `<span>`. CKEditor already produced `<p>` there when a field was edited; the `simple` mode keeps that behaviour (those fields do not set `inline`).
- **Coexistence:** CKEditor stays loaded for GrapesJS. Its auto-inline runs once on DOM ready (`CKEDITOR.domReady(… CKEDITOR.inlineAll())`), before any click-started Tiptap editor exists, so no guard is needed. GrapesJS also needs the `sharedspace` and `strinsert` plugins and the `.cke_combo_text` admin style.
- **Storefront look:** CKEditor loads `/tailwind-for-admin/style.css` (compiled storefront Tailwind, `project-base/storefront/package.json:10`) into its iframe with `bodyClass: user-text`. In the admin DOM the file would break Tabler. Tailwind 4 emits its theme variables and base styles for `:root,:host` and `html,:host`, so the file works inside a shadow root and stays there.
- **Bundle size:** about 146 KB gzip. A dynamic `import()` on the first click keeps it out of admin pages without an editor (precedent: `packages/framework/assets/js/common/components/datePicker.js:35`).
- **Licences:** the Tiptap runtime packages and their dependencies are MIT. BSD-2 is acceptable when needed (user). `@tiptap/html` (BSD-2 through `happy-dom`) is not needed. `check-licenses.sh` also allows BSD, ISC and Apache, so it does not prove "MIT only".
- **Translations:** extraction reads only `Translator.trans('literal')` in `.js` files; msgids go to `packages/administration/translations/messages.{cs,en,sk}.po`.
- **Dependency direction:** framework form types cannot reference administration classes, so `WysiwygType` lives in the framework; its widget theme lives in administration (form themes in `templates/form/**` register automatically).

## What We're NOT Doing

- Replacing CKEditor inside GrapesJS, removing the FOS bundle, `ckeditor:install`, `ckeditor_init()`, `CKEditorLinkNoopener.js`, `CKEditorLinkVariableProtocol.js` or the `FormChangeInfo` CKEditor hook. All of this goes with AC3.
- A server-side sanitizer on save.
- Toolbar buttons for font colour, font size, indent, layout grid, iframe or Flash. Such existing markup is only preserved.
- Changing storefront wrappers or e-mail templates (decision Q1), and writing storefront `.user-text` CSS: the frontend team writes it from _Storefront styling handoff_ (user decision R3-1).
- E-mail specifics (classes, `srcset` and `figure` in mail clients): e-mails move to the non-GrapesJS editor of phase 3, probably MJML (user, R3-E).
- Image resizing by dragging; image height, percent widths and aspect ratio changes (user decision R3-3).
- `<picture>` output (design decision 14).
- Dropping an image file onto the editor content (quick upload is in the replace panel only, design decision 14).
- Native drag and drop of images inside the editor: the click-selection handler of design decision 11 prevents it (cut and paste moves them).
- Renaming the `shopsys.ckeditor_preview` sanitizer (public name, also used by the notification bar grid).
- A one-time scan of existing data for unsupported markup.
- Paste filtering. Pasted HTML is kept as CKEditor with `allowedContent = true` keeps it today.

## Implementation Approach

The editor core (schema, preservation, loss detection, modes) is a plain JS module tested with Jest. A framework form type carries the mode and the existing server-side behaviour. An administration widget theme and a Stimulus controller provide the click-to-edit preview, all toolbars, dialogs, the Media picker and the warning. Then all fields switch to the new type in one step, and the CKEditor form wiring is removed in the same step, so every commit leaves the admin working.

### Design decisions

1. **One schema for all modes.** All modes load the same extensions, so switching mode never loses markup; a mode differs only in its toolbar and styles. A project adds its own Tiptap extension (node, mark or behaviour) with `registerWysiwygExtension(extension)` from its admin entry (`registry.js`, user decision R5-10); `createExtensions()` appends the registered extensions to the framework ones, so they join the schema of every editor created after the registration (the editor is created on the user's click, after the admin entry ran). A project toolbar item can then call the extension's commands.
2. **The textarea is the source of truth.** Right after the content is loaded, the controller keeps the output HTML (the tight serialization of design decision 10, `getOutput`) as a baseline. On every document change it compares the output HTML with the baseline: when they differ it writes the new HTML into the textarea, when they are equal again (for example after undo) it restores the original value. Content is loaded with `emitUpdate: false`, and normalisation transactions such as table fixing do not count as an edit. Edits in the HTML source view go into the textarea verbatim.
3. **Loss detection** compares the original HTML with `getHTML()` right after the content is loaded (on start and after leaving the source view):
    - a multiset of signatures per element: tag, each class, each attribute as `name=value`, each style declaration normalised through `CSSStyleDeclaration`; every signature also carries the parent tag (the nearest ancestor that is not `p`, `tbody`, `thead` or `colgroup`), so a moved element counts as lost;
    - equivalent tags count as the same (`b`/`strong`, `i`/`em`, `strike`/`del`/`s`); an `align` attribute counts as `text-align` and a numeric `col` `width` attribute as `width` in px;
    - an inline element identical to its directly preceding sibling is counted once, because the editor merges them;
    - bare `tbody`, `thead`, `colgroup` and `col` tags are ignored, their attributes are not; an attribute-less `<p>` that design decision 10 unwraps from an `li`, `td` or `th` is not reported;
    - comments, and the normalised text content, are compared too;
    - the result is "original minus output".
4. **Accepted normalisation** happens only after an edit and is listed in the Jest tests: a top-level `<br>` between blocks becoming `<p><br></p>`, `<pre><code>`, table `min-width` styles; a `col` `width` attribute becomes a `width` style with `colwidth` on the cells and a table width.
5. **Single-paragraph output** (`WysiwygType` option `inline`, renamed from `unwrap_single_paragraph` by the user on 2026-12-14 ("inline"), set on the 4 e-mail fragment fields; user decision R5-Q1): Enter inserts a line break (`<br>`, like Shift+Enter), so the editor never starts a second paragraph there; when the document is one paragraph without attributes, the output is its content without `<p>` (`a<br>b`, `<strong>x</strong>`); otherwise the full HTML (a stored value with several paragraphs loads and saves unchanged). A stored single `<p>` becoming unwrapped is not reported as loss. The value is a piece of text: the mail template (`Instructions: X<br/>`) and the admin-written mail and order-confirmation texts place it inside their own sentence or paragraph, so the field carries no block of its own.
6. **Modes are project configuration** (user decisions R5-2 and R5-3, replaces the enum and the JS mode registry):
    - Bundle configuration `shopsys_framework.wysiwyg.modes` (user decision R5-10, replaces the container parameter `shopsys.wysiwyg.modes`) maps a mode name to `{toolbar: [...], styles: [...]}`; `toolbar` lists toolbar item names with `'|'` as a group separator, `styles` lists `{name, title, element, class_name}` (design decision 15). The modes live only in the project, in `project-base/app/config/packages/shopsys_framework.yaml` (as the CKEditor config lived in the project's `fos_ck_editor.yaml`); the framework defines none, so a project changes a built-in mode or adds its own by editing its own file and copies nothing:
        ```yaml
        shopsys_framework:
            wysiwyg:
                modes:
                    default:
                        toolbar: [bold, italic, '|', link, image, '|', source]
                        styles:
                            - { name: imageBorder, title: 'Border', element: image, class_name: image-border }
                    simple:
                        toolbar: [bold, italic, '|', link, '|', source]
                    perex:
                        toolbar: [image, link, superscript]
        ```
    - `Configuration` (framework `DependencyInjection/Configuration.php`) validates the tree when the container is built: `wysiwyg`, `modes`, `image_widths` and `image_default_width` are required (the framework has no defaults), `default` and `simple` must exist (framework forms use them), `toolbar` is required, a style needs `name`, `title` and `class_name`, and `element` is one of `image`, `paragraph`, `heading`, `bulletList`, `orderedList`, `table`, `text`. A mode defined again in another config file (for example only for `dev`) replaces that whole mode, the other modes stay (`performNoDeepMerging`, user: "nechat"). `ShopsysFrameworkExtension` passes the modes and the image settings straight to `WysiwygType` (no container parameter). Toolbar item names are checked only in the browser (they are registered in JS).
    - `WysiwygType` option `mode` defaults to `default` and is validated against the configured names. `buildView` passes the mode's definition to the widget (style titles are msgids translated there; the two framework titles are marked with `t()` in `WysiwygType` so the extractor keeps them).
    - JS: toolbar items stay a small registry in the main admin bundle (`registerWysiwygToolbarItem(name, {icon, title, run, isActive, isEnabled, keepsEnabledInSource})`, `title` is a function so the translation is read at render time; `{type: 'select', title, options}` is a select item, `{type: 'dropdown'}` the "Style" dropdown). The framework registers its items through it; a project registers an own item from its admin entry, which is the only case that needs JS. An unknown item name fails with the registry's existing "not registered" error.
    - The toolbar is rendered by the controller from the mode's item list.
    - `WysiwygModeEnum`, `registerWysiwygMode` and `getWysiwygMode` do not exist.
    - Project-wide image settings, rendered into the widget:
        - `shopsys_framework.wysiwyg.image_widths`, required bundle configuration in the project file (`[256, 480, 768, 1024]` in project-base, px; user decision R5-10): the width presets;
        - `shopsys_framework.wysiwyg.image_default_width`, required bundle configuration in the project file (`768` in project-base, px): the width a newly inserted storage image gets (user decisions R5-1 and R5-10);
        - the image resizer's allowed sizes, read from the env variable `IMAGE_RESIZER_ALLOWED_SIZES` (comma-separated px, default `16,24,32,48,64,96,128,256,384,480,768,1024,1440,1920` in the framework `parameters_common.yaml` and in `project-base/app/.env`), which `project-base/app/web/imageResizer.php` reads instead of its hardcoded list (user decision R3-Q6). The storefront copy in `next.config.js` stays (separate application). A preset that is not an allowed size still works (the resizer uses the next larger size).
7. **Media picker** opens in `ModalWindow` with an iframe and the existing `fileManagerInsertImageCallback`, as GrapesJS does. Picking a file (double click or "Choose") fills the URL and closes the picker in every form that offers it: the link popover, the image replace panel and the image link panel (user decision R4-3).
8. **Storefront look in a shadow root:** the preview content and the editor element live in a shadow root that links `/tailwind-for-admin/style.css` and wraps the content in `.user-text`; the toolbar, the popover and the warning stay in the admin DOM. Tiptap's `injectCSS` is off and its base styles are added inside the shadow root; the storefront `@property` rules (ignored in shadow trees) are copied into the document once. Verified in phase 2: Chromium and WebKit (selection, caret at click, bold, undo); Firefox could not be launched locally; IME not tested.
9. **Lazy loading:** the editor core is loaded with a dynamic `import()` on the first click, so pages without an editor do not download it.
10. **Tight list items and cells.** The output HTML is built with `DOMSerializer.fromSchema(schema).serializeFragment(doc.content)` (as `getHTMLFromFragment` does) and before reading `innerHTML` it unwraps a `<p>` that has no attributes and is the first child of an `li` whose other children are only `ul`/`ol`, or the only child of a `td`/`th`. An item with several paragraphs, or a paragraph with alignment or a preserved attribute, keeps its `<p>`. Getting the HTML, the textarea sync, the Fragment rule and the loss detector all use this output. In the editor DOM the `<p>` always exists, so the shadow-root styles give exactly those paragraphs `margin-bottom: 0; font-size: inherit` (`li > p:first-child:not([style]):not([class]):not(:has(~ :not(ul, ol)))`, `:is(td, th) > p:only-child:not([style]):not([class])`), which is what the storefront shows for the unwrapped markup.
11. **Editor chrome.**
    - Sticky toolbar: `position: sticky; top: var(--wysiwyg-sticky-top, 0)`, where a ResizeObserver started with the first editor sets the variable on `documentElement` to the height of the admin top bar that is sticky at the current width (`header.navbar` at ≥ lg, the horizontal `aside.navbar-vertical` below lg, 0 when none); a static `top` like `toc.scss` (7.5rem) left a 30 px strip under the header where content showed through (verified). Opaque background, z-index above the content (`.ProseMirror` is `position: relative`) and below the admin header (1020) and the fixed action bar (1019). The toolbar is a child of the field's card, so it leaves with the card and two toolbars never overlap. It stays sticky in the HTML source view.
    - Floating layers (the link popover, the image toolbar and its panels) live in the admin DOM inside the widget and use Tabler elevation (`--tblr-shadow-dropdown` and a border, as `.dropdown-menu`), so they never blend with the content. They are positioned with Popper from `@tabler/core` against a virtual reference: `posToDOMRect(view, from, to)` for text and links, `view.nodeDOM(pos)` for an image. `preventOverflow` keeps them below the editor toolbar's rendered bottom edge (`getBoundingClientRect().bottom`, whether the toolbar is stuck or not, so a popover never covers the toolbar; verified 2026-12-12: a top padding from the CSS `top` let a flipped popover cover the unstuck toolbar) and above the fixed action bar (its top edge, measured); the `hide` modifier hides them when the anchor scrolls away. Popovers and panels have a fixed width (`22rem`, at most the viewport width minus margins), not shrink-to-content (225 px squeezed the URL input). Opening them never moves the content.
    - Link popover (text links only) has two states (user decision Q4). A compact bubble shows automatically while the editor has focus and the caret is in a link that is not on an image (shortened URL that opens in a new tab, "Edit", "Remove link"); it does not take focus and hides when the editor blurs, except when focus moves into the popover. The form (a row with the "URL" label on the left and a link-style "Choose from Media" button with a photo icon on the right, the URL input below it, user decision R3-Q5; the button keeps the small button padding so its hover background does not touch the text, and its right edge lines up with the input, user decision R4-1; "Open in new window") opens from "Edit" or from the toolbar Link button and focuses its input. Placement bottom-start with flip.
    - Image toolbar (design decision 14, user decision R3-2): while an image or a captioned figure is selected, or the caret is in a figure's caption (`getImageContext`, user decision R5-5), and the editor or the image UI has focus, a row of icon buttons with Tabler tooltips is laid over the image, centred near its top edge, inside the image. When the top of the image scrolls under the sticky toolbar, the row stays at the top of the image's visible part; it never flips above or below. It is always over the image (user decision R3-Q1): when the image is narrower or lower than the row, the row stays centred on the image and extends past its edges over the surrounding text. An icon opens its panel attached under the row; one panel at a time. The icon of a setting the image has (non-empty alt text, a float, a width, a link, a caption, an image style) is `active` with `aria-pressed`, the same look as an active main toolbar button; the icon of the open panel has `aria-expanded` and the primary background (user decision R4-2). Replace has no state.
    - Opening a form or panel scrolls the page so that the anchor and the form are visible below the sticky header and toolbar, only when they are not (the sticky toolbar lets the admin open it with the anchor off-screen; user decision). For an image the anchor is its icon row, not the whole image, so a panel opened over a tall image scrolled past its top does not scroll the page back up (user report R5-7).
    - Clicks and typing inside a popover or panel, and the Media picker modal, never close it. Escape or Cancel closes it without changes, Apply applies and closes it; both return focus and the selection to the editor. It also closes when the selection leaves the edited link or image (checked on every transaction, so its own changes such as widening the selection to the whole link do not close it), on a pointer-down outside the widget (what was typed is discarded), when the source view opens, and on destroy.
    - While a form has focus, `Selection` from `@tiptap/extensions` (`className: 'wysiwyg-selection'`, styled in the shadow root like `.selectedCell`) keeps the selected text highlighted. With only a caret in a link, opening the form first runs `extendMarkRange('link')` without `focus()`, so the whole link is highlighted. A selected image keeps its `ProseMirror-selectednode` outline.
    - With an image selected, the main toolbar disables every item except the HTML source (the image toolbar has its own link and replace). Each item states this through `isEnabled` (the heading select supports it too); `editor.can()` is not used for it.
12. **Formatting commands.**
    - Alignment: the effective alignment of a paragraph or heading is `textAlign ?? 'left'`. A button is lit when every paragraph and heading in the selection has its value, so an unaligned and an explicit-left block both light Left. Clicking Left, or a lit button, runs `unsetTextAlign()`; an unlit Centre, Right or Justify runs `setTextAlign()`. A stored explicit `text-align: left` is kept until the admin clicks an alignment button on that block. `defaultAlignment` stays `null`. This is how CKEditor 4 Justify behaved.
    - Clear formatting (`clearFormatting` command, one chain): `unsetAllMarks()` (Link stays, it is `clearable: false`; preserved `font`/`span` go, as in CKEditor); `unsetTextAlign()`; every heading in the selection becomes a paragraph (`setNodeMarkup` without `level`); the selected blocks are lifted out of a blockquote (`blockRange` with a blockquote predicate and `lift`, in a bounded loop for nested quotes); last, with an empty selection, the stored marks are set to the non-clearable marks at the caret (it must be last, `addStep` resets stored marks). Lists, tables, images, preserved containers and raw atoms are never changed; never `clearNodes`. (User decision Q3.)
    - Leaving a mark: an extension with priority 1001 handles ArrowRight with an empty selection: it compares `storedMarks ?? $from.marks()` with the marks of `$from.nodeAfter`; when some marks end at the caret it sets the stored marks to those that continue and returns true, otherwise false (normal move). With a non-empty selection whose end is the end of a mark, one ArrowRight collapses the selection to its end and drops those marks at once (the user's scenario: select `TM`, superscript, ArrowRight, type). Applies to all marks including Link and the preserved inline mark; nothing is inserted; the toolbar goes off at once; a second ArrowRight moves the caret. Link gets `exitable: false`, otherwise its handler inserts a space at the end of a block.
    - Enter keeps alignment, blockquote and marks of the current block (as CKEditor did); a second Enter on an empty line leaves the quote. No change.
13. **HTML source formatting.** `sourceFormat.js` inserts only a line break plus tab indentation at a boundary between two tags where at least one is block-level and the text between them is empty or whitespace; children of `ul`, `ol`, `table`, `thead`, `tbody`, `tfoot` and `tr` are indented (the CKEditor 4 `htmlwriter` rules). It never changes any other byte, never enters `pre`, `textarea`, `script`, `style` or comments, and is idempotent. The source view shows the formatted text and opens with the caret at its start (user decision R4-5); while it equals what was shown, the textarea keeps the value from before the source view, so opening and closing it without typing changes nothing (design decision 2). After typing, the textarea gets the source text verbatim. Syntax highlighting (user decision Q5): a Prism overlay. The native textarea stays the input (transparent text, visible caret); behind it an `aria-hidden` `<pre><code>` with the same font, padding, line height, `white-space: pre-wrap` and wrapping is re-rendered on input with `Prism.highlight(value, Prism.languages.markup, 'markup')` (plus a trailing space for a final newline) and follows the textarea scroll. `window.Prism = {manual: true}` is set before the dynamic import, otherwise Prism highlights the whole page on load. Token colours are a few own rules with Tabler variables, no Prism theme. The value lives only in the textarea, so design decision 2 is unchanged.
14. **Images** (round 3 user decisions R3-1 to R3-5).
    - Model:
        - `image` (inline, as before) for an image without a caption: `src`, `alt`, `width`, `height` (kept until the width changes), `float`, `srcset`, `sizes`; a link is the `link` mark; `class` and other attributes through the preserved attributes.
        - `figure`, an own node written after the Tiptap Figure experiment (user decision R3-D, no dependency): block, `content: 'inline*'` (the caption), `isolating`; it carries the same image attributes, the link (`href`, `target` and the `a`'s preserved attributes) and its own preserved attributes. It parses only a `figure` whose element children are one `img` (optionally inside one `a` that holds only that `img`) and at most one `figcaption` after it; any other `figure` stays a generic container. It serializes `<figure><a><img></a><figcaption>…</figcaption></figure>`, without `a` when there is no link and without `figcaption` when the caption is empty, so `<figure><img></figure>` round-trips. The `img` is not editable inside the node; a click on it selects the figure (the click-selection plugin of Phase 1).
        - Float is written on the `img` of an image and on the `figure` of a captioned image, so text flows around the image with its caption.
    - Caption toggle: an image becomes a `figure` at its place (a paragraph around an inline image is split; attributes, link and float move along; the caret goes into the empty caption, and the image toolbar stays over the image, user decision R5-5). An icon clicked with the caret in the caption first selects the figure. Turning it off makes the figure an image in a new paragraph at its place and drops the caption text (undo restores it). It also works when the image is the only content: the transaction sets `preventClearDocument`, otherwise Tiptap's clear-document plugin empties the whole document (user decision R4-4).
    - Width panel (decision Q2, user decision R3-3): a button per value of `shopsys_framework.wysiwyg.image_widths` ("480 px"), "Original" and a custom px number input (`min=1`, `max` = the largest allowed resizer size, `step=1`). "Original" writes the natural width, but at most the largest allowed size, when it is known, and removes the width when it is not (user decision R5-1).
    - Default width (user decision R5-1): Apply in the replace panel with a WYSIWYG storage URL, for a new image and for a replaced one, writes the width `min(image_default_width, natural width, largest allowed size)` with its `?width` and `srcset`; when the natural width is unknown it writes `image_default_width`. Other URLs get no width. A stored image without a width keeps it until its settings are applied (design decision 2). Changing the width removes `height` and the `width`/`height` style declarations and sets `?width=N` on a storage URL, as in decision Q2.
    - `srcset` (user decision R3-4): for an image on the WYSIWYG storage with a width N, every Apply that changes `src` or the width writes `srcset` with `…?width=W Ww` for each allowed resizer size W from N/4 up to the first one that reaches the smaller of 2N and the natural width; a W above the natural width becomes the natural width; deduplicated; and `sizes="(max-width: Npx) 100vw, Npx"`. For other URLs, without a width, or with an unknown natural width (`naturalWidth` of the image loaded in the editor or in the replace preview), both attributes are removed. Stored images get them only when their settings are applied (design decision 2).
    - Styles (user decisions R3-5, R3-Q7): the styles panel shows a toggle for each style of the mode with `element: 'image'` (design decision 15). The styles icon is not shown when the mode has none. The default mode: "Border" (`image-border`) and "Shadow" (`image-shadow`).
    - Image toolbar icons, in this order: replace, alt text, alignment (a panel with none / left / right), width, link, caption, styles (Delete and Backspace remove a selected image). The replace panel has "Choose from Media" as the primary button, then the quick upload, then "or enter a URL" with the preview of decision Q2 (the URL row follows the link form layout); an empty URL is invalid.
    - Quick upload (user decision R5-4, "Je otravné muset jít do médií a nahrávat tam"): the preview box is also a drop zone (the existing text "Drop files here or upload them.", with an "Upload" button that opens the file dialog, `accept` = the resizable image extensions `jpg`, `jpeg`, `png`, `gif`, `webp`). A dropped or chosen file is posted to `admin_media_upload` (route CSRF token) into the root folder of the Media storage (R5-Q2); a name that already exists (`409` with `suggestedName`, the upload is first sent with `conflict=ask`) shows in the panel the same choice as the Media page, "Overwrite" or "Save as <suggested name>", reusing the Media page's texts, and resends with `conflict=overwrite` or `rename` (R5-Q3); Cancel drops the upload; while it uploads the box shows a spinner and the buttons are disabled (my call, so a second drop does not start a second upload); after a successful upload the spinner stays while the image is preloaded, up to 3 tries 1 s apart (R5-6), and only a loaded image fills the URL field and the preview, Apply then inserts it with the default width; when the third try fails too, the URL field stays as it was and the box shows "The image was uploaded to Media but could not be loaded. Choose it from Media in a moment.", so nothing broken can be inserted; a refused file (type, size) shows the server's message under the box. `admin_media_upload` returns `{url}` of the stored file instead of an empty response. Every admin who can edit a field can use Media (brief: CREATE/EDIT in any role), so the upload is not gated separately; `uploadAction` keeps its own check. Dropping a file onto the editor content outside the panel is not supported. The link panel has the link form's fields plus "Remove link"; it sets the `link` mark on an image or the `href` of a figure. The toolbar Image button with nothing selected opens the replace panel at the caret and inserts the image on Apply, so Cancel changes nothing.
15. **Styles** (user decisions R3-5 and R3-Q7). A mode's `styles` entries are `{name, title, element, class_name}` with `element` one of `image`, `paragraph`, `heading`, `bulletList`, `orderedList`, `table` and `text`.
    - A block or image style adds or removes its `className` in the node's `class` (the preserved attributes of Phase 1); other classes stay. Several styles can be on at once.
    - A `text` style uses the existing generic inline mark of Phase 1 (`<span class="…">`), no new mark: applying it over a selection sets a `span` mark with that class (the class is added to a `span` mark that already covers exactly the selection); removing it removes the class and drops a `span` left without attributes. It is on when every selected character has a `span` mark with the class. Clear formatting removes it like the other generic inline marks.
    - "Style" dropdown in the main toolbar (Tabler `.dropdown-menu`, a toolbar item of type `dropdown`, because a select cannot show or switch off several active styles), shown only when the mode has styles other than `image`: it lists the styles for the node types at the caret (the paragraph or heading, the nearest list, the nearest table) and the `text` styles when the selection is not empty, grouped by element, each with a check mark when it is on for every matching node in the selection; a click toggles it for all of them. It is disabled when nothing applies and with an image selected (design decision 11).
    - The framework ships only the default mode's two image styles; text and block styles are a project's choice, because a class without a storefront rule changes nothing (_Storefront styling handoff_).

### Decisions and open questions (Phase 2 user test, 2026-12-11)

- **Q1 Storefront `.user-text` CSS** (decided): the editor looks exactly like the storefront and the storefront CSS does not change. So there is no blockquote button (the storefront shows a quote like a plain paragraph), and the missing gap below a table and the missing side margin of a floated image stay as they are, in the editor and on the storefront.
- **Q2 Image size** (decided): a width input in px in the image form (empty = original size). It is a number input (`min=1`, `step=1`, browser validation, user decision). It writes the `width` attribute, removes `height` and removes `width`/`height` declarations from the image's `style` (CKEditor wrote the size there and it would override the attribute; user decision), other declarations stay (the storefront has `h-auto!`, the ratio stays). For an image on the WYSIWYG storage (the nginx imageResizer location: `/content/wysiwyg/` or `/content-test/wysiwyg/`, `jpg`/`jpeg`/`png`/`gif`/`webp`) it also sets the `width` query parameter of `src` to N, and removes it when the width is emptied; `imageResizer.php` snaps N to the closest larger allowed size and never enlarges. Other URLs are left alone. The CDN rewrite keeps the query string and the CDN resizes these URLs (verified, round 3). Round 3 replaces the form input by the width panel of design decision 14.
- **Q3 Clear formatting** (decided): marks, alignment, blockquote and headings (design decision 12).
- **Q4 Popover** (decided): automatic bubble at a link (design decision 11). A click outside discards what was typed in the form. Round 3 replaces the image bubble by the image toolbar.
- **Q5 Source view** (decided): formatting and syntax highlighting (design decision 13). `prismjs` 1.30.0 (MIT, no dependencies, core + markup about 4.3 KB gzip) is loaded with a dynamic `import()` when the source view first opens. CodeMirror 6 was rejected (+102–166 KB gzip).

### Decisions (round 3 user test, 2026-12-12)

- **R3-1 Storefront CSS:** we list what the storefront has to style (_Storefront styling handoff_) and hand it to the frontend team; this branch writes no storefront CSS. Q1 stays for everything else.
- **R3-2 Image UI:** a contextual icon toolbar laid over the image, not above it (design decisions 11 and 14).
- **R3-3 Size:** width only in this phase.
- **R3-4 Responsive images:** an automatic `srcset` for images on the WYSIWYG storage; no `<picture>`.
- **R3-5 Styles:** named styles as CSS classes, defined in the mode; the default mode ships "Border" and "Shadow".
- **R3-B Width presets:** configurable per project, not per mode (`shopsys.wysiwyg.image_widths`, now `shopsys_framework.wysiwyg.image_widths`, R5-10). Clarified by R5-2: the user's "předvolby … per projekt" meant editor configurations (modes), not width presets; the width presets parameter stays.
- **R3-D Caption:** an own `figure` node, no dependency.
- **R3-E E-mails:** not addressed now (phase 3 of the content editor, probably MJML).
- **R3-Q1 Small image:** the image toolbar is always laid over the image, also when it is smaller than the row.
- **R3-Q2 Original width:** "Original" writes the natural width, so the image gets a `srcset` (replaces Q2's "empty = original size").
- **R3-Q3 Preview:** the preview before the click shows classes and inline styles.
- **R3-Q4 Handoff list:** includes the older gaps (floated image spacing, table gap, blockquote).
- **R3-Q5 Media action:** "Choose from Media" is a link-style button on the URL label's row (variant B of the look check, screenshots 2026-12-12).
- **R3-Q6 Allowed sizes:** one env variable for the resizer and the editor; presets stay a separate parameter and must be allowed sizes.
- **R3-Q7 General styles:** styles for blocks, images and selected text (design decision 15).

### Decisions (round 4 user test, 2026-12-12)

- **R4-1 Media button padding:** "talčítko vybrat z médií má špatný padding" → `btn btn-link btn-sm py-0 px-2`.
- **R4-2 Image toolbar state:** "mini toolbar u obrázku nekomunikuje které věci jsou vyplněné/změněné proti originálu" → icons of the settings the image has are active; the open panel's icon is primary.
- **R4-3 Media picker in the image link panel:** "při vybrání z médií (double click, nebo tlačítko vybrat) u odkazu u obrázku se nezavře prohlížeč médií" → bug; the picker callback refreshed the replace preview in every panel and threw in the link panel.
- **R4-4 Caption on the only image:** turning the caption on must not empty the document ("1. Ano").
- **R4-5 Caret on start:** "když kliknu na upravit, jsem na konci popisu... ale typicky bych čekal začátek" and "když kliknu na html, kurzor by měl být na začátku" → the "Edit" button and the source view put the caret at the start.
- **R4-6 Spec first:** "všechny úpravy piš zároveň do specky, ju? Kdybychom to chtěli znovu resetovat."

### Decisions (round 5, 2026-12-12)

- **R5-1 Default width:** "Šířka ok, nechme zatím jen ji. Ale chtěli bychom ji nějak v defaultu používat. Nestálo by za to defaultně po vložení generovat srcset?" then "volil bych spíše B) než aby byly obrovské obrázky tím, co uživatelé budou dělat přirozeně" and "my víme, že obrázek by neměl být nikdy větší než 1920 (max cap)" → a new storage image gets `image_default_width` (capped by its natural width); no width ever above the largest allowed resizer size. Found: "Original" on a 2192 px image wrote `width="2192"`, `?width=2192` and `sizes … 2192px`.
- **R5-2 Modes per project:** "Myslel jsem konfigurační předvolby editoru. Jinými slovy chci editor, který bude mít jenom bold a italic, pak druhý, který bude mít jenom obrázek, odkaz a sup." → modes in the `shopsys.wysiwyg.modes` parameter (now bundle configuration `shopsys_framework.wysiwyg.modes` in the project, R5-10) (proposal accepted: "ok. to zní dobře").
- **R5-3 Built-in modes:** "V základu bych spíše nechal jen jeden mód (max 1 a druhý zjednodušený)" → `default` and `simple`; Rich fields use `default`, Basic and Fragment fields `simple` ("ok"). Replaces AC1.2's three modes.
- **R5-4 Quick upload:** "chceme umožnit rychlé nahrání obrázku přímo z [the replace panel]. Přetažením nebo tlačítkem upload. Je otravné muset jít do médií a nahrávat tam."
- **R5-5 Caption click:** "Když kliknu na popisek, obrázek poskočí (!) a zmizí (!!) obrázkový toolbar" (2026-12-14) → found: the image in a paragraph had an empty line above and below (ProseMirror helper nodes), the figure not, so it jumped 60 px; the toolbar showed only for a selected image, not for the caret in the caption.
- **R5-6 Uploaded image not loaded yet:** the quick upload showed a broken image and the URL worked moments later in a new tab (sync delay locally, possible with storage or CDN lag in production); the user picked "A)" (2026-12-14) → after a quick upload the replace panel shows a spinner and preloads the image, up to 3 tries 1 s apart; only a loaded image is inserted; when it does not load even on the third try, the panel shows an error and inserts nothing. Then the error showed for a real upload: the local sync delay was 7.8 s (Mutagen); serving `web/` to nginx from the php-fpm volume failed (403, Mutagen writes files as `0600`), so the user tried (verbatim) "zkus to prosím s tím delším čekáním..." (up to 15 tries), then rejected it: "stejně to neřeší problém správně... pokud se někomu nevejde ten sync do limitu a klikne na média a vybere nedosyncnutý obrázek, tak se mu stejně nezobrazí" → back to 3 tries 1 s apart as a guard against a short production lag; the local delay is fixed in the local Docker/Mutagen setup, not in the editor ("zkus 1+2").
- **R5-7 Panel scroll on a tall image:** "pokud mám odscrollováno a kliknu na styl, tak se nascrolluje nahoru. Působí to rušivě" (2026-12-14) → found: opening a panel scrolled so that the whole image fit from its top; now only the icon row and the panel have to be visible.
- **R5-8 Image row on insert:** "teď když vkládám obrázek, tak mám hned vidět tu obrázkovou lištu. není to uživatelsky přívětivé, protože se v té chvíli nemá co nastavovat" (2026-12-14) → the toolbar Image button opens only the replace panel, without the icon row (design decision 14 already said so; the row's `d-flex` overrode `hidden`).
- **R5-Q1 Enter in e-mail fragment fields:** first "ok, to ještě domyslím"; then (2026-12-14) "pokud se to obaluje do odstavce, tak pokud to odřádkuju, tak to bude blbě taky, ne?", "a neřešíme špatnou stranu? neměli bychom upravit tu šablonu pak?" (answered: the value also lands directly in admin-written texts, `OrderContentPageFacade`, so only the field can guarantee it), "ale pak vzniká druhý problém a to text, který nebude v žádném tagu" (answered: valid HTML, the template provides the wrapper) and the decision "kus textu" → Enter inserts `<br>` in the 4 fields (option `inline`, first named `unwrap_single_paragraph`; renamed after "unwrap_single_paragraph je teď nepřesné, ne?" → "inline"), the value stays one paragraph without `<p>`.
- **R5-Q2 Upload folder:** "do kořene médií" (2026-12-14) → quick uploads go to the root folder of Media.
- **R5-Q3 Name conflict:** "zeptat se" (2026-12-14) → a quick upload whose name already exists asks like the Media page (AC2.5): overwrite, or save under the suggested new name.
- **R5-Q4 Default width:** "změní v parametru" (2026-12-14) → `shopsys.wysiwyg.image_default_width` (now `shopsys_framework.wysiwyg.image_default_width`, R5-10).
- **R5-9 Table guides:** "u tabulky dejme nějaká vizuální vodítka, co myslíš? aby to vypadalo dobře i ve chvíli, kdy bude mít ohraničení" and "ano, jen v otevřeném editoru" (2026-12-14) → in the open editor every `td` and `th` gets a 1 px dashed light outline with `outline-offset: -1px` (shadow-root styles, scoped by `.ProseMirror`); the preview and the storefront are unchanged and nothing is written into the content. The outline takes no space and lies on a 1 px cell border, so a bordered table (`table.secondary` or a project class) shows no double line; tables are not told apart by class.
- **R5-10 Project configuration:** on my extensibility ratings (blockquote button 3, a new Tiptap extension 5, image or table style 2 and new mode 3 because the project had to copy the whole `shopsys.wysiwyg.modes` parameter): "Tlačítko, které potřebuje novou Tiptap funkci, je 5 … To je špatně.", "Zkopírovat celou konfiguraci režimů a přidat jeden řádek. … to taky není ideální", "Zkopírovat celou konfiguraci režimů a přidat nový režim. … strašné", "může být konfigurace režimů přímo v projektu?", "nebude lepší konfigurace namísto parametru?" and "ano, zapiš do specky a implementuj, i obrázkové parametry" (2026-12-14) → bundle configuration `shopsys_framework.wysiwyg` (`modes`, `image_widths`, `image_default_width`) with the modes only in the project file (design decision 6), and `registerWysiwygExtension` (design decision 1). Image settings: "to by mělo být taky v projektu" → required in the project file, no defaults in `Configuration`. Toolbar item names not validated in PHP and no separate public JS entry (a project imports `registry.js` as it does for toolbar items): "ok".
- **R5-12 Disabled field content:** the Phase 3 manual test found that a disabled field kept the 200 px preview limit, so the content below it could never be seen (product 10: 168 px hidden): "rozbal" (2026-12-15) → the card of a disabled field gets the `wysiwyg-disabled` class and the preview limit, fade and pointer cursor apply only to an enabled card that has not started.
- **R5-11 Link tabindex:** on my question whether new links get `tabindex="0"` like the removed CKEditor plugin `defaultlinkvalues` (accessibility): "tabindex ano" (2026-12-15); then "no všechny odkazy by to měly mít, ne?", on my note that `tabindex="0"` changes nothing on a link with `href` in common browsers: "proč tam tedy dáváme tabindex=0, když to na href nemá smysl?" and "zachovejme stejné chování pls" → the CKEditor behaviour: the plugin set the link dialog's tab index field to `0` for every link confirmed in the dialog, new or edited (all CKEditorType fields used the `default` config with the plugin), and the CKEditor build had no autolink. `LINK_HTML_ATTRIBUTES` in `extensions.js`; the link popover and `setImageLink` (image and figure) merge it into the link's other attributes on every apply. Links made by Tiptap autolink or link on paste do not get it. The output may put `tabindex` before `href`.

### Implementation decisions (round 5 regeneration, 2026-12-14, my calls awaiting the user's review)

Made by the review, the browser check and the visual review of the regeneration; a reset keeps them.

- The image toolbar exists only in a mode whose toolbar lists `image`; in other modes a stored image can still be selected and deleted, but not edited.
- Quick upload refuses a file whose extension is not `jpg`, `jpeg`, `png`, `gif` or `webp` in the browser, with the framework message "File type of \"%name%\" is not allowed." under the drop zone (red border), because the server also accepts PDFs and other Media types; nothing is uploaded.
- Replacing an image with a URL outside the WYSIWYG storage removes its width (and `height`, the width/height style declarations, `srcset`, `sizes`).
- The replace panel focuses the URL input on open, so Escape closes it like the other panels. While the upload spinner shows (all controls disabled), the panel itself holds the focus, so Escape still closes it and nothing is inserted afterwards; when the upload ends the focus goes to the first enabled control (the URL input, or the first conflict button), also after Cancel in the conflict question (review finding 2026-12-14, user: "oprav ten Escape během spinneru").
- Image toolbar row: separate icon buttons with a small gap (`display: flex` in `wysiwyg.scss` plus `gap-1 p-1`, not a joined `btn-group`; not the `d-flex` utility, whose `!important` beat `hidden` and showed the row over the insert panel, user report R5-8); hover on an unset button is a light tint (`--tblr-hover-bg`), so it never looks like a set state.
- Name conflict: a warning alert with the two file names in bold, then full-width buttons stacked: "Save under the new name" (primary), "Overwrite" (outline danger), "Cancel" (ghost), texts from the Media page; while it is open the Media button, the URL field and Cancel/Apply are disabled.
- Panels and the popover keep 8 px from the sticky toolbar above and the fixed action bar below: opening scrolls (up to 3 passes), a ResizeObserver scrolls again when the panel grows (preview, conflict question, error), and only when it still does not fit the panel gets a `max-height` (at least 160 px) and scrolls inside.
- The preview card before the click fades out between 152 and 200 px (`overflow: clip`) instead of a hard cut; a disabled card is not limited (R5-12).
- Alignment uses separate buttons like the width presets, the selected option gets the focus on open; the row's alignment icon shows float-right for an image floated right; "Original" in the width panel is active when the width equals the natural width (capped at the largest allowed size).
- Link bubble: the URL takes the free width (`text-truncate flex-grow-1`), "Remove link" is an icon button with a tooltip and `aria-label`.
- A disabled heading select shows an empty label ("—" only for a mixed selection while enabled).
- Style entries keep `class_name` in JS too (no renaming in the controller). Style titles are translated with `Translator::staticTrans` (the form ECS requires); "Border" and "Shadow" are marked with `t()` in `WysiwygType` and live in the framework `messages.*.po`.
- The upload response is `{url}` only (`MediaUrlProvider::getUrl()` of the stored path), no new facade method (round-5 necessity check).
- The replace panel keeps two filled primary buttons, "Choose from Media" (design decision 14) and "Apply" (user: "Nechat obě modrá", 2026-12-14).

### Storefront styling handoff

The editor shows the storefront CSS (`/tailwind-for-admin/style.css`), so whatever the frontend team adds to `project-base/storefront/styles/user-text.css` appears in the admin too after `compile-tailwind-for-admin` (the compiled file is tracked and checked in CI). Elements and classes the editor writes that have no storefront look yet:

1. `figure` and `figcaption` inside `.user-text`: spacing (the `img` inside has `my-8`), the caption's size, colour and alignment, the figure as wide as its image, and a floated figure (`style="float: left|right"` on the `figure`).
2. Image styles `img.image-border` and `img.image-shadow`.
3. A floated image (`style="float: left|right"` on the `img`): space between it and the text, and what happens on narrow screens. The markers of a list next to a floated image or figure are drawn over the image (user test 2026-12-12).
4. Gaps left as they are by decision Q1 (user decision R3-Q4): no space below a `table`; `blockquote` looks like a plain paragraph (once it is styled, the quote button can return to the toolbar).

## Phase 1: Editor core (`packages/administration/assets/src/js/wysiwyg/`)

### Overview

Schema, preservation extensions, modes and loss detector as a module without UI, with Jest tests.

Committed as `4d4f264f09` (rebased from `a3e7dd6816`). The Phase 2 user test (2026-12-11) and the round 3 test (2026-12-12) changed parts of this phase (Image without resize and margin, Link `exitable`, tight output, behaviour extensions, `@tiptap/extensions`, no `resizableImages`; round 3: `figure` node, image `srcset`/`sizes`, width and style helpers); they went in as fixup `36809b38fa` of that commit (2026-12-14): `editor.js`, `extensions.js`, `behaviour.js`, `styles.js`, `preservation.js`, `lostMarkup.js`, `registry.js` with their tests and `@tiptap/extensions`. `toolbarItems.js` (listed below) is committed with Phase 2, because it imports the toolbar icons of the project and its tests need the widget's Jest SVG stub.

### Changes Required

#### 1. Packages

- `packages/administration/assets/package.json`: `@tiptap/core`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extension-table`, `@tiptap/extension-image`, `@tiptap/extension-text-align`, `@tiptap/extension-subscript`, `@tiptap/extension-superscript`, and the StarterKit parts configured directly (`-bold`, `-italic`, `-underline`, `-strike`, `-link`, `-list`), and `@tiptap/extensions` (the `Selection` decoration of design decision 11), pinned to `3.35.2`. Phase 2 adds `prismjs` `1.30.0` (design decision 13).
- Dev: Jest set up the same way as in `packages/framework/assets` (script `tests:unit`); `build.xml` `tests-unit-jest` runs it for `packages/administration/assets` too.

#### 2. Extensions (`extensions.js`)

- StarterKit: headings 1–6 in the schema; `trailingNode: false`; Bold, Italic, Underline and Strike parse only their tags, not `font-weight`/`font-style`/`text-decoration` styles, so a styled `span` is not doubled; Link `openOnClick: false`, `exitable: false`, `HTMLAttributes {target: null, rel: null, class: null}`, `{variable}` hrefs allowed, not removed by clear formatting; a list item takes any blocks (`block+`).
- TableKit `resizable: false`; a `col` `width` attribute is kept, a `col` `style` width is reported. Image `inline: true`, no `resize` and no node view, base64 `src` allowed, with a `float` attribute (`left`, `right`, none) rendered as inline `float` only, never a margin; a stored margin is kept as it is; `width`/`height` attributes round-trip (decision Q2 sets them); `srcset` and `sizes` are image attributes the width logic rewrites (design decision 14). The `figure` node of design decision 14, sharing the image attributes and the width, `srcset` and style helpers with Image. The class toggle commands of design decision 15 (node class and `span` class). TextAlign on paragraph and heading (`defaultAlignment: null`), Subscript, Superscript.
- Behaviour extensions (design decisions 11 and 12): `clearFormatting` command; ArrowRight mark exit (priority 1001); a `mousedown` plugin that turns a click anywhere on an image into a NodeSelection; `Selection` with `className: 'wysiwyg-selection'`. Image attribute changes use `tr.setNodeAttribute` at the selected position and end with the image selected.
- Preservation:
    - every node and mark keeps the attributes it does not model itself (class, id, style without modelled properties, title, tabindex, data-*, table `border`/`cellpadding`/`cellspacing`, …); a new block made by Enter does not take them over;
    - a generic container keeps `div`, `section`, `article`, `aside`, `figure` (one the `figure` node does not parse), `address` and similar with their tag and attributes: a block variant for block content and a textblock variant for inline-only content, so no `<p>` is added; `contenteditable` is kept in the output and left out in the editing view;
    - a raw HTML atom keeps `iframe`, `object`, `embed`, `video`, `audio`, `picture`, `svg`, `math`, `canvas`, `script`, `noscript`, `style`, `template` and `form`, with an inline variant inside paragraphs; in the editor it shows a non-editable placeholder with the tag name, never the live element;
    - a generic inline mark keeps `font`, `span` and other unknown inline tags with their attributes and can nest in itself;
    - `on*` event handler attributes are never kept (they would run in the editing view) and are reported as lost.

#### 3. Toolbar items (`registry.js`, `toolbarItems.js`, `editor.js`)

- `registry.js`: the toolbar item registry of design decision 6 and the extension registry of design decision 1 (`registerWysiwygExtension`, read by `createExtensions()` when an editor is created).
- `toolbarItems.js`: the framework's toolbar items (alignment and clear formatting per design decision 12, `isEnabled` per design decision 11, the "Style" dropdown item of design decision 15). No mode definitions in JS (design decision 6).
- `editor.js`: `createEditor(element, html)` returns a Tiptap `Editor` with the core extensions (no per-item extensions, removed by the round-5 necessity check); `getOutput(editor, {inline})` serializes per design decision 10 and applies design decision 5.

#### 4. Loss detector (`lostMarkup.js`)

- `findLostMarkup(originalHtml, outputHtml)` per design decision 3, returning readable items such as `<font>`, `style "margin-left" on <p>`, `comment`.

### Success Criteria

#### Automated Verification

- [x] Jest passes: `docker compose exec php-fpm php phing tests-unit-jest`
- [x] Biome passes: `docker compose exec php-fpm php phing standards-fix`
- [x] Every package in the production dependency tree of the `@tiptap/*` packages is MIT or BSD-2 (for example `npx license-checker --production --onlyAllow "MIT;BSD-2-Clause"` limited to that tree)

#### Manual Verification

- [ ] Review the module API before the UI is built.

---

## Phase 2: `WysiwygType` and the widget

### Overview

Committed 2026-12-14 as `53dccf2b1d` (resizer sizes from env), `acf5aa0ce2` (Media upload returns the URL), `4779f2982c` (preview sanitizer keeps class and style), `8fe29c9fe0` ("/" shortcut and shadow root) and `ded3c270b9` (the form type, widget and configuration); the temporary field switch was reverted before.

The form type and the complete widget: click-to-edit, all three toolbars, the link and image popover, the Media picker, HTML source and the warning. No field uses it yet.

The first implementation was tested by the user on 2026-12-11; the uncommitted Phase 2 code is reset and regenerated from this spec. Phase 1 changes from that test are fixups (see Phase 1).

### Changes Required

#### 1. Form type (`packages/framework/src/Component/ContentEditor/Wysiwyg/WysiwygType.php`)

- Final, parent `TextareaType`:
    - option `mode` (default `default`, validated against the configured mode names, `shopsys_framework.wysiwyg.modes`), `inline` (bool, default `false`, design decision 5) and `available_variables` (help list moved from `WysiwygTypeExtension`);
    - `contains_html => true`, model transformer `WysiwygCdnDataTransformer`;
    - view vars `mode` (the definition with translated style titles), `inline`, `image_widths`, `image_default_width`, `image_allowed_sizes`, and the Media upload URL with its route CSRF token (design decisions 6 and 14).
- Configuration (design decision 6, R5-10): `Configuration::addWysiwygSection`, `ShopsysFrameworkExtension::setWysiwygConfig` sets the `$modes`, `$imageWidths` and `$imageDefaultWidth` arguments of `WysiwygType` (only `$imageAllowedSizes` stays in `services/forms.yaml`); the `default` and `simple` modes in `project-base/app/config/packages/shopsys_framework.yaml`; no `shopsys.wysiwyg.*` parameters in `parameters_common.yaml`.
- `MediaController::uploadAction` returns `{url}` of the stored file as JSON (design decision 14); the Media page ignores the body.
- The preview sanitizer `shopsys.ckeditor_preview` (`ShopsysAdministrationExtension::prepend`) also allows the `class` and `style` attributes (user decision R3-Q3). The name stays; the notification bar grid, which shares it, then shows them too; `project-base/app/tests/App/Functional/Twig/CkeditorPreviewHtmlSanitizerTest.php` gets a case for kept `class` and `style`.

#### 2. Widget theme (`packages/administration/templates/form/type/WysiwygType.html.twig`)

- `data-controller="wysiwyg"` with the mode definition, the single-paragraph flag, the image width settings, the allowed sizes and the upload settings.
- Today's preview card: the sanitized stored value (`sanitize_html('shopsys.ckeditor_preview')`) in the shadow root of design decision 8, and the "Edit" button.
- A disabled field renders the card without the "Edit" button and without the controller's click action.
- The hidden real textarea, the source textarea, and an empty warning container.

#### 3. Controller (`packages/administration/assets/src/controllers/wysiwyg_controller.js`)

- Split into modules next to the editor core: `textareaSync.js` (design decision 2), `caret.js` (click position), `toolbar.js`, `popover.js` (link bubble and form), `imageToolbar.js` (the image toolbar and its panels, design decision 14), `mediaPicker.js`, `sourceFormat.js` and `sourceHighlight.js` (design decision 13), `warning.js`, `surface.js` (shadow root styles).
- Click on the card: `import()` the editor core, create the editor in place of the card, place the caret at the clicked text position (mapped from `caretPositionFromPoint` through the text offset; end of the document when not resolvable), render the mode's toolbar from its item names and the item registry: icon buttons with Tabler tooltips and a heading select.
- Links in the preview do not navigate.
- Admin keyboard shortcuts that skip editable elements (the `/` search shortcut in `packages/framework/assets/js/admin/search/search.js` checks `document.activeElement.isContentEditable`) must see the editor inside the shadow root (`event.composedPath()[0]`), otherwise typing `/` jumps to the search box (found in verification).
- Toolbar buttons and the heading select follow the state at the caret, including stored marks. The toolbar is sticky (design decision 11).
- Textarea sync per design decision 2; after a write it dispatches a bubbling `change`, so `FormChangeInfo` sees it. An empty editor writes `''`.
- HTML source toggle: shows the textarea value formatted per design decision 13; edits there go into the textarea; returning re-loads the editor and runs the loss detector again.
- Warning: `alert alert-warning` above the editor listing the lost items, shown right after load.
- Shadow-root styles: in a paragraph that holds an image, ProseMirror's helper nodes (`img.ProseMirror-separator`, `br.ProseMirror-trailingBreak`) are hidden, otherwise they add an empty line above and below the block image that the storefront does not have and the image jumps when it gets a caption (user decision R5-5); `.wysiwyg-selection` highlight, the tight `li > p` / `td > p` rule of design decision 10, the selected image outline; nothing that makes the editor differ from the storefront.
- Link settings in the popover and image settings in the image toolbar of design decisions 11 and 14 (no panel between toolbar and content, no stacked Bootstrap modals).
- Link form: the URL label row with the link-style "Choose from Media" on the right and the URL input below it (design decision 11), and "Open in new window" (`target="_blank"`; noopener is added on save); an empty URL removes the link; a URL Tiptap refuses (for example `javascript:`) is marked invalid and the form stays open. "Remove link" (`extendMarkRange('link').unsetLink()`, enabled when `isActive('link')`) in the link bubble.
- Image and table items:
    - Image: the toolbar Image button (disabled with an image selected) opens the replace panel that inserts a new image; quick upload and default width per design decision 14. The image toolbar, its panels, caption, width presets, `srcset` and styles per design decision 14; the replace preview (`max-height: 10rem`) is updated after a Media pick and on `change` of the URL and hidden when the image fails to load; alignment writes or removes only `float`.
    - Table (insert 3×3 with a header row, add and delete row and column, delete table), alignment left, centre, right, justify (design decision 12), subscript, superscript.
- Media picker per design decision 7; the popover stays open while the picker modal is open.
- `destroy()` on disconnect.

#### 4. Strings and icons

- Translations for the toolbar (`Translator.trans` in the item definitions), the link popover ("Remove link"; reuse the existing "Edit"), the image toolbar and panels (icon tooltips, "Original", "or enter a URL", "Caption", the style titles "Border" and "Shadow"; the quick upload reuses "Drop files here or upload them." and "Upload" if it exists, and adds "The image was uploaded to Media but could not be loaded. Choose it from Media in a moment."), the "Style" dropdown, the raw HTML placeholder and the warning in `messages.{cs,en,sk}.po`; reuse existing msgids where they exist ("Open in new window", "Choose from Media", "Alternative text", "Delete").
- Tabler SVGs for the toolbar and image toolbar buttons (incl. `link-off`) in `project-base/app/assets/icons/tabler/`, imported as `?raw` by the item definitions; Jest maps `icons/*.svg?raw` to a stub (`moduleNameMapper` in `package.json`).

### Success Criteria

#### Automated Verification

- [ ] Unit and Jest tests pass: `docker compose exec php-fpm php phing tests-unit tests-unit-jest`
- [ ] Coding standards pass: `docker compose exec php-fpm php phing standards-fix`
- [ ] PHPStan passes: `docker compose exec php-fpm vendor/bin/phpstan analyse -c phpstan.neon --memory-limit=2G <changed files>`
- [ ] Admin assets build: `docker compose exec php-fpm php phing npm`

#### Manual Verification

- [x] Before the rest of the widget: typing, selection and undo inside the shadow root in Chromium and WebKit (design decision 8); Firefox and IME not verified (first implementation).
- [ ] The user's test scenarios with a temporary field switch (not committed), in a headed Chromium and WebKit (headless screenshots do not paint the caret):
    - a centred paragraph in a stored blockquote (entered through the HTML source), Enter, clear formatting → a plain left paragraph outside the quote, the next typed text plain; a lit alignment button switches off; an unaligned and an explicit-left block light the same button;
    - `textTM`, TM superscript, ArrowRight, type → plain text after `<sup>TM</sup>`; the same in the middle of text and for bold and a link;
    - lists and a table cell are tight in the editor and after save on the storefront; no blockquote button; a stored quote survives an edit;
    - select text, Link → the text stays highlighted, the popover opens next to it without moving the content, has a visible shadow, survives clicks into its inputs, and "Choose from Media" reads as a separate action; caret in a link → the bubble's Remove link removes the whole link;
    - the "Edit" button starts the editor with the caret at the start; the source view opens with the caret at the start;
    - an image with alt text, a float, a width, a link and a caption shows those five icons active; the icon of the open panel is primary; an image without them shows none active;
    - picking a file from Media (double click and "Choose") closes the picker and fills the URL in the link popover, the replace panel and the image link panel;
    - the caption turned on for an image that is the only content keeps the image;
    - turning the caption on and off does not move the image, the image toolbar stays visible while typing the caption, and a panel opened from there (alt text) changes the figure's image;
    - a click anywhere on an image selects it (no tall caret) and shows the icon row over its top; scrolling the image up and down moves the row with the image and it never jumps above or below; a small floated image (128 px) gets the row centred over it; with the image selected every main toolbar item except the source is disabled;
    - image width: a preset writes `width`, `?width=` and a `srcset` capped at the natural width; "Original" writes the natural width, a 2192 px image gets 1920; a custom 300 px works the same and 2500 is refused; a new image from Media gets 768 (a 300 px one gets 300) with `srcset`, a URL from another site gets no width;
    - in the payment instructions (an e-mail fragment field), Enter inserts a line break and the saved value is `a<br>b` without `<p>` (R5-Q1);
    - a table in the open editor shows dashed cell guides, the preview before the click does not; a table with the `secondary` class shows its borders without a double line (R5-9);
    - the toolbar Image button with the caret in text opens only the replace panel at the caret, no icon row above it (R5-8);
    - quick upload: dropping a JPG on the replace panel and choosing one with "Upload" both put it into the Media root (a second file with the same name asks overwrite or the suggested new name), fill the URL and show the preview only after the image loads (an image that is not served yet is tried 3 times 1 s apart and shows as soon as it loads, then the box shows the error and the URL is not filled); a PDF or a too big file shows the server's message;
    - a temporary project mode `perex: {toolbar: [image, link, superscript]}` on one field shows exactly those three buttons and still keeps a stored table and bold text; float applies on the first Apply and writes only `float`;
    - replace: Media first, a URL typed by hand shows a preview before Apply; the toolbar Image button with nothing selected inserts a new image only on Apply;
    - the preview before the click shows a floated or classed image the same as the editor;
    - a linked image: the link is edited and removed from the image toolbar, no link bubble appears around it; caption on and off keeps the image's link, width and float; "Border" and "Shadow" add and remove their classes, also both at once; with a temporary project mode that defines a paragraph, a list, a table and a text style, the "Style" dropdown lists only the styles for the caret position, marks the active ones, and toggles each class; a stored `<figure><img><figcaption>` round-trips unchanged;
    - screenshots of the link popover, the image toolbar and each of its panels at 1440 and 900 px wide, reviewed for spacing, alignment, elevation and overlap with the toolbar before handing over;
    - in a long description, after scrolling, the toolbar is visible under the admin header and the popover or image toolbar opens at the link or image far below the top; with an image taller than the window scrolled past its top, opening any image panel keeps the scroll position when the panel fits;
    - source view after an edit shows one block per line with highlighted tags, attributes and comments; the highlight stays aligned with the text while typing, wrapping long lines and scrolling (Chromium and WebKit); opening and closing it without typing leaves the textarea unchanged; Prism is downloaded only when the source view opens.
- [ ] The rest together with phase 3, when fields use the widget.

---

## Phase 3: Field switch and removal of the CKEditor form wiring

### Overview

All 21 fields use `WysiwygType`; the CKEditor form wiring and the `CKEditorFuncNum` bridge go away.

Committed 2026-12-15 as `743d08641f`, with the link tabindex (R5-11); the key order of the `wysiwyg` block in `shopsys_framework.yaml` went in as fixup `cdc07590f2` of `ded3c270b9`.

### Changes Required

#### 1. Field switch

- The 21 call sites use `WysiwygType::class` with the mode from _Desired End State_ (`default` is the option's default, so those 5 fields pass no mode) and `inline` on the 4 e-mail fragment fields. Field names stay, so submitted data does not change.

#### 2. Removal

- `WysiwygTypeExtension` and its service tag, `CKEditorRendererDecorator` and its decoration, `CKEditorType.html.twig`, `CKEditorPreview.js` and its import.
- In `ckeditor.scss` only `.in-ckeditor`, `.cke-textarea` and `.cke_contents`; `.cke_combo_text` stays for GrapesJS.
- Project-base: `CKEditorTypeExtension` with its registration and alias; the `configs`, `default_config` and `plugins` keys in `fos_ck_editor.yaml`; the plugin folders `layoutmanager` and `defaultlinkvalues` (`sharedspace` and `strinsert` stay for GrapesJS).
- The `CKEditorFuncNum` branch in `media_manager_controller.js`.

#### 3. Link tabindex

- `defaultlinkvalues` set `tabindex="0"` on every link confirmed in the CKEditor link dialog; links confirmed in the WYSIWYG link form (text and image) get it instead (R5-11).

### Success Criteria

#### Automated Verification

- [ ] Unit, functional and Jest tests pass: `docker compose exec php-fpm php phing tests-unit tests-functional tests-unit-jest`
- [ ] Coding standards pass, PHPStan passes, admin assets build (commands as in phase 2)
- [ ] `git grep -n "CKEditorType\|WysiwygTypeExtension\|CKEditorRendererDecorator\|CKEditorPreview\|CKEditorFuncNum" packages project-base` finds nothing

#### Manual Verification

- [ ] A product with 10+ domains opens without delay and without loading the editor bundle; a click starts one editor with the caret at the clicked word.
- [ ] Preview and editor show headings, lists and the layout grid with the storefront look; the admin page around them is unchanged.
- [ ] Demo product 2 (h1, coloured span) and product 126 (nested `font`) show no warning; a click and save without typing keeps the HTML unchanged in the DB, also for a description with a ragged table.
- [ ] A product description with an inline `<iframe>`, a comment and a layout grid: the iframe placeholder and the grid survive an edit elsewhere; the comment is listed in the warning.
- [ ] A new link and an edited existing link, on text and on an image, are saved with `tabindex="0"` and keep their other attributes (R5-11).
- [ ] Tracking instructions keep `<a href="{tracking_url}" tabindex="0">` without `<p>` after an edit; in payment instructions Enter and Shift+Enter both insert a `<br>` and the saved value has no `<p>` (R5-Q1).
- [ ] An image and a PDF link picked from Media are stored with absolute URLs, CDN-rewritten when a CDN is configured; a table, alignment, subscript, a sized image (Q2) and an image floated right survive save and reload and look the same on the storefront.
- [ ] Emptying a notification bar text fails `NotBlank`.
- [ ] A product description disabled through `ProductFormTypeExtension::DISABLED_FIELDS` shows its content, a click does not start the editor, and saving the form keeps the value.
- [ ] GrapesJS article and mail editing still work with CKEditor, including the Format combo, `strinsert` and the Media picker.

---

## Phase 4: Docs and upgrade notes

### Changes Required

- `docs/administration/disabling-form-fields.md:37`: remove `CKEditorType` from the list of types that do not support disabling; `WysiwygType` supports it (the content stays visible).
- A docs section on the WYSIWYG editor: the two built-in modes, how a project changes them or adds its own in `shopsys_framework.wysiwyg.modes` (toolbar item names, `styles` with their `element`), how it adds an own toolbar item and an own Tiptap extension in JS (`registerWysiwygToolbarItem`, `registerWysiwygExtension`), the `inline` option, the `image_widths` and `image_default_width` settings and `IMAGE_RESIZER_ALLOWED_SIZES`, the quick upload into the Media root; a style's class needs a rule in the storefront `user-text.css` (see _Storefront styling handoff_).
- `docs/security/output-escaping.md:104-105` and `project-base/.agents/skills/security-audit/SKILL.md:111`: the WYSIWYG editor instead of CKEditor; the sanitizer name stays.
- Upgrade note (backend):
    - framework admin fields use `WysiwygType` instead of `CKEditorType`; projects that pass CKEditor options (`config`, `config_name`) to these fields or extend `WysiwygTypeExtension`, `CKEditorRendererDecorator` or the `CKEditorType.html.twig` theme move to the `mode` option;
    - a project's own `CKEditorType` fields switch to `WysiwygType` with a mode; CKEditor stays only for GrapesJS;
    - `upgrade-notes/backend_20261208_164344.md` line 7 (own editor configurations use `admin_media_picker`) is corrected: the picker works only in an iframe that defines `document.fileManagerInsertImageCallback(selector, url)` (as GrapesJS and `WysiwygType` do); the CKEditor filebrowser bridge (`CKEditorFuncNum`) was removed in Phase 3;
    - the editor modes are required bundle configuration: add `shopsys_framework.wysiwyg` (`modes` with `default` and `simple`, `image_widths`, `image_default_width`) to `config/packages/shopsys_framework.yaml` (copy from project-base), otherwise the container does not build; new modes go there too; own toolbar items and Tiptap extensions: register them in the admin JS (see the docs);

### Success Criteria

#### Automated Verification

- [ ] Markdown standards pass: `docker compose exec php-fpm php phing standards-fix`

---

## Testing Strategy

### Jest (`packages/administration/assets/src/js/wysiwyg/*.test.js`)

- Identical output for: plain text, demo product 2 and 126 markup, nested `span[style]`, `div[data-act][contenteditable][style]`, `strong[style]`, a `div` with inline text, layout grid, block and inline `iframe`, inline `video`, table with `border`/`cellpadding`, `col` `width` attribute, `td` `align`, a list item starting with a heading or an `iframe`, base64 `img`, `span[style=font-weight]`, `img` with `width`/`style`, `p[style=margin-left]`, aligned paragraph, `{variable}` hrefs with `tabindex`.
- The accepted normalisation of design decision 4 and nothing else.
- Tight output (design decision 10): `<ul><li>a</li></ul>` and `<td>c</td>` round-trip without `<p>`; an item with two paragraphs, an aligned paragraph in an item and a nested list keep their structure; a CKEditor list loads without a textarea write.
- Formatting commands (design decision 12): alignment state and toggle (unaligned vs explicit left, mixed selection, Left removes); clear formatting with a caret after centre + quote + Enter, with Select all over heading, nested quotes, table, link and span (table and link kept, heading becomes a paragraph); ArrowRight mark exit at a block end and in the middle of text, for sup, nested marks, link and a preserved span, nothing inserted.
- Image: changing alt, float or width keeps the NodeSelection and other style declarations; float writes no margin; width on a storage URL sets and clears `?width=`, other URLs untouched; `srcset`/`sizes` for a storage URL (configured widths below N, N, 2N, capped at the natural width and 1920), removed for other URLs, without a width or with an unknown natural width.
- Figure: `<figure><img><figcaption>`, with a link, with `float`, without a caption, and with a class on the `img` round-trip unchanged; a `figure` with two images or other content stays a generic container; caption on and off keep `src`, `alt`, `width`, `float` and the link, and float moves between `img` and `figure`.
- Styles (design decision 15): a block, list, table and image style toggles only its class, also two at once; a `text` style sets and removes `<span class="lead">` over a selection, keeps another span's attributes, and removing the last class removes the span; the dropdown lists only the styles for the caret position.
- Toolbar state: with an image or a figure selected every item except the source reports `isEnabled` false.
- `sourceFormat.js`: block boundaries broken and indented, inline boundaries, `pre`/`script`/`style`/comments and attribute values untouched, idempotent, removing the inserted whitespace gives the input back. `sourceHighlight.js`: the overlay shows the textarea text and never changes the textarea value.
- A changed alignment does not keep the old `text-align`.
- `inline`: text with `<br>` and links round-trips without `<p>`; `<p>a</p>` becomes `a` without a warning; `<p>a</p><p>b</p>` stays as it is; Enter gives `<br>` with the option and a new paragraph without it.
- Registry: a toolbar item registered by a test is rendered when a mode lists it; an extension registered with `registerWysiwygExtension` (a `<mark>` mark with a toggle command) is in the schema of an editor created afterwards, its command works and the output keeps `<mark>`.
- Link tabindex (R5-11): a new link from the popover on selected text or on an empty selection and a new link on an image or a figure get `tabindex="0"`; an edited link on text, an image or a figure keeps its `title` and gets `tabindex="0"`.
- Default width: a new storage image gets `min(768, natural)`, "Original" and a custom width are capped at the largest allowed size, other URLs get no width.
- Uploaded image (R5-6): an image that loads on the second try gives its natural width after 2 loads 1 s apart and stops; one that never loads gives none after 3 loads.
- Detector: `b`/`strong` and bare `tbody`/`colgroup` differences are not reported; a dropped attribute, a lost `col` style width, a moved element (link around a block, `p` inside a `span`), `tfoot`, a comment and a conditional comment are; merged adjacent spans are not.
- Sync: no textarea write after load or table fixing; undo back to the original restores the original value.
- Empty editor serialises to `''`.

### PHP (`packages/framework/tests/Unit/Component/ContentEditor/Wysiwyg/WysiwygTypeTest.php`, replaces `CKEditorTypeTest.php`)

- `ConfigurationTest`: a mode defined again replaces the whole mode and keeps the others; config without `simple` is refused; a style without `title` or with an unknown `element` is refused.
- Noopener on submit, CDN rewrite on submit, the default and a project mode's definition with translated style titles, an unknown mode refused, `inline`, the image settings, the upload URL and variables help in the view, a disabled field keeps its value on submit. `MediaController` upload returns the item's URL.

### Manual Testing Steps

1. Edit a product with several domains: click into the middle of a description, type, save, reload.
2. Open a field with unsupported markup (via source view): check the warning text, save without editing, and compare the DB value.
3. Payment instructions: insert `{qr_code}` and bold text; place an order and check the e-mail.
4. Insert an image and a PDF link from Media; check the stored URLs.
5. Edit an article in GrapesJS and check the CKEditor toolbar still works.

## Performance Considerations

- Click-to-edit: no editor runs on page load regardless of the number of domains. One editor starts in 4–20 ms.
- The editor bundle loads on the first click and is cached afterwards. `/tailwind-for-admin/style.css` is cached after the first preview, as with CKEditor today.

## Migration Notes

- No data migration. Stored HTML is unchanged until an admin changes a field.

## References

- Jira: SSP-4646 (AC1), task brief `~/.claude/briefs/SSP-4646.md`
- Prototype: `origin/pk/content-editor-impl` (`wysiwyg_controller.js`, `extensions.js`, `toolbarCommands.js`, `linkAttributes.js`, `wysiwyg.scss`, Jest setup)
- Modal iframe pattern: `project-base/app/assets/js/admin/grapesjs/GrapesWebEditor.js:132-170`
- Dynamic import precedent: `packages/framework/assets/js/common/components/datePicker.js:35`
- Enum pattern: `packages/framework/src/Model/Transport/TransportTypeEnum.php`
