import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { CloseIcon } from 'components/Basic/Icon/CloseIcon';
import { SpinnerIcon } from 'components/Basic/Icon/SpinnerIcon';
import { IconButton } from 'components/Forms/Button/IconButton';
import {
    FIELD_HEIGHT_CLASS_NAME,
    FIELD_KEYBOARD_FOCUS_WITHIN_CLASS_NAME,
    FIELD_LABEL_CLASS_NAME,
    FIELD_LABEL_RAISED_CLASS_NAME,
    FIELD_LABEL_RESTING_CLASS_NAME,
    FIELD_OPEN_CLASS_NAME,
    FIELD_VALUE_PADDING_CLASS_NAME,
    getFieldStateClassName,
} from 'components/Forms/Lib/fieldUtils';
import { AnimatePresence } from 'framer-motion';
import { KeyboardEvent, ReactElement, ReactNode, useLayoutEffect, useRef, useState } from 'react';
import { twJoin } from 'tailwind-merge';
import { FunctionComponentProps } from 'types/globals';
import { SelectOptionType } from 'types/selectOptions';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';
import useClickClosePopup from 'utils/ui/useClickClosePopup';
import { SelectList, SelectListProps } from './SelectList';

type SelectProps<T = string> = {
    ariaLabel: string;
    ariaDescribedBy?: string;
    ariaInvalid?: boolean;
    label?: string | ReactNode;
    placeholder?: string;
    selectClassName?: string;
    isDisabled?: boolean;
    isLoading?: boolean;
    onSelectOption: (data: SelectOptionType<T>) => void;
    renderValue?: (option: SelectOptionType<T>) => ReactNode;
    renderAdditionalItem?: (
        isOpen: boolean,
        setIsOpen: (isOpen: boolean) => void,
        isDisabled?: boolean,
        activeOption?: SelectOptionType<T> | null,
    ) => ReactElement<any, any> | null;
    isRequired?: boolean;
    comboBoxConfig?: {
        searchValue: string;
        setSearchValue: (searchValue: string) => void;
        inputAriaDescribedBy?: string;
        inputAriaInvalid?: boolean;
        inputAriaLabel?: string;
        searchInputClassName?: string;
        filterOptions?: boolean;
    };
    onResetSelect?: () => void;
    externalSetIsSelectOpen?: (isOpen: boolean) => void;
    listClassName?: string;
} & SelectListProps<T>;

