import { Inter, Raleway } from 'next/font/google';

// Inter carries the text and the interface: 400 text and values, 600 navigation, actions, labels, product names and badges, 700 prices
const interFont = Inter({
    weight: ['400', '600', '700'],
    subsets: ['latin-ext', 'latin'],
    display: 'swap',
    fallback: [
        '-apple-system',
        'BlinkMacSystemFont',
        '"Segoe UI"',
        'Roboto',
        '"Helvetica Neue"',
        'Arial',
        'system-ui',
        'sans-serif',
    ],
});

// Raleway is the brand font for every heading and for buttons
const ralewayFont = Raleway({
    weight: ['600'],
    subsets: ['latin-ext', 'latin'],
    display: 'swap',
    fallback: [
        '-apple-system',
        'BlinkMacSystemFont',
        '"Segoe UI"',
        'Roboto',
        '"Helvetica Neue"',
        'Arial',
        'system-ui',
        'sans-serif',
    ],
});

export const Fonts = () => {
    return (
        <style global jsx>{`
            /* the font variables are set on the root, so font-default and font-secondary also work in portals */
            :root {
                --font-inter: ${interFont.style.fontFamily};
                --font-raleway: ${ralewayFont.style.fontFamily};
            }
            html {
                font-family: var(--font-inter);
            }
        `}</style>
    );
};
