import { getProductConfig, getProductSelectors } from "../config/product";
import { normalizeFormArray, replaceFormInputValue, serializeForm } from "../form";
import { elementCreate } from "../element/element-create";
import { events, eventTypes } from "../event/events";
import { Request } from "../fetch/request";
import { prestashop } from "../prestashop";
import { getRequestParameter } from "../window";
import type { FormDataItem } from "../../types/form";
import type { UpdateProductResponse } from "../../types/product";
import { replaceSelectorWith, stringToNodeArray } from "../element/element";
import { getCartSelectors } from "../config/cart";


// Used to be able to abort request if user modify something
let currentRequest: null|Request = null;
// Used to clearTimeout if user flood the product quantity input
let currentRequestDelayedId: null|number = null;
// Register form of first update
const firstFormData: FormDataItem[] = [];
// Check for popState event
let isOnPopStateEvent = false;
// Detect if the form has changed one time
let formChanged = false;

export function productDetailInit() {
  // Stocking first form information
  const actionsForm = findActionsForm()
  if (actionsForm) {
    normalizeFormArray(actionsForm).forEach(item => firstFormData.push(item));
  }

  // Refresh all the product content
  prestashop.on(events.updateProduct, ({event, eventType}) => {
    updateProduct(event, eventType, prestashop.urls.pages.product);
  });

  window.addEventListener('popstate', popstateHandler);
}

export function isProductDetailAddToCartButton(element?: HTMLElement|null): HTMLButtonElement|null {
  let productDetailAddToCartButton: HTMLButtonElement|null = null;
  if (element instanceof HTMLButtonElement && element.isConnected) {
    const miniature = element.closest(getProductConfig().selectors.miniature);
    if (!miniature) {
      productDetailAddToCartButton = element;
    }
  }
  return productDetailAddToCartButton;
}

/**
 * basedon themes/_core/js/product.js:updateProduct Update the product html
 */
function updateProduct(event?: Event, eventType?: string, updateUrl?: string|null) {
  // Can not get product ajax url
  if (!updateUrl) {
    showErrorNextToAddtoCartButton();
    return;
  }

  const form = findActionsForm();
  const quantityWantedInput = findActionsQuantityWanted();
  if (!form || !quantityWantedInput) {
    return;
  }

  const formSerialized = serializeForm(form);

  let preview = getRequestParameter('preview', '');
  if (preview) {
    preview = `&preview=${preview}`;
  }

  // New request only if new value
  if (event && event.type === 'keyup' && quantityWantedInput.value === quantityWantedInput.dataset.oldValue) {
    return;
  }
  quantityWantedInput.dataset.oldValue = quantityWantedInput.value;

  if (currentRequestDelayedId) {
    clearTimeout(currentRequestDelayedId);
  }

  // Most updates needs to occur (almost) instantly, but some cases (like keyboard actions) we need delay update bit more
  let updateDelay = 30;

  if (eventType === eventTypes.updatedProductQuantity) {
    updateDelay = 750;
  }


  currentRequestDelayedId = window.setTimeout(async () => {
    if (formSerialized === '') {
      return;
    }
    currentRequest?.abort();
    currentRequest = new Request();

    try {
      const data = await currentRequest.post<UpdateProductResponse>(updateUrl + (updateUrl.indexOf('?') === -1 ? '?' : '&') + formSerialized + preview, {
        quickview: document.querySelector('.modal.quickview.in') ? 1 : 0,
        ajax: 1,
        action: 'refresh',
        quantity_wanted: eventType === eventTypes.updatedProductCombination
          ? quantityWantedInput.getAttribute('min')
          : quantityWantedInput.value,
      });
      updateProductResponseHandler(data, form, quantityWantedInput, eventType);
    } finally {
      currentRequest = null;
      currentRequestDelayedId = null;
    }
  }, updateDelay);
}

