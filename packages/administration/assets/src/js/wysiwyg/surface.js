const SURFACE_CSS = `
.ProseMirror {
    position: relative;
    outline: none;
    word-wrap: break-word;
    white-space: pre-wrap;
    white-space: break-spaces;
    font-variant-ligatures: none;
    font-feature-settings: "liga" 0;
}

.ProseMirror [contenteditable="false"] {
    white-space: normal;
}

.ProseMirror [contenteditable="false"] [contenteditable="true"],
.ProseMirror pre {
    white-space: pre-wrap;
}

img.ProseMirror-separator {
    display: inline !important;
    border: none !important;
    margin: 0 !important;
    width: 0 !important;
    height: 0 !important;
}

p:has(> img:not(.ProseMirror-separator)) > :is(img.ProseMirror-separator, br.ProseMirror-trailingBreak) {
    display: none !important;
}

.ProseMirror-gapcursor {
    display: none;
    pointer-events: none;
    position: absolute;
}

.ProseMirror-gapcursor:after {
    content: "";
    display: block;
    position: absolute;
    top: -2px;
    width: 20px;
    border-top: 1px solid black;
    animation: ProseMirror-cursor-blink 1.1s steps(2, start) infinite;
}

@keyframes ProseMirror-cursor-blink {
    to {
        visibility: hidden;
    }
}

.ProseMirror-focused .ProseMirror-gapcursor {
    display: block;
}

.ProseMirror-hideselection *::selection {
    background: transparent;
}

.ProseMirror-hideselection * {
    caret-color: transparent;
}

.ProseMirror li > p:first-child:not([style]):not([class]):not(:has(~ :not(ul, ol))),
.ProseMirror :is(td, th) > p:only-child:not([style]):not([class]) {
    margin-bottom: 0;
    font-size: inherit;
}

.ProseMirror .wysiwyg-selection,
.ProseMirror .selectedCell {
    background-color: rgb(32 107 196 / 20%);
}

.ProseMirror :is(td, th) {
    outline: 1px dashed #b6c2d2;
    outline-offset: -1px;
}

.ProseMirror img.ProseMirror-selectednode,
.ProseMirror figure.ProseMirror-selectednode img {
    outline: 2px solid #206bc4;
}

.ProseMirror .wysiwyg-raw-html {
    display: inline-block;
    padding: 0 0.25em;
    border: 1px dashed #9ba9be;
    font-family: monospace;
    font-size: 0.875em;
    color: #6c7a91;
}

.ProseMirror div.wysiwyg-raw-html {
    display: block;
}
`;

let surfaceStyleSheet = null;
let arePropertyRulesCopied = false;

const getSurfaceStyleSheet = () => {
    if (surfaceStyleSheet === null) {
        surfaceStyleSheet = new CSSStyleSheet();
        surfaceStyleSheet.replaceSync(SURFACE_CSS);
    }

    return surfaceStyleSheet;
};

const collectPropertyRules = rules =>
    [...rules].flatMap(rule => {
        if (rule instanceof CSSPropertyRule) {
            return [rule.cssText];
        }

        return rule.cssRules ? collectPropertyRules(rule.cssRules) : [];
    });

const copyPropertyRulesToDocument = styleSheet => {
    if (arePropertyRulesCopied || styleSheet === null) {
        return;
    }

    arePropertyRulesCopied = true;
    const style = document.createElement('style');
    style.textContent = collectPropertyRules(styleSheet.cssRules).join('\n');
    document.head.append(style);
};

export const prepareSurface = shadowRoot => {
    shadowRoot.adoptedStyleSheets = [...shadowRoot.adoptedStyleSheets, getSurfaceStyleSheet()];

    const link = shadowRoot.querySelector('link[rel="stylesheet"]');

    if (link.sheet !== null) {
        copyPropertyRulesToDocument(link.sheet);
    } else {
        link.addEventListener('load', () => copyPropertyRulesToDocument(link.sheet), { once: true });
    }
};
