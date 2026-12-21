import { getTextPartsByQuery } from 'utils/search/getTextPartsByQuery';
import { describe, expect, test } from 'vitest';

const getMarkedText = (text: string, query: string) =>
    getTextPartsByQuery(text, query)
        .map((part) => (part.isMatched ? `[${part.text}]` : part.text))
        .join('');

describe('getTextPartsByQuery', () => {
    test.each([
        ['a start of a word', 'Laser printers', 'print', 'Laser [print]ers'],
        ['only starts of words', 'Personal Computers & accessories', 'c', 'Personal [C]omputers & accessories'],
        ['every occurrence', 'Canon PIXMA for Canon', 'canon', '[Canon] PIXMA for [Canon]'],
        ['text without accents', 'Tiskárny a tonery', 'tiskarny', '[Tiskárny] a tonery'],
        ['text by a query with accents', 'Tiskarny', 'tiskárny', '[Tiskarny]'],
        ['decomposed accents', 'Tiska\u0301rny a tonery', 'tiskárny ton', '[Tiskárny] a [ton]ery'],
        ['each word of the query in any order', 'Canon color printer', 'printer canon', '[Canon] color [printer]'],
        ['the longest of overlapping words', 'Color printer', 'print printer', 'Color [printer]'],
        ['words joined by punctuation', 'OKI MC861-cdxn+ (01318206)', 'mc861-cdxn+', 'OKI [MC861]-[cdxn]+ (01318206)'],
    ])('matches %s', (_, text, query, expectedText) => {
        expect(getMarkedText(text, query)).toBe(expectedText);
    });

    test.each([
        ['an empty query', ''],
        ['a query of spaces', '  '],
        ['a query of special characters', '.*(['],
        ['a query that is not in the text', 'canon'],
    ])('keeps the text in one part for %s', (_, query) => {
        expect(getTextPartsByQuery('Color printer', query)).toEqual([{ text: 'Color printer', isMatched: false }]);
    });
});
