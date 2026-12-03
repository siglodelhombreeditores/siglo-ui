import { type DeepPartial, mergeConfig } from "./config";

const addToCartToken = 'product-add-to-cart';
const productSelectors = {
  actions: '.product-actions, .js-product-actions',
  additionalInfos: '.page-product .product-additional-info',
  addToCart: `.${addToCartToken}`,
  addToCartButtonAction: '[data-button-action="add-to-cart"]',
  addToCartToken,
  customization: '.page-product .product-customization',
  details: '#product-details, .js-product-details',
  discounts: '.page-product .product-discounts',
  flags: '.page-product .product-flags',
  imageContainer: '.page-product .images-container',
  inputCustomization: '.product-actions input[name="id_customization"], .js-product-actions .js-product-customization-id',
  miniature: '.product-miniature',
  minimalQuantity: '.product-minimal-quantity, .js-product-minimal-quantity',
  prices: '.page-product .product-prices',
  quantityWanted: '#quantity_wanted',
  quickviewLink: '.quick-view-link',
  variantsUpdate: '.page-product .product-variants',
};

const productConfig = {
  selectors: productSelectors,
}

type ProductConfig = typeof productConfig;

let current: ProductConfig = productConfig;

export const configureProduct = (overrides: DeepPartial<ProductConfig>) => {
  current = mergeConfig(productConfig, overrides);
};

export const getProductConfig = () => current;
export const getProductSelectors = () => current.selectors;