import { type DeepPartial, mergeConfig } from "./config";

const conditionsSelector = '.js-conditions-to-approve';
const confirmationSelector = '#payment-confirmation button, .js-payment-confirmation';
const currentStepToken = 'js-current-step';
const deliveryFormSelector = '#js-deliver';
const checkoutSelectors = {
  actionsButtons: '.js-back, .js-edit-addresses, .js-edit-shipping',
  additionalInformaton: '.js-additional-information',
  cartPaymentStepRefresh: '.js-cart-payment-step-refresh',
  conditions: conditionsSelector,
  conditionsAlert: '.js-alert-payment-conditions',
  conditionsCheckboxes: `${conditionsSelector} input[type="checkbox"]`,
  confirmation: confirmationSelector,
  confimationButton: `${confirmationSelector} button`,
  currentStep: `.${currentStepToken}`,
  currentStepToken,
  deliveryForm: deliveryFormSelector,
  deliveryFormInput: `${deliveryFormSelector} input.js-update-delivery-form`,
  deliveryOption: '.js-delivery-option',
  inputPaymentOption: 'input[name="payment-option"]',
  optionsForm: '.js-payment-option-form',
  paymentBinary: '.payment-binary, .js-payment-binary',
  paymentOption: '.js-payment-option',
  step: '.checkout-step',
  stepTitle: '.js-step-title',
  summary: '#js-checkout-summary',
  termsCheckbox: '.js-conditions-to-approve input[name="conditions_to_approve[terms-and-conditions]"]',
  stepsProgress: {
    stepDesktop: '.js-step-item',
    stepMobile: '.checkout__steps__step',
    stepMobileShown: '.checkout__steps__step:not(.d-none)',
    progressRing: '.progress-ring',
    progressRingCircle: '.progress-ring__circle',
    progressRingText: '.progress-ring text',
  },
}

const checkoutConfig = {
  selectors: checkoutSelectors,
}

type CheckoutConfig = typeof checkoutConfig;

let current: CheckoutConfig = checkoutConfig;

export const configureCheckout = (overrides: DeepPartial<CheckoutConfig>) => {
  current = mergeConfig(checkoutConfig, overrides);
};

export const getCheckoutConfig = () => current;
export const getCheckoutSelectors = () => current.selectors;