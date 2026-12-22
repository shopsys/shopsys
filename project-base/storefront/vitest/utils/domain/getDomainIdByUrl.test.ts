import { getDomainIdByUrl } from 'utils/domain/domainConfig';
import { describe, expect, test } from 'vitest';
import { defaultTestConfig } from 'vitest/helpers/mockPublicConfig';

describe('getDomainIdByUrl', () => {
    test('returns the ID of the configured domain', () => {
        const secondDomain = defaultTestConfig.domains[1];

        expect(getDomainIdByUrl(secondDomain.url)).toBe(secondDomain.domainId);
    });

    test('throws for a URL that is not among the configured domains', () => {
        expect(() => getDomainIdByUrl('https://unknown.example.com/')).toThrow('https://unknown.example.com/');
    });
});
