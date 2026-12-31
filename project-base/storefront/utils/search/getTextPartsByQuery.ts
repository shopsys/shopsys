export type TextPart = {
    text: string;
    isMatched: boolean;
};

const WORD_START = '(?<![\\p{L}\\p{N}])';

// Every character stays one character long, so a position in the simplified text is valid in the original one.
const simplifyCharacter = (character: string): string => {
    const [baseCharacter] = character.normalize('NFD');
    const lowerCaseCharacter = baseCharacter.toLowerCase();

    return lowerCaseCharacter.length === character.length ? lowerCaseCharacter : character;
};

const simplify = (value: string): string => Array.from(value.normalize('NFC'), simplifyCharacter).join('');

/**
 * Splits the text to the parts that match the words of the query and the parts between them. Letter case and accents
 * do not matter. Only starts of words match, otherwise a short query would match all over the text.
 *
 * E.g. "Tiskárny a tonery" for "tisk ton" gives "[Tisk]árny a [ton]ery".
 */
export const getTextPartsByQuery = (text: string, query: string): TextPart[] => {
    const words = simplify(query).match(/[\p{L}\p{N}]+/gu);

    if (!words) {
        return [{ text, isMatched: false }];
    }

    const originalText = text.normalize('NFC');
    // the longest word goes first, so "print" does not take the place of "printer"
    const wordsPattern = words.sort((firstWord, secondWord) => secondWord.length - firstWord.length).join('|');
    const parts: TextPart[] = [];
    let lastIndex = 0;

    for (const match of simplify(originalText).matchAll(new RegExp(`${WORD_START}(?:${wordsPattern})`, 'gu'))) {
        parts.push({ text: originalText.slice(lastIndex, match.index), isMatched: false });
        lastIndex = match.index + match[0].length;
        parts.push({ text: originalText.slice(match.index, lastIndex), isMatched: true });
    }

    parts.push({ text: originalText.slice(lastIndex), isMatched: false });

    return parts.filter((part) => part.text);
};
