import SinglePicker from 'framework/admin/components/SinglePicker';
import grapesjs from 'grapesjs';
import './products';

jest.mock('grapesjs', () => ({ plugins: { add: jest.fn() } }));
jest.mock('framework/admin/components/SinglePicker', () => jest.fn(), { virtual: true });
jest.mock('bazinga-translator', () => ({ trans: message => message }));

test('catalog selection extends the existing list and survives reselecting the component', () => {
    const editor = {
        on: jest.fn(),
        Blocks: { add: jest.fn() },
        DomComponents: { addType: jest.fn() },
        TraitManager: { addType: jest.fn() },
    };
    const registerProducts = grapesjs.plugins.add.mock.calls[0][1];
    registerProducts(editor, { pickerUrl: '/picker/__js_instance_id__' });
    const trait = editor.TraitManager.addType.mock.calls[0][1];
    const elInput = trait.createInput({ trait: { get: () => 'ABC' } });
    const component = {
        getAttributes: () => ({ 'data-products': 'ABC,abc,00123' }),
        addAttributes: jest.fn(),
    };

    const select = SinglePicker.mock.calls[0][1];
    select('abc');
    select('00123');
    select('00123');
    trait.onEvent({ component, elInput });
    expect(component.addAttributes).toHaveBeenLastCalledWith({ 'data-products': 'ABC,abc,00123' });

    trait.onUpdate.call({}, { component, elInput });
    trait.onEvent.call({}, { component, elInput });
    expect(component.addAttributes).toHaveBeenLastCalledWith({ 'data-products': 'ABC,abc,00123' });
});
