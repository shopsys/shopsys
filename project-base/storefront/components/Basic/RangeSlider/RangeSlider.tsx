import { TextInput } from 'components/Forms/TextInput/TextInput';
import { TIDs } from 'cypress/tids';
import {
    ChangeEvent,
    ChangeEventHandler,
    DetailedHTMLProps,
    FocusEventHandler,
    InputHTMLAttributes,
    KeyboardEventHandler,
    useEffect,
    useRef,
    useState,
} from 'react';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';

/*
 * Inspired by
 * @see: https://dev.to/sandra_lewis/building-a-multi-range-slider-in-react-from-scratch-4dl1
 */
type RangeSliderProps = {
    min: number;
    max: number;
    delay?: number;
    minValue: number;
    maxValue: number;
    setMinValueCallback: (value: number) => void;
    setMaxValueCallback: (value: number) => void;
    isDisabled?: boolean;
    title: string;
    idPrefix?: string;
};

const DELIMITER_REGEXP = /[,.]/;

const getDecimalsLength = (value: number) => (value.toString().split(DELIMITER_REGEXP)[1] ?? '').length;

const getStep = (min: number, max: number): number => {
    const decimals = Math.max(getDecimalsLength(min), getDecimalsLength(max));

    return decimals === 0 ? 1 : 10 ** -decimals;
};