export const Select = <T extends string | number | undefined | Record<any, any> | null | boolean = string>({
    ariaLabel,
    ariaDescribedBy,
    ariaInvalid,
    label,
    options,
    onSelectOption,
    placeholder,
    isDisabled,
    itemAfterText,
    itemBeforeText,
    activeOption,
    className,
    renderAdditionalItem,
    renderOption,
    renderValue,
    selectClassName,
    isRequired,
    tid,
    comboBoxConfig,
    isLoading,
    infinityScrollConfig,
    onResetSelect,
    externalSetIsSelectOpen,
    listClassName,
}: SelectProps<T> & FunctionComponentProps) => {
    const { t } = useTranslation();
    const wrapperRef = useRef(null);
    const additionalItemRef = useRef(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [initialFocusedIndex, setInitialFocusedIndex] = useState<number>();
    const listboxId = `${tid}-listbox`;

    const hasSearchField = !!comboBoxConfig;

    // the search field takes the cursor when the dropdown opens (or when it appears in an open dropdown), not when it
    // mounts, because a combobox can stay mounted while closed and would take the focus and scroll the page to itself;
    // a layout effect runs before the focus trap of the list is set up, which would pull the focus into the list
    useLayoutEffect(() => {
        if (isOpen && hasSearchField) {
            searchInputRef.current?.focus();
        }
    }, [isOpen, hasSearchField]);

    const onSelectToggleOpenHandler = (isOpenFromArguments: boolean) => {
        if (!isOpenFromArguments) {
            setInitialFocusedIndex(undefined);
        }

        externalSetIsSelectOpen?.(isOpenFromArguments);
        setIsOpen(isOpenFromArguments);
    };

    const toggleButtonKeyDownHandler = (event: KeyboardEvent<HTMLButtonElement>) => {
        if (!isOpen && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
            event.preventDefault();
            setInitialFocusedIndex(
                filteredOptions.length > 0 ? (event.key === 'ArrowDown' ? 0 : filteredOptions.length - 1) : undefined,
            );
            onSelectToggleOpenHandler(true);
        }
    };

    useClickClosePopup([wrapperRef, additionalItemRef], () => {
        onSelectToggleOpenHandler(false);
    });

    const onSelectOptionExtended = (option: SelectOptionType<T>) => {
        onSelectToggleOpenHandler(false);
        onSelectOption(option);
    };

    const handleSearchValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        comboBoxConfig?.setSearchValue(e.target.value);
        setIsOpen(true);
    };

    const filteredOptions = comboBoxConfig
        ? comboBoxConfig.filterOptions === false
            ? options
            : options.filter((option) =>
                  (option.filterValue ?? option.label).toLowerCase().includes(comboBoxConfig.searchValue.toLowerCase()),
              )
        : options;

    const isLabelRaised = isOpen || !!comboBoxConfig?.searchValue || !!activeOption || !!placeholder;

    return (
        <>
            <div className={twMergeCustom('relative w-full', className)} ref={wrapperRef}>
                <div
                    className={twMergeCustom(
                        'group flex rounded-input pr-1',
                        getFieldStateClassName({ hasError: ariaInvalid }),
                        FIELD_HEIGHT_CLASS_NAME,
                        FIELD_KEYBOARD_FOCUS_WITHIN_CLASS_NAME,
                        isOpen && FIELD_OPEN_CLASS_NAME,
                        (isDisabled || isLoading) &&
                            'pointer-events-none cursor-no-drop border-input-border-disabled bg-input-bg-disabled text-input-text-disabled',
                        selectClassName,
                    )}
                >
                    {comboBoxConfig ? (
                        <>
                            <input
                                aria-autocomplete="list"
                                aria-controls={listboxId}
                                aria-describedby={comboBoxConfig.inputAriaDescribedBy}
                                aria-expanded={isOpen}
                                aria-haspopup="listbox"
                                aria-invalid={comboBoxConfig.inputAriaInvalid}
                                aria-label={comboBoxConfig.inputAriaLabel ?? ariaLabel}
                                // Opt out of password-manager autofill — search/combobox inputs should
                                // never receive it (vendor-specific data-* attributes for LP/1P/BW/Dashlane).
                                autoComplete="off"
                                data-1p-ignore="true"
                                data-bwignore="true"
                                data-form-type="other"
                                data-lpignore="true"
                                data-tid={tid}
                                id={tid}
                                placeholder={placeholder}
                                ref={searchInputRef}
                                role="combobox"
                                value={comboBoxConfig.searchValue}
                                className={twMergeCustom(
                                    'h-full w-full min-w-0 bg-transparent px-3 font-secondary font-semibold text-md! outline-hidden',
                                    label && FIELD_VALUE_PADDING_CLASS_NAME,
                                    'placeholder:text-input-placeholder-default placeholder:hover:text-input-placeholder-hovered placeholder:focus:text-input-placeholder-active placeholder:disabled:text-input-placeholder-disabled',
                                    comboBoxConfig.searchInputClassName,
                                )}
                                onChange={(e) => handleSearchValueChange(e)}
                                onClick={() => onSelectToggleOpenHandler(true)}
                            />

                            {label && (
                                <span
                                    className={twJoin(
                                        FIELD_LABEL_CLASS_NAME,
                                        'font-secondary group-hover:text-input-placeholder-hovered',
                                        isLabelRaised
                                            ? FIELD_LABEL_RAISED_CLASS_NAME
                                            : twJoin(FIELD_LABEL_RESTING_CLASS_NAME, 'font-semibold'),
                                    )}
                                >
                                    {label}

                                    {isRequired && <span className="ml-1 text-input-required-star">*</span>}
                                </span>
                            )}

                            {activeOption?.count !== undefined && (
                                <span className="flex items-center whitespace-nowrap font-normal">
                                    ({activeOption.count})
                                </span>
                            )}
                        </>
                    ) : (
                        <button
                            aria-controls={listboxId}
                            aria-describedby={ariaDescribedBy}
                            aria-expanded={isOpen}
                            aria-haspopup="listbox"
                            aria-invalid={ariaInvalid}
                            data-tid={tid}
                            disabled={isDisabled}
                            id={tid}
                            tabIndex={-1}
                            type="button"
                            className={twJoin(
                                'w-full min-w-0 cursor-pointer px-3 text-left outline-hidden',
                                renderValue ? 'py-1' : FIELD_VALUE_PADDING_CLASS_NAME,
                            )}
                            onClick={() => onSelectToggleOpenHandler(!isOpen)}
                            onKeyDown={toggleButtonKeyDownHandler}
                        >
                            {renderValue ? (
                                activeOption ? (
                                    renderValue(activeOption)
                                ) : (
                                    <span className="text-input-placeholder-default">{label}</span>
                                )
                            ) : (
                                <>
                                    <span
                                        className={twJoin(
                                            FIELD_LABEL_CLASS_NAME,
                                            'font-secondary group-hover:text-input-placeholder-hovered',
                                            isOpen || activeOption
                                                ? FIELD_LABEL_RAISED_CLASS_NAME
                                                : twJoin(FIELD_LABEL_RESTING_CLASS_NAME, 'font-semibold'),
                                        )}
                                    >
                                        {label}

                                        {isRequired && <span className="ml-1 text-input-required-star">*</span>}
                                    </span>

                                    {activeOption?.label && (
                                        <span
                                            className={twJoin(
                                                'block truncate font-medium font-secondary',
                                                isDisabled ? 'text-input-text-disabled' : 'text-input-text-default',
                                            )}
                                        >
                                            {activeOption.label}
                                        </span>
                                    )}
                                </>
                            )}
                        </button>
                    )}

                    {isLoading && (
                        <div className="mx-1 flex items-center">
                            <SpinnerIcon
                                aria-label={t('Loading options', { ns: 'accessibility' })}
                                className="size-5"
                            />
                        </div>
                    )}

                    {onResetSelect && activeOption && !isLoading && (
                        <IconButton
                            Icon={CloseIcon}
                            ariaLabel={t('Clear selected option', { ns: 'accessibility' })}
                            className="self-center"
                            shape="inset"
                            size="xsmall"
                            title={t('Clear selected option', { ns: 'accessibility' })}
                            tooltipLabel={t('Clear selected option', { ns: 'accessibility' })}
                            type="reset"
                            variant="ghost"
                            onClick={onResetSelect}
                        />
                    )}

                    <IconButton
                        Icon={ArrowIcon}
                        aria-controls={listboxId}
                        aria-describedby={ariaDescribedBy}
                        aria-expanded={isOpen}
                        aria-haspopup="listbox"
                        aria-invalid={ariaInvalid}
                        ariaLabel={ariaLabel}
                        className="self-center"
                        disabled={isDisabled}
                        iconClassName={twJoin('transition-transform', isOpen ? 'rotate-180' : 'rotate-0')}
                        shape="inset"
                        title={ariaLabel}
                        variant="ghost"
                        onClick={() => onSelectToggleOpenHandler(!isOpen)}
                        onKeyDown={toggleButtonKeyDownHandler}
                    />
                </div>

                <AnimatePresence initial={false}>
                    {isOpen && (
                        <SelectList
                            activeOption={activeOption}
                            infinityScrollConfig={infinityScrollConfig}
                            initialFocusedIndex={initialFocusedIndex}
                            itemAfterText={itemAfterText}
                            itemBeforeText={itemBeforeText}
                            listClassName={listClassName}
                            listId={listboxId}
                            options={filteredOptions}
                            renderOption={renderOption}
                            setIsOpen={onSelectToggleOpenHandler}
                            tid={tid}
                            onSelectOption={onSelectOptionExtended}
                        />
                    )}
                </AnimatePresence>
            </div>

            {renderAdditionalItem && (
                <div ref={additionalItemRef}>
                    {renderAdditionalItem(isOpen, onSelectToggleOpenHandler, isDisabled, activeOption)}
                </div>
            )}
        </>
    );
};

Select.displayName = 'Select';
