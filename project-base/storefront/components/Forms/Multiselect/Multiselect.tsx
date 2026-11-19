import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { CloseIcon } from 'components/Basic/Icon/CloseIcon';
import { SpinnerIcon } from 'components/Basic/Icon/SpinnerIcon';
import { Tag } from 'components/Basic/Tag/Tag';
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
import { SelectList } from 'components/Forms/Select/SelectList';
import { ReactNode, useRef, useState } from 'react';
import { twJoin } from 'tailwind-merge';
import { SelectOptionType } from 'types/selectOptions';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';
import useClickClosePopup from 'utils/ui/useClickClosePopup';

type MultiSelectProps<T = string> = {
    label?: string | ReactNode;
    options: SelectOptionType<T>[];
    selectedOptions: SelectOptionType<T>[];
    onChange: (selected: SelectOptionType<T>[]) => void;
    isDisabled?: boolean;
    isLoading?: boolean;
    isRequired?: boolean;
    hasError?: boolean;
    className?: string;
    listClassName?: string;
    tid?: string;
    tooltip?: ReactNode;
    comboBoxConfig?: {
        searchValue: string;
        setSearchValue: (value: string) => void;
        searchInputClassName?: string;
        placeholder: string;
    };
    inputWrapperClassName?: string;
    inputClassName?: string;
};

const toggleOption = <T,>(current: SelectOptionType<T>[], option: SelectOptionType<T>): SelectOptionType<T>[] => {
    const exists = current.some((o) => o.value === option.value);

    return exists ? current.filter((o) => o.value !== option.value) : [...current, option];
};

