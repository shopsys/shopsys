import { AnimateAppearDiv } from 'components/Basic/Animations/AnimateAppearDiv';
import { TIDs } from 'cypress/tids';
import { AnimatePresence } from 'framer-motion';
import { twMergeCustom } from 'utils/twMerge';

type CartInHeaderPopoverProps = {
    isActive: boolean;
};

export const CartInHeaderPopover: FC<CartInHeaderPopoverProps> = ({ children, isActive }) => {
    return (
        <AnimatePresence initial={false}>
            {isActive && (
                <AnimateAppearDiv
                    className={twMergeCustom(
                        'pointer-events-auto absolute top-14 -right-3.75 z-cart vl:block hidden w-137 p-5',
                        // a panel attached to an icon has its own edge, so it stays apart from a white header and a white page
                        'right-0 h-auto min-w-78 origin-top-right rounded-card border border-border-less bg-background-default shadow-xl',
                        'before:absolute before:-top-5 before:left-0 before:h-5 before:w-full',
                    )}
                    data-tid={TIDs.header_cart_popover}
                >
                    {children}
                </AnimateAppearDiv>
            )}
        </AnimatePresence>
    );
};
