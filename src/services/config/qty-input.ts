import { mergeConfig, type DeepPartial } from "./config";

const qtyInputSelectors = {
  default: '.js-qty-input',
  increment: '.js-increment-button',
  decrement: '.js-decrement-button',
  spinner: '.spinner-border',
  alert: (param: string): string => `#js-product-line-alert--${param}`,
  modal: '.modal-dialog .js-qty-input',
};

const qtyInputConfig = {
  selectors: qtyInputSelectors,
}

type QtyInputConfig = typeof qtyInputConfig;

let current: QtyInputConfig = qtyInputConfig;

export const configureQtyInput = (overrides: DeepPartial<QtyInputConfig>) => {
  current = mergeConfig(qtyInputConfig, overrides);
};

export const getQtyInputConfig = () => current;