export const RangeSlider: FC<RangeSliderProps> = ({
    min,
    max,
    minValue,
    maxValue,
    setMinValueCallback,
    setMaxValueCallback,
    isDisabled,
    title,
    idPrefix = '',
}) => {
    const { t } = useTranslation();
    const step = getStep(min, max);
    // with a single value the thumbs have nowhere to move, so they sit at the ends and the whole track is the range,
    // instead of both piling up at the start
    const hasSingleValue = min === max;

    const clampedMinValue = Math.max(min, Math.min(minValue, maxValue));
    const clampedMaxValue = Math.min(max, Math.max(maxValue, minValue));

    const [minValueInput, setMinValueInput] = useState<number | ''>(clampedMinValue);
    const [minValueThumb, setMinValueThumb] = useState(clampedMinValue);

    const [maxValueInput, setMaxValueInput] = useState<number | ''>(clampedMaxValue);
    const [maxValueThumb, setMaxValueThumb] = useState(clampedMaxValue);

    const range = useRef<HTMLDivElement>(null);

    const [prevSyncProps, setPrevSyncProps] = useState({ minValue, maxValue, min, max });
    if (
        minValue !== prevSyncProps.minValue ||
        maxValue !== prevSyncProps.maxValue ||
        min !== prevSyncProps.min ||
        max !== prevSyncProps.max
    ) {
        setPrevSyncProps({ minValue, maxValue, min, max });

        if (minValue < min) {
            setMinValueThumb(min);
            setMinValueInput(min);
        } else if (minValue > maxValue) {
            setMinValueThumb(maxValue);
            setMinValueInput(maxValue);
        } else {
            setMinValueThumb(minValue);
            setMinValueInput(minValue);
        }

        if (maxValue > max) {
            setMaxValueThumb(max);
            setMaxValueInput(max);
        } else if (maxValue < minValue) {
            setMaxValueThumb(minValue);
            setMaxValueInput(minValue);
        } else {
            setMaxValueThumb(maxValue);
            setMaxValueInput(maxValue);
        }
    }

    useEffect(() => {
        const getPercent = (value: number) => Math.round(((value - min) / (max - min)) * 100);

        const minPercent = hasSingleValue ? 0 : getPercent(minValueThumb);
        const maxPercent = hasSingleValue ? 100 : getPercent(maxValueThumb);

        if (range.current) {
            range.current.style.left = `${minPercent}%`;
            range.current.style.width = `${maxPercent - minPercent}%`;
        }
    }, [min, max, hasSingleValue, minValueThumb, maxValueThumb]);

    const onBlurMinHandler: FocusEventHandler<HTMLInputElement> = (event) => {
        const value = parseFloat(event.currentTarget.value);
        if (value < min || Number.isNaN(value)) {
            setMinValueThumb(min);
            setMinValueInput(min);
            setMinValueCallback(min);
        } else if (value > maxValueThumb) {
            setMinValueThumb(maxValueThumb);
            setMinValueInput(maxValueThumb);
            setMinValueCallback(maxValueThumb);
        } else {
            setMinValueCallback(value);
        }

        // clear any text selection to ensure proper navigation
        window.getSelection()?.removeAllRanges();
    };

    const onBlurMaxHandler: FocusEventHandler<HTMLInputElement> = (event) => {
        const value = parseFloat(event.currentTarget.value);

        if (value > max || Number.isNaN(value)) {
            setMaxValueThumb(max);
            setMaxValueInput(max);
            setMaxValueCallback(max);
        } else if (value < minValueThumb) {
            setMaxValueThumb(minValueThumb);
            setMaxValueInput(minValueThumb);
            setMaxValueCallback(minValueThumb);
        } else {
            setMaxValueCallback(value);
        }

        // clear any text selection to ensure proper navigation
        window.getSelection()?.removeAllRanges();
    };

    const onChangeMaxInputHandler: ChangeEventHandler<HTMLInputElement> = (event) => {
        const value = event.currentTarget.value;
        setMaxValueInput(value === '' ? '' : parseFloat(value));
    };

    const onChangeMinInputHandler: ChangeEventHandler<HTMLInputElement> = (event) => {
        const value = event.currentTarget.value;
        setMinValueInput(value === '' ? '' : parseFloat(value));
    };

    const onEnterKeyDownHandler: KeyboardEventHandler<HTMLInputElement> = (event) =>
        event.key === 'Enter' && event.currentTarget.blur();

    const onChangeMinHandler = (event: ChangeEvent<HTMLInputElement>) => {
        const value = Math.min(Number(event.target.value), maxValueThumb);
        setMinValueThumb(value);
        setMinValueInput(value);
    };

    const onChangeMaxHandler = (event: ChangeEvent<HTMLInputElement>) => {
        const value = Math.max(Number(event.target.value), minValueThumb);
        setMaxValueThumb(value);
        setMaxValueInput(value);
    };

    const handleMinValueThumbCallback = () => setMinValueCallback(minValueThumb);
    const handleMaxValueThumbCallback = () => setMaxValueCallback(maxValueThumb);

    return (
        // keeps its own space between the slider and the fields instead of relying on the gap of its parent
        <div className="flex flex-col gap-3">
            <div className="relative flex h-4 w-full items-center justify-center">
                <RangeSliderThumb
                    aria-label={t('Minimum value', { ns: 'accessibility' })}
                    className="pr-4"
                    disabled={isDisabled}
                    max={hasSingleValue ? max + step : max}
                    min={min}
                    step={step}
                    type="range"
                    value={minValueThumb}
                    onChange={onChangeMinHandler}
                    onMouseUp={handleMinValueThumbCallback}
                    onTouchEnd={handleMinValueThumbCallback}
                />
                <RangeSliderThumb
                    aria-label={t('Maximum value', { ns: 'accessibility' })}
                    className="pl-4"
                    disabled={isDisabled}
                    max={max}
                    min={hasSingleValue ? min - step : min}
                    step={step}
                    type="range"
                    value={maxValueThumb}
                    onChange={onChangeMaxHandler}
                    onMouseUp={handleMaxValueThumbCallback}
                    onTouchEnd={handleMaxValueThumbCallback}
                />
                <div className="relative w-full">
                    <div className="absolute z-1 h-0.5 w-full rounded-detail bg-border-less" />
                    <div className="relative mx-auto flex w-[calc(100%-32px)]">
                        <div
                            className={twJoin(
                                'absolute z-2 h-0.5',
                                isDisabled ? 'bg-input-border-disabled' : 'bg-input-fill',
                            )}
                            ref={range}
                        />
                    </div>
                </div>
            </div>
            <div className="flex gap-x-2">
                <div className="w-1/2" data-tid={TIDs.filter_price_input_min}>
                    <TextInput
                        aria-label={t('Filter {{ filterName }} by minimum value', {
                            ns: 'accessibility',
                            filterName: title,
                        })}
                        disabled={isDisabled}
                        id={`${idPrefix}${title} - from`}
                        label={t('from')}
                        type="number"
                        value={minValueInput}
                        onBlur={onBlurMinHandler}
                        onChange={onChangeMinInputHandler}
                        onKeyDown={onEnterKeyDownHandler}
                    />
                </div>
                <div className="w-1/2" data-tid={TIDs.filter_price_input_max}>
                    <TextInput
                        aria-label={t('Filter {{ filterName }} by maximum value', {
                            ns: 'accessibility',
                            filterName: title,
                        })}
                        disabled={isDisabled}
                        id={`${idPrefix}${title} - to`}
                        label={t('to')}
                        type="number"
                        value={maxValueInput}
                        onBlur={onBlurMaxHandler}
                        onChange={onChangeMaxInputHandler}
                        onKeyDown={onEnterKeyDownHandler}
                    />
                </div>
            </div>
        </div>
    );
};