export function MultiSelect<T extends string | number = string>({
    label,
    options,
    selectedOptions,
    onChange,
    isDisabled,
    isLoading,
    isRequired,
    hasError,
    className,
    listClassName,
    tid,
    tooltip,
    comboBoxConfig,
    inputWrapperClassName,
    inputClassName,
}: MultiSelectProps<T>) {
    const { t } = useTranslation();

    const ref = useRef<HTMLDivElement>(null);
    const [isOpen, setIsOpen] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    useClickClosePopup([ref], () => setIsOpen(false));

    const handleOptionClick = (option: SelectOptionType<T>, m?: React.MouseEvent, k?: React.KeyboardEvent) => {
        m?.stopPropagation();
        k?.stopPropagation();

        if (comboBoxConfig) {
            document.getElementById('multiselect-search-input')?.focus();
        }

        onChange(toggleOption(selectedOptions, option));
        setIsOpen(true);
    };

    const handleRemoveSelected = (option: SelectOptionType<T>) => {
        onChange(selectedOptions.filter((o) => o.value !== option.value));
    };

    const filteredOptions = comboBoxConfig
        ? options.filter(
              (option) =>
                  option.label.toLowerCase().includes(comboBoxConfig.searchValue.toLowerCase()) &&
                  !selectedOptions.some((selected) => selected.value === option.value),
          )
        : options.filter((option) => !selectedOptions.some((selected) => selected.value === option.value));

    const handleSearchValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        comboBoxConfig?.setSearchValue(e.target.value);
        setIsOpen(true);
    };

    const handleSearchInputClick = (e: React.MouseEvent<HTMLInputElement>) => {
        e.stopPropagation();
        setIsOpen(true);
    };

    const handleArrowIconClick = () => {
        setIsOpen((prev) => !prev);
        if (inputRef.current) {
            inputRef.current.focus();
        }
    };

    return (
        <div className={twMergeCustom('flex w-full flex-col gap-4', className)}>
            {!comboBoxConfig && tooltip && <div className="mr-4 flex items-center text-sm lg:text-md">{tooltip}</div>}
            <div className={twMergeCustom('relative w-full', inputWrapperClassName)} ref={ref}>
                <div
                    className={twMergeCustom(
                        'group flex justify-between rounded-input',
                        getFieldStateClassName({ hasError }),
                        FIELD_HEIGHT_CLASS_NAME,
                        FIELD_KEYBOARD_FOCUS_WITHIN_CLASS_NAME,
                        isOpen && FIELD_OPEN_CLASS_NAME,
                        (isDisabled || isLoading) &&
                            'pointer-events-none cursor-no-drop border-input-border-disabled bg-input-bg-disabled text-input-text-disabled',
                        inputClassName,
                    )}
                >
                    {comboBoxConfig ? (
                        <>
                            <input
                                data-tid={tid}
                                id="multiselect-search-input"
                                placeholder={comboBoxConfig.placeholder}
                                ref={inputRef}
                                value={comboBoxConfig.searchValue}
                                className={twJoin(
                                    'size-full bg-transparent px-3 text-md! outline-hidden',
                                    label && FIELD_VALUE_PADDING_CLASS_NAME,
                                    'placeholder:text-input-placeholder-default placeholder:hover:text-input-placeholder-hovered placeholder:focus:text-input-placeholder-active placeholder:disabled:text-input-placeholder-disabled',
                                    comboBoxConfig.searchInputClassName,
                                )}
                                onChange={(e) => handleSearchValueChange(e)}
                                onClick={handleSearchInputClick}
                            />
                            <span
                                className={twJoin(
                                    FIELD_LABEL_CLASS_NAME,
                                    'font-secondary group-hover:text-input-placeholder-hovered',
                                    isOpen ||
                                        comboBoxConfig.searchValue ||
                                        comboBoxConfig.placeholder ||
                                        selectedOptions.length > 0
                                        ? FIELD_LABEL_RAISED_CLASS_NAME
                                        : twJoin(FIELD_LABEL_RESTING_CLASS_NAME, 'font-semibold'),
                                )}
                            >
                                {label}
                                {isRequired && <span className="ml-1 text-input-required-star">*</span>}
                            </span>
                        </>
                    ) : (
                        <button
                            className={twJoin(
                                'w-full cursor-pointer px-3 text-left outline-hidden',
                                FIELD_VALUE_PADDING_CLASS_NAME,
                            )}
                            data-tid={tid}
                            disabled={isDisabled}
                            tabIndex={-1}
                            type="button"
                            onClick={() => setIsOpen((prev) => !prev)}
                        >
                            <span
                                className={twJoin(
                                    FIELD_LABEL_CLASS_NAME,
                                    'font-secondary group-hover:text-input-placeholder-hovered',
                                    isOpen || selectedOptions.length > 0
                                        ? FIELD_LABEL_RAISED_CLASS_NAME
                                        : twJoin(FIELD_LABEL_RESTING_CLASS_NAME, 'font-semibold'),
                                )}
                            >
                                {label}
                                {isRequired && <span className="ml-1 text-input-required-star">*</span>}
                            </span>

                            {selectedOptions.length > 0 && (
                                <span className="whitespace-nowrap font-secondary font-semibold text-input-text-default">
                                    {`${selectedOptions.length} selected`}
                                </span>
                            )}
                        </button>
                    )}

                    {isLoading && (
                        <div className="mx-1 flex items-center">
                            <SpinnerIcon className="size-5" />
                        </div>
                    )}

                    <IconButton
                        Icon={ArrowIcon}
                        className="self-center"
                        disabled={isDisabled}
                        iconClassName={isOpen ? 'rotate-180' : 'rotate-0'}
                        shape="inset"
                        title={isOpen ? t('Close') : t('Open')}
                        variant="ghost"
                        onClick={handleArrowIconClick}
                    />
                </div>

                {isOpen && (
                    <SelectList
                        listClassName={listClassName}
                        options={filteredOptions}
                        setIsOpen={setIsOpen}
                        onSelectOption={(option, e, k) => handleOptionClick(option, e, k)}
                    />
                )}

                {selectedOptions.length > 0 && (
                    <div className={twJoin('flex flex-wrap items-center gap-x-1.5 gap-y-2 pt-2')}>
                        {selectedOptions.map((selected) => (
                            <Tag
                                key={selected.value}
                                ariaLabel={t('Remove', { ns: 'accessibility' })}
                                className="group/tag"
                                onClick={() => handleRemoveSelected(selected)}
                            >
                                {selected.label}

                                <CloseIcon className="ml-2 w-3 cursor-pointer text-icon-less group-hover/tag:text-icon-inverted" />
                            </Tag>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
