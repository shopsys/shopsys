import $ from 'jquery';
import Register from '../utils/Register';
import 'flatpickr';

export default function datePicker($container) {
    const htmlLang = document.documentElement.lang || 'en';
    const currentLang = htmlLang.split('-')[0].toLowerCase();

    const localeMap = {
        en: null,
        // add specific mappings (e.g. 'in: id' for legacy code for Indonesian)
    };

    $container.filterAllNodes('[data-js-datepicker]').each(function () {
        const $element = $(this);
        const withTime = $element.data('js-datepicker') === 'datetime';
        const defaultOptions = {
            dateFormat: withTime ? 'd.m.Y H:i:S' : 'd.m.Y', // backend accepted format
            monthSelectorType: 'static',
            altInput: true,
            altFormat: getFormatForLocale('en', withTime),
            enableTime: withTime,
            allowInput: true,
            onReady: rememberLastDispatchedValue,
            onChange: rememberLastDispatchedValue,
            onClose: dispatchChangeAfterSilentValueCommit,
        };

        const locale = localeMap[currentLang] || currentLang;

        if (!locale) {
            $element.flatpickr(defaultOptions);

            return;
        }

        import(`flatpickr/dist/l10n/${locale}.js`)
            .then(() => {
                $element.flatpickr({
                    ...defaultOptions,
                    locale,
                    altFormat: getFormatForLocale(locale, withTime),
                    time_24hr: uses24HourClock(locale),
                });
            })
            .catch(() => {
                $element.flatpickr(defaultOptions);
            });
    });
}

export function setDatePickerValue($input, value) {
    const flatpickrInstance = $input[0]?._flatpickr;

    if (flatpickrInstance) {
        flatpickrInstance.setDate(value, true);

        return;
    }

    $input.val(value).trigger('change');
}

function rememberLastDispatchedValue(_selectedDates, _dateStr, instance) {
    instance.input.dataset.lastDispatchedValue = instance.input.value;
}

function dispatchChangeAfterSilentValueCommit(selectedDates, dateStr, instance) {
    if (instance.input.value === instance.input.dataset.lastDispatchedValue) {
        return;
    }

    rememberLastDispatchedValue(selectedDates, dateStr, instance);
    instance.input.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));
}

function getFormatForLocale(locale, withTime) {
    // Pick a fixed sample date (1999-12-31 13:45) so parts are predictable
    const parts = createFormatter(locale, withTime).formatToParts(new Date(1999, 11, 31, 13, 45));

    // Map Intl part types to Flatpickr tokens
    const tokenMap = {
        year: 'Y',
        month: 'm',
        day: 'd',
        hour: uses24HourClock(locale) ? 'H' : 'h',
        minute: 'i',
        dayPeriod: 'K',
    };

    // Rebuild the pattern
    return parts
        .map(p =>
            p.type === 'literal' // separator, like "/" or "."
                ? escapeFormatTokens(p.value)
                : tokenMap[p.type],
        )
        .join('');
}

function escapeFormatTokens(literal) {
    return literal.replace(/[a-zA-Z]/g, '\\$&');
}

function uses24HourClock(locale) {
    const { hourCycle } = createFormatter(locale, true).resolvedOptions();

    return hourCycle === 'h23' || hourCycle === 'h24';
}

function createFormatter(locale, withTime) {
    if (!withTime) {
        return new Intl.DateTimeFormat(locale);
    }

    return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
    });
}

new Register().registerCallback(datePicker, 'datePicker');
