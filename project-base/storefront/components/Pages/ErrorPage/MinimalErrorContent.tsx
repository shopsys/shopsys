import { EmptyState } from 'components/Basic/EmptyState/EmptyState';
import { SignpostIcon } from 'components/Basic/Icon/SignpostIcon';
import { WarningIcon } from 'components/Basic/Icon/WarningIcon';
import { getButtonClassName } from 'components/Forms/Button/buttonUtils';
import Head from 'next/head';
import { twMergeCustom } from 'utils/twMerge';

/**
 * Minimal, self-contained error page component.
 * No context providers, no translations, no layouts - just basic rendering.
 * This ensures the error page can ALWAYS render, even when the app is completely broken.
 *
 * Uses Tailwind classes (compiled at build time, always available).
 */

type MinimalErrorContentProps = {
    statusCode: number;
    err?: string;
    showDebugInfo?: boolean;
};

const formatErrorForDisplay = (err: string): string => {
    try {
        const parsed = JSON.parse(err);
        return JSON.stringify(parsed, null, 2);
    } catch {
        return err;
    }
};

export const MinimalErrorContent: FC<MinimalErrorContentProps> = ({ statusCode, err, showDebugInfo }) => {
    const is404 = statusCode === 404;
    const formattedError = err ? formatErrorForDisplay(err) : undefined;
    const shouldShowDebugInfo = showDebugInfo && process.env.NODE_ENV !== 'production';

    return (
        <>
            <Head>
                <title>{is404 ? 'Page Not Found' : 'Server Error'}</title>
            </Head>

            <div className="bg-background-default flex min-h-screen items-center justify-center">
                <div className="mx-auto w-full max-w-5xl px-5">
                    <EmptyState
                        description={
                            is404 ? 'The address may be wrong or the page has moved.' : 'Please try again in a moment.'
                        }
                        icon={is404 ? SignpostIcon : WarningIcon}
                        size="page"
                        title={is404 ? 'Page not found' : 'Something went wrong'}
                    >
                        <a
                            href="/"
                            className={twMergeCustom(getButtonClassName('primary', 'medium', false), 'no-underline')}
                        >
                            Go to the home page
                        </a>

                        {shouldShowDebugInfo && formattedError && (
                            <div
                                className={twMergeCustom(
                                    'rounded-card border-border-default bg-background-more w-full border p-4 text-left',
                                    'text-text-less font-mono text-xs break-all whitespace-pre-wrap',
                                )}
                            >
                                <p className="text-text-less mb-2 text-xs font-semibold">Debug information</p>
                                {formattedError}
                            </div>
                        )}
                    </EmptyState>
                </div>
            </div>
        </>
    );
};
