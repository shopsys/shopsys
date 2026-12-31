import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const STOREFRONT_ROOT = join(__dirname, '..', '..');

const getSourceFiles = (directory: string): string[] =>
    readdirSync(directory).flatMap((entry) => {
        const path = join(directory, entry);

        if (statSync(path).isDirectory()) {
            return getSourceFiles(path);
        }

        return path.endsWith('.tsx') || path.endsWith('.ts') ? [path] : [];
    });

/**
 * The Tailwind utility of a class: without its variants (`lg:hover:`, `group-hover/name:`, `[&>a]:`) and without
 * the `!` modifier.
 */
export const getUtility = (className: string) => className.split(':').at(-1)?.replace(/^!|!$/g, '') ?? '';

/**
 * Finds the class names that match the given rule in the source files of a storefront directory, by the file path.
 */
export const findClassNames = (
    directory: string,
    isMatchingClass: (className: string) => boolean,
): Record<string, string[]> =>
    Object.fromEntries(
        getSourceFiles(join(STOREFRONT_ROOT, directory))
            .map((path): [string, string[]] => [
                relative(STOREFRONT_ROOT, path),
                readFileSync(path, 'utf8')
                    .split(/[\s'"`{}(),]+/)
                    .filter(isMatchingClass),
            ])
            .filter(([, classNames]) => classNames.length > 0),
    );
