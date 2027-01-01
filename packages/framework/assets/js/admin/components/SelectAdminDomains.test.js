/**
 * @jest-environment jsdom
 */

import SelectAdminDomains from './SelectAdminDomains';

afterEach(() => {
    document.body.innerHTML = '';
});

test('select all completes a partial selection and clears only its own domain group', () => {
    document.body.innerHTML = `
        <div class="js-domains-select">
            <input type="checkbox" class="js-domains-select-all-checkbox">
            <input type="checkbox" checked>
            <input type="checkbox" checked>
        </div>
        <div class="js-domains-select">
            <input type="checkbox" class="js-domains-select-all-checkbox">
            <input type="checkbox" checked>
            <input type="checkbox">
        </div>
    `;
    SelectAdminDomains.init();
    const [all, first, second, otherAll, otherFirst, otherSecond] = document.querySelectorAll('input');
    expect(all.checked).toBe(true);
    expect(otherAll.indeterminate).toBe(true);

    first.click();
    expect(all.indeterminate).toBe(true);

    all.click();
    expect(first.checked).toBe(true);
    expect(second.checked).toBe(true);
    expect(all.indeterminate).toBe(false);

    all.click();
    expect(first.checked).toBe(false);
    expect(second.checked).toBe(false);
    expect(otherFirst.checked).toBe(true);
    expect(otherSecond.checked).toBe(false);
});
