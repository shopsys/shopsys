import { HorizontalScrollHint } from 'components/Basic/HorizontalScrollHint/HorizontalScrollHint';
import { Webline } from 'components/Layout/Webline/Webline';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';
import { useMediaMin } from 'utils/ui/useMediaMin';

export const UspListTrack: FC = ({ children }) => {
    const { t } = useTranslation();
    const isScrollable = !useMediaMin('vl');

    return (
        <Webline className="px-0">
            <HorizontalScrollHint
                render={(scrollContainerRef) => (
                    <section
                        aria-label={t('Shopping benefits', { ns: 'accessibility' })}
                        ref={scrollContainerRef}
                        // The items contain no links or buttons, so only a focusable strip can be scrolled by keyboard.
                        tabIndex={isScrollable ? 0 : undefined}
                        className={twMergeCustom([
                            'hide-scrollbar grid snap-x snap-mandatory grid-flow-col gap-5 overflow-x-auto overflow-y-hidden overscroll-x-contain px-5',
                            'auto-cols-[60%] sm:auto-cols-[37%] md:auto-cols-[26%] lg:auto-cols-[20%]',
                            'vl:flex vl:justify-around',
                        ])}
                    >
                        {children}
                    </section>
                )}
            />
        </Webline>
    );
};
