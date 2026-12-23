import { RangeSlider } from 'components/Basic/RangeSlider/RangeSlider';
import { useState } from 'react';
import { StyleguidePreview, StyleguideRules, StyleguideSpecimen } from './StyleguideElements';

const MIN_PRICE = 12;
const MAX_PRICE = 1258;

export const StyleguideRangeSlider: FC = () => {
    const [minimalPrice, setMinimalPrice] = useState(MIN_PRICE);
    const [maximalPrice, setMaximalPrice] = useState(MAX_PRICE);

    return (
        <>
            <StyleguidePreview className="flex flex-wrap gap-10">
                <StyleguideSpecimen className="w-56" hint={`${minimalPrice} - ${maximalPrice}`} label="RangeSlider">
                    <RangeSlider
                        idPrefix="styleguide-"
                        max={MAX_PRICE}
                        maxValue={maximalPrice}
                        min={MIN_PRICE}
                        minValue={minimalPrice}
                        setMaxValueCallback={setMaximalPrice}
                        setMinValueCallback={setMinimalPrice}
                        title="Price"
                    />
                </StyleguideSpecimen>

                <StyleguideSpecimen className="w-56" label="isDisabled" hint="only one value to choose from">
                    <RangeSlider
                        isDisabled
                        idPrefix="styleguide-disabled-"
                        max={MAX_PRICE}
                        maxValue={MAX_PRICE}
                        min={MAX_PRICE}
                        minValue={MAX_PRICE}
                        setMaxValueCallback={() => undefined}
                        setMinValueCallback={() => undefined}
                        title="Price"
                    />
                </StyleguideSpecimen>
            </StyleguidePreview>

            <StyleguideRules
                rules={[
                    'A range slider picks a range of numbers, e.g. the price or a numeric parameter in the product filter.',
                    'Both ends can be dragged or typed into the fields under the slider. The value applies when the thumb is released or the field is left (or Enter is pressed), so the list does not reload on every step.',
                    'It is disabled when there is only one value to choose from.',
                ]}
            />
        </>
    );
};
