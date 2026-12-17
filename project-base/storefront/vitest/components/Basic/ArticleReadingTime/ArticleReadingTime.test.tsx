import { render, screen } from '@testing-library/react';
import { ArticleReadingTime } from 'components/Basic/ArticleReadingTime/ArticleReadingTime';
import { describe, expect, test, vi } from 'vitest';

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        t: (key: string, query?: { count: number }) => key.replace('{{ count }}', String(query?.count)),
    }),
}));

describe('ArticleReadingTime', () => {
    test('renders the reading time in minutes', () => {
        render(<ArticleReadingTime readingTime={5} />);

        expect(screen.getByText('5 min read')).toBeInTheDocument();
    });

    test('renders the reading time without the clock icon when the icon is hidden', () => {
        const { container } = render(<ArticleReadingTime hasIcon={false} readingTime={5} />);

        expect(screen.getByText('5 min read')).toBeInTheDocument();
        expect(container.querySelector('svg')).toBeNull();
    });

    test('renders nothing when the article has no reading time', () => {
        const { container } = render(<ArticleReadingTime readingTime={0} />);

        expect(container).toBeEmptyDOMElement();
    });
});
