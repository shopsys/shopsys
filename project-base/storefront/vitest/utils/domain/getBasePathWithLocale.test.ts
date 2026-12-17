import { GetServerSidePropsContext } from 'next';
import { DEFAULT_LOCALE, getBasePathWithLocale } from 'utils/domain/domainUtils';
import { describe, expect, it } from 'vitest';

const getContextWithLocale = (locale: string) => ({ locale }) as GetServerSidePropsContext;

describe('getBasePathWithLocale tests', () => {
    it('keeps a path with a leading slash on the default locale', () => {
        expect(getBasePathWithLocale('/tv-audio', getContextWithLocale(DEFAULT_LOCALE))).toBe('/tv-audio');
    });

    it('prefixes the path with a non-default locale', () => {
        expect(getBasePathWithLocale('/televizia-audio', getContextWithLocale('sk'))).toBe('/sk/televizia-audio');
    });

    it('returns a root-relative path for a slug that looks like an absolute URL', () => {
        expect(getBasePathWithLocale('http:/evil.example', getContextWithLocale(DEFAULT_LOCALE))).toBe(
            '/http:/evil.example',
        );
    });
});