function updateProductResponseHandler(
  data: UpdateProductResponse, form: HTMLFormElement, quantityWantedInput: HTMLInputElement, eventType?: string
) {
  const productSelectors = getProductSelectors();
  // Avoid image to blink each time we modify the product quantity
  // Can not compare directly cause of HTML comments in data.
  const tmpImagesContainer = document.createElement('div');
  tmpImagesContainer.innerHTML = data.product_cover_thumbnails;
  // Used to avoid image blinking if same image = epileptic friendly
  const imageContainer = document.querySelector(productSelectors.imageContainer);
  const newImageContainer = tmpImagesContainer.querySelector(productSelectors.imageContainer);
  if (imageContainer && newImageContainer && imageContainer.innerHTML !== newImageContainer.innerHTML) {
    replaceSelectorWith(productSelectors.imageContainer, data.product_cover_thumbnails);
  }

  // Replace other elements
  replaceSelectorWith(productSelectors.prices, data.product_prices);
  replaceSelectorWith(productSelectors.customization, data.product_customization);

  // refill customizationId input value when updating quantity or combination
  if ((eventType === eventTypes.updatedProductQuantity || eventType === eventTypes.updatedProductCombination) && data.id_customization) {
    const inputCustomizationCart = document.querySelector<HTMLInputElement>(getCartSelectors().productCustomizationId);
    if (inputCustomizationCart) {
      inputCustomizationCart.value = data.id_customization + '';
    }
  } else {
    const inputCustomization = document.querySelector<HTMLInputElement>(productSelectors.inputCustomization);
    if (inputCustomization) {
      inputCustomization.value = '0';
    }
  }

  replaceSelectorWith(productSelectors.variantsUpdate, data.product_variants);
  replaceSelectorWith(productSelectors.discounts, data.product_discounts);
  replaceSelectorWith(productSelectors.additionalInfos, data.product_additional_info);
  replaceSelectorWith(productSelectors.details, data.product_details);
  replaceSelectorWith(productSelectors.flags, data.product_flags);

  replaceAddToCartSections(data);
  let minimalProductQuantity: number|string = parseInt(data.product_minimal_quantity, 10);

  document.dispatchEvent(new Event('updateRating'));

  // Prevent quantity input from blinking with classic theme.
  if (!isNaN(minimalProductQuantity) && eventType !== eventTypes.updatedProductQuantity) {
    minimalProductQuantity = minimalProductQuantity + '';
    quantityWantedInput.setAttribute('min', minimalProductQuantity);
    quantityWantedInput.value = minimalProductQuantity;
  }

  prestashop.emit(events.updatedProduct, data, normalizeFormArray(form));
}

/**
 * basedon themes/_core/js/product.js:replaceAddToCartSections
 * Replace all "add to cart" sections but the quantity input in order to keep quantity field intact i.e.
 */
function replaceAddToCartSections(data: UpdateProductResponse) {
  const productSelectors = getProductSelectors();

  let dataAddToCart: HTMLElement|null = null;

  stringToNodeArray(data.product_add_to_cart).forEach(element => {
    if (!dataAddToCart && element.classList.contains(productSelectors.addToCartToken)) {
      dataAddToCart = element;
    }
  })

  const addToCart = document.querySelector<HTMLElement>(productSelectors.addToCart);

  if (!dataAddToCart || !addToCart) {
    showErrorNextToAddtoCartButton();
    return;
  }

  replaceAddToCartSection(dataAddToCart, addToCart, '.add');
  replaceAddToCartSection(dataAddToCart, addToCart, '#product-availability');
  replaceAddToCartSection(dataAddToCart, addToCart, '.product-minimal-quantity');
}

/**
 * basedon themes/_core/js/product.js:replaceAddToCartSection
 * Find DOM elements and replace their content
 */
function replaceAddToCartSection(addToCartSnippet: HTMLElement, targetParent: HTMLElement, targetSelector: string) {
  const destinationObject = targetParent.querySelector(targetSelector);
  let replace = null;
  if (destinationObject) {
    replace = addToCartSnippet.querySelector(targetSelector);
    if (replace) {
      destinationObject.replaceWith(replace);
    } else {
      destinationObject.innerHTML = '';
    }
  }
}

const findActionsForm = (): HTMLFormElement|null|undefined =>
  document.querySelector(getProductSelectors().actions)?.querySelector<HTMLFormElement>('form');

const findActionsQuantityWanted = (): HTMLInputElement|null|undefined =>
  document.querySelector(getProductSelectors().actions)?.querySelector<HTMLInputElement>(getProductSelectors().quantityWanted);



function showErrorNextToAddtoCartButton(errorMessage: string = '') {
  Array.from(document.querySelectorAll(
    ".quickview #product-availability, "
    + ".page-product:not(.modal-open) .row #product-availability, "
    + ".page-product:not(.modal-open) .product-container #product-availability"
  )).forEach(el => {
    const newElement = elementCreate(
      `div#product-availability.alert.alert-danger.ajax-error[role="alert"]:contains(${errorMessage})`
    )
    el.replaceWith(newElement);
  });
}


function popstateHandler (event: PopStateEvent) {
  isOnPopStateEvent = true;

  if ((!event.state || (event.state && event.state.form && event.state.form.length === 0)) && !formChanged) {
    return;
  }
  const form = findActionsForm();


  if (event.state && event.state.form) {
    event.state.form.forEach((pair: FormDataItem) => replaceFormInputValue(form, pair.name, pair.value))
  } else {
    firstFormData.forEach(pair => replaceFormInputValue(form, pair.name, pair.value))
  }

  prestashop.emit(events.updateProduct, {
    eventType: eventTypes.updatedProductCombination,
    event,
    // Following variables are not used anymore, but kept for backward compatibility
    resp: {},
    reason: {
      productUrl: prestashop.urls.pages.product || '',
    },
  });
}