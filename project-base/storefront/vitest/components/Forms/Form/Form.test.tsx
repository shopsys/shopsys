import { Form } from 'components/Forms/Form/Form';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';

describe('Form', () => {
    test('does not put its values into the URL when submitted before the scripts load', () => {
        const page = document.createElement('div');
        page.innerHTML = renderToString(<Form formName="test-form" />);

        expect(page.querySelector('form')?.method).toBe('post');
    });
});
