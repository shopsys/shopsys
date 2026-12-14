import { Dropdown, Tooltip } from '@tabler/core';
import IconCheck from 'icons/tabler/check.svg?raw';
import { getWysiwygToolbarItem } from './registry';

const createTooltipWrapper = title => {
    const wrapper = document.createElement('span');
    wrapper.className = 'd-inline-flex';
    wrapper.dataset.bsToggle = 'tooltip';
    wrapper.title = title;

    return wrapper;
};

const createIconButton = (icon, title) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-icon btn-sm btn-ghost-secondary';
    button.setAttribute('aria-label', title);
    button.innerHTML = icon;
    button.querySelector('svg')?.classList.add('icon');
    button.addEventListener('mousedown', event => event.preventDefault());

    return button;
};

const TOOLBAR_SEPARATOR = '|';

const SELECT_MIXED_LABEL = '—';

const splitIntoGroups = names =>
    names.reduce(
        (groups, name) => {
            if (name === TOOLBAR_SEPARATOR) {
                groups.push([]);
            } else {
                groups.at(-1).push(name);
            }

            return groups;
        },
        [[]],
    );

const createGroup = wrappers => {
    const group = document.createElement('div');
    group.className = 'd-inline-flex flex-nowrap gap-1';
    group.append(...wrappers);

    return group;
};

const createSeparator = () => {
    const separator = document.createElement('div');
    separator.className = 'vr mx-1 my-1';

    return separator;
};

export default class Toolbar {
    constructor(element, mode, editor, widget) {
        this.element = element;
        this.mode = mode;
        this.editor = editor;
        this.widget = widget;
        const groups = splitIntoGroups(mode.toolbar)
            .map(names =>
                names
                    .map(name => getWysiwygToolbarItem(name))
                    .filter(item => item.isAvailable?.(mode) !== false)
                    .map(item => this.createControl(item)),
            )
            .filter(controls => controls.length > 0);
        this.controls = groups.flat();

        element.replaceChildren(
            ...groups.flatMap((controls, index) => [
                ...(index === 0 ? [] : [createSeparator()]),
                createGroup(controls.map(({ wrapper }) => wrapper)),
            ]),
        );
        element.hidden = false;
        this.update();
    }

    createControl(item) {
        const title = item.title();
        const wrapper = createTooltipWrapper(title);
        const tooltip = new Tooltip(wrapper, { trigger: 'hover' });
        wrapper.addEventListener('click', () => tooltip.hide());

        if (item.type === 'select') {
            return { item, wrapper, tooltip, control: this.createSelect(item, wrapper, title) };
        }

        if (item.type === 'dropdown') {
            return { item, wrapper, tooltip, ...this.createDropdown(item, wrapper, title, tooltip) };
        }

        const button = createIconButton(item.icon, title);
        button.addEventListener('click', () => {
            item.run(this.editor, this.widget);
            this.update();
        });
        wrapper.append(button);

        return { item, wrapper, tooltip, control: button };
    }

    createSelect(item, wrapper, title) {
        const select = document.createElement('select');
        select.className = 'form-select form-select-sm';
        select.setAttribute('aria-label', title);

        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = SELECT_MIXED_LABEL;
        placeholder.hidden = true;
        select.append(placeholder);

        item.options.forEach((option, index) => {
            const element = document.createElement('option');
            element.value = String(index);
            element.textContent = option.label();
            select.append(element);
        });

        select.addEventListener('change', () => {
            item.options[Number(select.value)]?.run(this.editor, this.widget);
            this.update();
        });
        wrapper.append(select);

        return select;
    }

    createDropdown(item, wrapper, title, tooltip) {
        const container = document.createElement('div');
        container.className = 'dropdown';

        const button = createIconButton(item.icon, title);
        button.classList.add('dropdown-toggle');
        button.setAttribute('aria-expanded', 'false');
        button.dataset.bsToggle = 'dropdown';

        const menu = document.createElement('div');
        menu.className = 'dropdown-menu';
        menu.addEventListener('mousedown', event => event.preventDefault());

        container.append(button, menu);
        wrapper.append(container);

        const dropdown = new Dropdown(button);
        button.addEventListener('show.bs.dropdown', () => {
            tooltip.hide();
            tooltip.disable();
            this.renderDropdownMenu(item, menu);
        });
        button.addEventListener('hidden.bs.dropdown', () => tooltip.enable());

        return { control: button, dropdown, menu };
    }

    renderDropdownMenu(item, menu) {
        menu.replaceChildren(
            ...item.getGroups(this.editor, this.mode).flatMap(group => {
                const header = document.createElement('h6');
                header.className = 'dropdown-header';
                header.textContent = group.label;

                return [
                    header,
                    ...group.options.map(option => {
                        const optionButton = document.createElement('button');
                        optionButton.type = 'button';
                        optionButton.className = 'dropdown-item';
                        optionButton.setAttribute('aria-pressed', String(option.isActive));
                        optionButton.innerHTML = IconCheck;

                        const icon = optionButton.querySelector('svg');
                        icon?.classList.add('icon', 'dropdown-item-icon');
                        icon?.classList.toggle('invisible', !option.isActive);
                        optionButton.append(option.label);
                        optionButton.addEventListener('click', () => {
                            option.run();
                            this.update();
                        });

                        return optionButton;
                    }),
                ];
            }),
        );
    }

    isEnabled({ item }) {
        if (this.widget.isSourceMode()) {
            return item.keepsEnabledInSource === true;
        }

        if (item.isEnabled?.(this.editor, this.widget) === false) {
            return false;
        }

        return item.type !== 'dropdown' || item.getGroups(this.editor, this.mode).length > 0;
    }

    update() {
        for (const control of this.controls) {
            const { item } = control;
            const isEnabled = this.isEnabled(control);

            if (item.type === 'dropdown') {
                if (!isEnabled) {
                    control.dropdown.hide();
                } else if (control.menu.classList.contains('show')) {
                    this.renderDropdownMenu(item, control.menu);
                }
            }

            control.control.disabled = !isEnabled;

            if (item.type === 'select') {
                const activeIndex = isEnabled
                    ? item.options.findIndex(option => option.isActive(this.editor, this.widget))
                    : -1;
                control.control.value = activeIndex === -1 ? '' : String(activeIndex);
                control.control.options[0].textContent = isEnabled ? SELECT_MIXED_LABEL : '';
            } else if (item.type !== 'dropdown') {
                const isActive = item.isActive?.(this.editor, this.widget) === true;
                control.control.classList.toggle('active', isActive);
                control.control.setAttribute('aria-pressed', String(isActive));
            }
        }
    }

    destroy() {
        for (const { tooltip } of this.controls) {
            tooltip.dispose();
        }

        for (const { dropdown } of this.controls) {
            dropdown?.dispose();
        }

        this.element.replaceChildren();
        this.element.hidden = true;
    }
}
