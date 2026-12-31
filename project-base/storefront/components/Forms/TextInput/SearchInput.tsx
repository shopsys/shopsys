import { CloseIcon } from 'components/Basic/Icon/CloseIcon';
import { SearchIcon } from 'components/Basic/Icon/SearchIcon';
import { SpinnerIcon } from 'components/Basic/Icon/SpinnerIcon';
import { IconButton } from 'components/Forms/Button/IconButton';
import { TIDs } from 'cypress/tids';
import { InputHTMLAttributes, KeyboardEventHandler, RefObject } from 'react';
import { twJoin } from 'tailwind-merge';
import { ExtractNativePropsFromDefault } from 'types/ExtractNativePropsFromDefault';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';

// The corner of a button follows the corner of the field: the radius of the field minus the 4px gap, at least its half.
const BUTTON_RADIUS_TW_CLASS = 'rounded-[max(calc(var(--radius-input)-0.25rem),calc(var(--radius-input)/2))]';

type NativeProps = ExtractNativePropsFromDefault<InputHTMLAttributes<HTMLInputElement>, 'onChange', never>;

type SearchInputProps = NativeProps & {
    value: string;
    label: string;
    shouldShowSpinnerInInput: boolean;
    className?: string;
    inputId?: string;
    inputRef?: RefObject<HTMLInputElement | null>;
    onClear: () => void;
    onClearEmpty?: () => void;
    onSearch?: () => void;
    onOpenPopup?: () => void;
    ariaLabelForSearchButton: string;
    /**
     * What Enter does now, shown in the field next to the clear button from the desktop up
     */
    enterHintLabel?: string;
};

export const SearchInput: FC<SearchInputProps> = ({
    label,
    value,
    shouldShowSpinnerInInput,
    className,
    inputId = 'search-input',
    inputRef,
    onChange,
    onClear,
    onClearEmpty,
    onSearch,
    onOpenPopup,
    ariaLabelForSearchButton,
    enterHintLabel,
}) => {
    const { t } = useTranslation();
    const shouldShowClearButton = (!!value || !!onClearEmpty) && !shouldShowSpinnerInInput;

    const handleKeyDown: KeyboardEventHandler<HTMLInputElement> = (event) => {
        if (event.key === 'Enter' && onSearch) {
            onSearch();
        } else if (onOpenPopup && event.key.length === 1) {
            onOpenPopup();
        }
    };

    const handleClear = () => {
        if (value) {
            onClear();
            inputRef?.current?.focus();

            return;
        }

        onClearEmpty?.();
    };

    return (
        <div className="relative w-full">
            <input
                aria-label={label}
                autoComplete="off"
                data-tid={TIDs.layout_header_search_autocomplete_input}
                id={inputId}
                placeholder={label}
                ref={inputRef}
                type="search"
                value={value}
                className={twMergeCustom(
                    // class "peer" is used for styling in LabelWrapper
                    'peer rounded-input border-input-border-default bg-input-bg-default text-input-text-default placeholder:text-input-placeholder-default mb-0 h-12 w-full border-2 pr-20 pl-11',
                    '[&:-internal-autofill-selected]:bg-input-bg-default! [&:-webkit-autofill]:bg-input-bg-default! [&:-internal-autofill-selected]:shadow-inner! [&:-webkit-autofill]:shadow-inner!',
                    '[&:-webkit-autofill]:hover:bg-input-bg-hovered! [&:-webkit-autofill]:hover:shadow-inner!',
                    '[&:-webkit-autofill]:focus:bg-input-fill! [&:-webkit-autofill]:focus:shadow-inner!',
                    '[&::-webkit-cancel-button]:appearance-none [&::-webkit-results-button]:appearance-none [&::-webkit-results-decoration]:appearance-none [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none',
                    'focus:outline-hidden',
                    shouldShowClearButton ? 'pr-12' : 'pr-4',
                    enterHintLabel && 'vl:pr-36',
                    className,
                )}
                onChange={onChange}
                onClick={onOpenPopup}
                onKeyDown={handleKeyDown}
            />

            <IconButton
                Icon={SearchIcon}
                ariaLabel={ariaLabelForSearchButton}
                className={twJoin(
                    'gjs-template-header-search-button absolute top-1/2 left-1 aspect-square h-[calc(100%-0.5rem)] w-auto -translate-y-1/2',
                    BUTTON_RADIUS_TW_CLASS,
                )}
                shape="rounded"
                title={t('Search')}
                type="submit"
                variant="ghost"
                onClick={onSearch}
            />

            {/* the same 4px gap around and between the hint and the button, whatever the height of the field is */}
            <div className="pointer-events-none absolute inset-y-1 right-1 flex items-center gap-1">
                {enterHintLabel && (
                    <kbd className="font-secondary bg-background-more border-border-less text-text-less vl:flex hidden items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs font-semibold">
                        ↵ {enterHintLabel}
                    </kbd>
                )}

                {shouldShowClearButton && (
                    <IconButton
                        Icon={CloseIcon}
                        aria-label={value ? t('Clear search input', { ns: 'accessibility' }) : t('Close')}
                        className={twJoin('pointer-events-auto aspect-square h-full w-auto', BUTTON_RADIUS_TW_CLASS)}
                        shape="rounded"
                        title={value ? t('Clear search') : t('Close')}
                        variant="ghost"
                        onClick={handleClear}
                    />
                )}

                {shouldShowSpinnerInInput && (
                    <span className="flex aspect-square h-full items-center justify-center">
                        <SpinnerIcon
                            aria-label={t('Loading search results', { ns: 'accessibility' })}
                            className="text-icon-less size-5"
                        />
                    </span>
                )}
            </div>
        </div>
    );
};