type RangeSliderThumbProps = DetailedHTMLProps<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>;

const RangeSliderThumb: FC<RangeSliderThumbProps> = ({ disabled, className, ...props }) => {
    const webkitTwClass =
        '[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:relative [&::-webkit-slider-thumb]:z-3 [&::-webkit-slider-thumb]:-my-2 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:[-webkit-tap-highlight-color:transparent] [&::-webkit-slider-runnable-track]:pointer-events-none';
    const mozTwClass =
        '[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:relative [&::-moz-range-thumb]:z-3 [&::-moz-range-thumb]:-my-2 [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-track]:pointer-events-none';
    const msTwClass =
        '[&::-ms-track]:pointer-events-none [&::-ms-fill-lower] [&::-ms-thumb]:z-3 [&::-ms-thumb]:-my-2 [&::-ms-thumb]:size-4 [&::-ms-thumb]:cursor-pointer [&::-ms-thumb]:rounded-full [&::-ms-fill-upper]:pointer-events-none';

    const webkitBgClass =
        '[&::-webkit-slider-thumb]:bg-input-bg-default hover:[&::-webkit-slider-thumb]:bg-input-fill [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-input-fill [&::-webkit-slider-thumb]:border-solid';
    const mozBgClass =
        '[&::-moz-range-thumb]:bg-input-bg-default hover:[&::-moz-range-thumb]:bg-input-fill [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-input-fill [&::-moz-range-thumb]:border-solid';
    const msBgClass =
        '[&::-ms-thumb]:bg-input-bg-default hover:[&::-ms-thumb]:bg-input-fill [&::-ms-thumb]:border-2 [&::-ms-thumb]:border-input-fill [&::-ms-thumb]:border-solid';

    // the same hover ring as checkboxes, radio buttons and switches, a little wider while the thumb is dragged
    const ringClass = twJoin(
        '[&::-webkit-slider-thumb]:transition-shadow hover:[&::-webkit-slider-thumb]:shadow-[0_0_0_4px_var(--color-input-glow-hovered)] active:[&::-webkit-slider-thumb]:shadow-[0_0_0_6px_var(--color-input-glow-hovered)]',
        '[&::-moz-range-thumb]:transition-shadow hover:[&::-moz-range-thumb]:shadow-[0_0_0_4px_var(--color-input-glow-hovered)] active:[&::-moz-range-thumb]:shadow-[0_0_0_6px_var(--color-input-glow-hovered)]',
    );

    let bgClass = twJoin(mozBgClass, msBgClass, webkitBgClass, ringClass);

    // outlined in gray like a disabled checkbox, so it keeps the shape of the thumb, without the hover fill and ring
    if (disabled) {
        bgClass = twJoin(
            '[&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-input-border-disabled [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:bg-input-bg-default',
            '[&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-input-border-disabled [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:bg-input-bg-default',
            '[&::-ms-thumb]:border-2 [&::-ms-thumb]:border-input-border-disabled [&::-ms-thumb]:border-solid [&::-ms-thumb]:bg-input-bg-default',
        );
    }

    return (
        <input
            disabled={disabled}
            tabIndex={-1}
            type="range"
            className={twJoin(
                'pointer-events-none absolute top-2.25 z-3 h-0 w-full appearance-none outline-hidden',
                webkitTwClass,
                mozTwClass,
                msTwClass,
                bgClass,
                disabled &&
                    '[&::-moz-range-thumb]:cursor-not-allowed [&::-ms-thumb]:cursor-not-allowed [&::-webkit-slider-thumb]:cursor-not-allowed',
                className,
            )}
            {...props}
        />
    );
};
