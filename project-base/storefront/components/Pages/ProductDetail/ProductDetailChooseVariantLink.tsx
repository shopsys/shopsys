import { PRODUCT_VARIANTS_ID } from 'components/Blocks/Product/productActionConstants';
import { getButtonClassName } from 'components/Forms/Button/buttonUtils';
import { type MouseEvent, type Ref } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';
import { scrollToProductVariants } from './scrollToProductVariants';

type ProductDetailChooseVariantLinkProps = {
    ref?: Ref<HTMLAnchorElement>;
};

const scrollToVariants = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
    }

    if (scrollToProductVariants()) {
        event.preventDefault();
    }
};

export const ProductDetailChooseVariantLink: FC<ProductDetailChooseVariantLinkProps> = ({ ref }) => {
    const { t } = useTranslation();

    return (
        <a
            href={`#${PRODUCT_VARIANTS_ID}`}
            ref={ref}
            className={twMergeCustom(
                getButtonClassName('primary', 'large', false, false),
                'w-full no-underline hover:no-underline sm:max-w-60',
            )}
            onClick={scrollToVariants}
        >
            {t('Choose a variant')}
        </a>
    );
};
