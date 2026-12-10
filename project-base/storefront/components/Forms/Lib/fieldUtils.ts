import { twMergeCustom } from 'utils/twMerge';

/**
 * A field is 56px high on every width, so the floating label and the value have room (8px above and below).
 */
export const FIELD_HEIGHT_CLASS_NAME = 'h-14';

/**
 * A small field is 48px high and shows its label as the placeholder, for a form of a single field beside its button,
 * such as the newsletter or a discount code. The button beside it takes the height of the field.
 */
export type FieldSize = 'default' | 'small';

export const FIELD_SMALL_HEIGHT_CLASS_NAME = 'h-12';

export const FIELD_SMALL_BUTTON_HEIGHT_CLASS_NAME = 'min-h-12';

/**
 * The floating label of a field is 16px text on a 20px line, and only its transform changes between the states, so
 * the animation never lays out the page. Raised, it stays 8px below the top edge and shrinks to 12px towards its left
 * edge; resting, it moves down to the middle of the field at full size.
 * The raised label may be a third wider before it truncates, so after shrinking it is as wide as the resting one.
 */
export const FIELD_LABEL_CLASS_NAME =
    'pointer-events-none absolute top-2 left-3 w-max origin-top-left truncate text-input-placeholder-default text-md leading-5 motion-safe:transition-[color,translate,scale]';
export const FIELD_LABEL_RAISED_CLASS_NAME = 'max-w-[calc((100%-1.5rem)*4/3)] scale-75';
export const FIELD_LABEL_RESTING_CLASS_NAME = 'max-w-[calc(100%-1.5rem)] translate-y-2.5';

/**
 * The top padding that keeps the value under the raised label.
 */
export const FIELD_VALUE_PADDING_CLASS_NAME = 'pt-4';

/**
 * The 1px border, background and text of every field; hover darkens the border.
 */
const FIELD_BASE_CLASS_NAME =
    'border border-input-border-default bg-input-bg-default text-input-text-default transition hover:border-input-border-hovered';

/**
 * A block of several lines in a form, such as the saved delivery addresses, is bordered like a field,
 * so it reads as a part of the form; it has more padding than a field, as it holds whole paragraphs.
 * Its rows keep the side padding themselves (FIELD_BOX_ROW_CLASS_NAME), so a line between them runs across the box.
 */
export const FIELD_BOX_CLASS_NAME = 'rounded-input border border-input-border-default bg-input-bg-default py-4';
export const FIELD_BOX_ROW_CLASS_NAME = 'px-4';

type FieldStateOptions = {
    hasError?: boolean;
    hasWarning?: boolean;
};

/**
 * Border and focus of a field. Select and multiselect use only the border part, their focus is handled by
 * FIELD_KEYBOARD_FOCUS_WITHIN_CLASS_NAME and FIELD_OPEN_CLASS_NAME.
 * A click, an error and a warning thicken the border to 2px with an inset ring, so the content does not move.
 * Keyboard focus fills the whole field like buttons and links do.
 */
export const getFieldStateClassName = ({ hasError, hasWarning }: FieldStateOptions = {}) => {
    const hasValidationState = hasError || hasWarning;
    const hasOnlyWarning = hasWarning && !hasError;

    // Merged, so the hover and border colours of an error or a warning replace the default ones.
    return twMergeCustom(
        FIELD_BASE_CLASS_NAME,
        !hasValidationState &&
            'focus:inset-ring-1 focus:inset-ring-input-border-hovered focus:border-input-border-hovered',
        hasError &&
            'inset-ring-1 inset-ring-input-border-error border-input-border-error hover:border-input-border-error',
        hasOnlyWarning &&
            'inset-ring-1 inset-ring-input-border-warning border-input-border-warning hover:border-input-border-warning',
        'focus-keyboard:inset-ring-1 focus-keyboard:inset-ring-focus-inner-ring focus-keyboard:border-focus-inner-ring focus-keyboard:bg-focus-background',
        'disabled:inset-ring-0 disabled:border-input-border-disabled disabled:bg-input-bg-disabled disabled:text-input-text-disabled',
    );
};

/**
 * Open select or multiselect: the same 2px border as a text field focused by a click.
 */
export const FIELD_OPEN_CLASS_NAME = 'border-input-border-hovered inset-ring-1 inset-ring-input-border-hovered';

/**
 * Select and multiselect are focused through a button or, with a combobox, a search input inside them,
 * so keyboard focus on either fills the whole field like a text field.
 */
export const FIELD_KEYBOARD_FOCUS_WITHIN_CLASS_NAME =
    'focus-within-keyboard:border-focus-inner-ring focus-within-keyboard:bg-focus-background focus-within-keyboard:inset-ring-1 focus-within-keyboard:inset-ring-focus-inner-ring';
