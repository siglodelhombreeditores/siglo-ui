import { type DeepPartial, mergeConfig } from "./config";

const addToCartToken = 'product-add-to-cart';
const productSelectors = {
  addToCart: `.${addToCartToken}`,
  addToCartButtonAction: '[data-button-action="add-to-cart"]',
  addToCartToken,
  miniature: '.product-miniature',
  minimalQuantity: '.product-minimal-quantity, .js-product-minimal-quantity',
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