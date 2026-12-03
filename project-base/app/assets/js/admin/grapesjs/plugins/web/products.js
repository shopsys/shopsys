import Tagify from '@yaireo/tagify';
import Translator from 'bazinga-translator';
import SinglePicker from 'framework/admin/components/SinglePicker';
import grapesjs from 'grapesjs';
import $ from 'jquery';
import { productsBlockIcon } from '../shared/blockIcons';

export default grapesjs.plugins.add('products', (editor, { pickerUrl }) => {
    const dataProduct = 'data-product';
    const dataProducts = 'data-products';
    const dataProductName = 'data-product-name';
    const dataProductsEvent = 'change:attributes:data-products';
    const unkonwnProductName = Translator.trans('unknown catalog number (product will not be displayed)');

    const createProductsView = (component, model) => {
        component.listenTo(model, dataProductsEvent, component.render);
    };

    const updateProductsModel = (element, productsCatnumString) => {
        element.empty();
        const components = element.components();

        if (productsCatnumString) {
            const splitProductCatnums = productsCatnumString.split(',').map(productCatnum => productCatnum.trim());

            const response = $.post({
                url: `${window.location.origin}/admin/product/names-by-catnums`,
                data: { catnums: splitProductCatnums },
                async: false,
            });

            const productNames = response.status === 200 ? response.responseJSON : undefined;

            for (const productCatnum of splitProductCatnums) {
                components.add('<div class="gjs-product"></div>').addAttributes({
                    [dataProduct]: productCatnum,
                    [dataProductName]: productNames[productCatnum] ? productNames[productCatnum] : unkonwnProductName,
                });
            }
        }
    };

    const renderProductsView = (element, model) => {
        if (!model.getAttributes()[dataProducts]) {
            element.appendChild(
                createDiv(Translator.trans('No products are set. Please add some in the component settings.')),
            );
        }
    };

    const updateProduct = parent => {
        if (parent.is('products')) {
            parent.addAttributes({
                [dataProducts]: parent
                    .components()
                    .map(component => component.getAttributes()[dataProduct])
                    .join(','),
            });
        }
    };

    const removeProduct = component => {
        const productCatnum = component.getAttributes()[dataProduct];
        const parent = component.parent();

        if (parent) {
            const products = parent.getAttributes()[dataProducts];

            if (products) {
                parent.addAttributes({
                    [dataProducts]: products
                        .split(',')
                        .filter(innerProduct => innerProduct !== productCatnum)
                        .join(','),
                });
            }
        }
    };

    const renderProductView = (element, model) => {
        const attributes = model.getAttributes();
        const productCatnum = attributes[dataProduct];
        const productName = attributes[dataProductName];

        if (productCatnum && productName) {
            const templateName =
                productName === unkonwnProductName ? 'grapejs-unknown-product-card' : 'grapejs-product-card';

            const card = createDiv(`
                <div style="position: relative; max-width: 100%;">
                    <div class="gjs-products-product-card-name"></div>
                    <img src="${window.location.origin}/public/admin/images/${templateName}.png" alt="${dataProductName}" style="max-width: 100%;"/>
                </div>
            `);
            card.querySelector('.gjs-products-product-card-name').append(
                productName.substring(0, 55),
                document.createElement('br'),
                productCatnum,
            );
            element.appendChild(card);
        }
    };

    const createDiv = content => {
        const div = document.createElement('div');
        div.innerHTML = content;
        return div;
    };

    editor.on('component:drag:end', ({ parent }) => updateProduct(parent));

    editor.Blocks.add('products', {
        id: 'products',
        category: 'basic-objects',
        media: productsBlockIcon,
        content: {
            type: 'products',
        },
    });

    editor.DomComponents.addType('product', {
        isComponent: element => element.classList?.contains('gjs-product'),
        model: {
            defaults: {
                copyable: false,
                droppable: false,
                draggable: 'div.gjs-products',
                attributes: {
                    class: 'gjs-product',
                    [dataProduct]: undefined,
                    [dataProductName]: undefined,
                },
            },
            removed() {
                removeProduct(this);
            },
        },
        view: {
            onRender: ({ el, model }) => renderProductView(el, model),
        },
    });

    editor.TraitManager.addType('tag-input', {
        templateInput: '',

        createInput({ trait }) {
            const el = document.createElement('div');
            el.innerHTML = '<input class="tag-input__input"/>';

            const tagInput = el.querySelector('.tag-input__input');

            el.tagify = new Tagify(tagInput, { dropdown: { caseSensitive: true } });

            el.tagify.addTags((trait.get('value') || '').split(','));

            const $pickerButton = $('<button type="button" class="btn btn-sm"></button>')
                .text(Translator.trans('Choose product'))
                .data('picker-title', Translator.trans('Choose product'))
                .data('picker-url', pickerUrl)
                .appendTo(el);

            new SinglePicker($pickerButton, catnum => el.tagify.addTags([catnum]));

            return el;
        },

        onEvent({ component, elInput }) {
            const values = elInput.tagify.value;

            component.addAttributes({
                [dataProducts]: values.map(item => item.value).join(','),
            });
        },

        onUpdate({ component, elInput }) {
            const values = component.getAttributes()[dataProducts];

            elInput.tagify.removeAllTags();
            if (values) {
                elInput.tagify.addTags(values.split(','));
            }
        },
    });

    editor.DomComponents.addType('products', {
        isComponent: element => element.classList?.contains('gjs-products'),
        model: {
            init() {
                updateProductsModel(this, this.getAttributes()[dataProducts]);

                this.on(dataProductsEvent, (element, products) => {
                    updateProductsModel(element, products);
                });
            },
            defaults: {
                droppable: (component, destination) => component.parent() === destination,
                attributes: {
                    class: 'gjs-products',
                },
                styles: `
                    .gjs-products { text-align: center; margin-block: 40px; }
                    .gjs-products .gjs-product { display: inline-block; width: 20%; margin: 1em; }
                    .gjs-products .gjs-product img { margin: 0; }
                    .gjs-products-product-card-name {text-align: center; position: absolute; width: 100%; font-size: 12px; padding: 0 10%; top: 63%;}
                `,
                traits: [
                    {
                        type: 'tag-input',
                        name: dataProducts,
                    },
                ],
            },
        },
        view: {
            init({ model }) {
                createProductsView(this, model);
            },
            onRender: ({ el, model }) => renderProductsView(el, model),
        },
    });
});
