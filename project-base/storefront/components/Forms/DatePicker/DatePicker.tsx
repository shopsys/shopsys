import * as Popover from '@radix-ui/react-popover';
import { DatePickerChevron } from 'components/Forms/DatePicker/DatePickerChevron';
import {
    datePickerClassNames,
    formatDatePickerValue,
    formatDisplayDate,
    getDatePickerFormatters,
    getDatePickerLabels,
    parseDatePickerValue,
} from 'components/Forms/DatePicker/datePickerUtils';
import { useState } from 'react';
import { DayPicker } from 'react-day-picker';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';

type DatePickerProps = {
    id: string;
    label: string;
    name: string;
    value: string;
    onChange: (value: string) => void;
    className?: string;
};

export const DatePicker: FC<DatePickerProps> = ({ id, label, name, value, onChange, className }) => {
    const { lang, t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const selectedDate = parseDatePickerValue(value);
    const datePickerFormatters = getDatePickerFormatters(t);
    const datePickerLabels = getDatePickerLabels(t, lang);

    const handleSelect = (date: Date | undefined) => {
        if (!date) {
            return;
        }

        onChange(formatDatePickerValue(date));
        setIsOpen(false);
    };

    return (
        <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
            <div className={twMergeCustom('font-secondary relative w-full', className)}>
                <input name={name} type="hidden" value={value} />

                <Popover.Trigger asChild>
                    <button
                        aria-label={label}
                        className={twMergeCustom(
                            'group rounded-input border-input-border-default bg-input-bg-default text-input-text-default hover:border-input-border-hovered hover:text-input-text-hovered focus:border-input-border-active focus:text-input-text-active flex h-14 w-full cursor-pointer items-center border-2 px-3 pt-5 text-left font-semibold transition focus:outline-hidden',
                            isOpen && 'border-input-border-active text-input-text-active',
                        )}
                        id={id}
                        name={name}
                        type="button"
                    >
                        <span
                            className={twJoin(
                                'text-input-placeholder-default group-hover:text-input-placeholder-hovered group-focus:text-input-placeholder-active pointer-events-none absolute left-3 block max-w-[calc(100%-3rem)] truncate transition-all',
                                isOpen || value !== ''
                                    ? 'top-2 text-sm'
                                    : 'top-1/2 -translate-y-1/2 text-base font-semibold',
                            )}
                        >
                            {label}
                        </span>

                        <span className="block min-w-0 flex-1 truncate">
                            {selectedDate ? formatDisplayDate(selectedDate, lang) : ''}
                        </span>
                    </button>
                </Popover.Trigger>
            </div>

            <Popover.Portal>
                <Popover.Content
                    align="start"
                    className="z-maximum rounded-input border-input-border-default bg-background-default mt-1 border p-3 shadow-lg"
                    sideOffset={4}
                >
                    <DayPicker
                        showOutsideDays
                        classNames={datePickerClassNames}
                        components={{ Chevron: DatePickerChevron }}
                        defaultMonth={selectedDate}
                        formatters={datePickerFormatters}
                        labels={datePickerLabels}
                        mode="single"
                        selected={selectedDate}
                        weekStartsOn={1}
                        onSelect={handleSelect}
                    />

                    <div className="flex items-center justify-between gap-4">
                        {value !== '' && (
                            <button
                                className="rounded-button font-secondary text-link-default hover:text-link-hovered cursor-pointer px-2 py-1 text-sm font-semibold underline"
                                type="button"
                                onClick={() => {
                                    onChange('');
                                    setIsOpen(false);
                                }}
                            >
                                {t('Clear')}
                            </button>
                        )}

                        <button
                            className="rounded-button font-secondary text-link-default hover:text-link-hovered ml-auto cursor-pointer px-2 py-1 text-sm font-semibold underline"
                            type="button"
                            onClick={() => {
                                onChange(formatDatePickerValue(new Date()));
                                setIsOpen(false);
                            }}
                        >
                            {t('Today')}
                        </button>
                    </div>
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    );
};
