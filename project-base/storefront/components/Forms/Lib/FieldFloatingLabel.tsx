import {
    FIELD_LABEL_CLASS_NAME,
    FIELD_LABEL_RAISED_CLASS_NAME,
    FIELD_LABEL_RESTING_CLASS_NAME,
} from 'components/Forms/Lib/fieldUtils';
import { twJoin } from 'tailwind-merge';

type FieldFloatingLabelProps = {
    isRaised: boolean;
    isRequired?: boolean;
};

/**
 * The floating label of Select and MultiSelect. They are not native inputs, so instead of the peer states of
 * LabelWrapper each field tells the label whether it is raised.
 */
export const FieldFloatingLabel: FC<FieldFloatingLabelProps> = ({ isRaised, isRequired, children }) => (
    <span
        className={twJoin(
            FIELD_LABEL_CLASS_NAME,
            'font-secondary group-hover:text-input-placeholder-hovered',
            isRaised ? FIELD_LABEL_RAISED_CLASS_NAME : twJoin(FIELD_LABEL_RESTING_CLASS_NAME, 'font-semibold'),
        )}
    >
        {children}

        {isRequired && <span className="text-input-required-star ml-1">*</span>}
    </span>
);
