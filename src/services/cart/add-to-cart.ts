import { loadingMain } from "../../components/loading/loading-main";
import { documento } from "../../components/documento";
import { getQtyInputsInvalid } from "./cart-qty";
import { getProductConfig } from "../config/product";
import { events, eventTypes } from "../event/events";
import { eventTargetClosest } from "../event/event";
import { ajax } from "../fetch/ajax";
import { normalizeForm } from "../form";
import { errorToHandleErrorResp, prestashop } from "../prestashop";
import { getSiglo } from "../siglo";
import type { AddToCartArgs } from "../../types/cart";

export function bindAddToCartButton() {
  documento.onClosest('click', getProductConfig().selectors.addToCartButtonAction, addToCartHandler)
}

function addToCartHandler(event: MouseEvent, button: HTMLButtonElement) {
  event.preventDefault();
  const miniature = eventTargetClosest(event.target, getProductConfig().selectors.miniature);

  if (miniature) {
    void postAddToCart({idProduct: miniature.dataset.idProduct, context: 'miniature', trigger: button});
  } else {
    void productDetailAddToCartHandler(button);
  }
}

export function productDetailAddToCartHandler(button: HTMLButtonElement) {
  const form = button.form;
  if (form) {
    const inputsInvalid = getQtyInputsInvalid(form.querySelectorAll<HTMLInputElement>('input[min]'));
    if (inputsInvalid.length) {
      inputsInvalid.forEach(inputInvalid => onInvalidQuantity(inputInvalid))
    } else {
      const {id_product, qty} = normalizeForm<{id_product: null|string, qty: string}>(
        form, ['id_product', 'qty'], {'id_product': null, 'qty': '1'}
      );
      button.disabled = true;
      postAddToCart({idProduct: id_product, qty, trigger: button}).finally(() =>
        button.disabled = false
      )
    }
  }
}

/**
 * based on themes/_core/js/cart.js $body.on('click', '[data-button-action="add-to-cart"]', (event) => {
 * enviar request agregar producto a carrito
 */
export async function postAddToCart({ idProduct, qty, context, trigger }: AddToCartArgs) {
  if (!idProduct) return;

  const customer = getSiglo().customer;
  const token = customer ? customer.authenticatedStaticToken : prestashop.static_token;

  // product detail/quickview: token=de96ffd299c91b5b60a56c43c58896dc&id_product=175946&id_customization=0&qty=1&add=1&action=update
  const query = `token=${token}&id_product=${idProduct}&qty=${qty || 1}${context ? `&context=${context}` : ''}&add=1&action=update`;

  loadingMain.show();

  try {
    const resp: any = await ajax.post(prestashop.urls.pages.cart, query);
    if (!resp.hasError) {
      prestashop.emit(events.updateCart, {
        reason: {
          idProduct: resp.id_product,
          idProductAttribute: resp.id_product_attribute,
          idCustomization: resp.id_customization,
          linkAction: 'add-to-cart',
          cart: resp.cart,
        },
        resp,
        trigger
      });
    } else {
      prestashop.emit(events.handleError, {
        eventType: resp.eventType || eventTypes.addProductToCart,
        resp,
      });
    }
  } catch (e) {
    prestashop.emit(events.handleError, {
      eventType: eventTypes.addProductToCart,
      resp: errorToHandleErrorResp(e),
    })
  }
}

/**
 * based on themes/_core/js/cart.js
 * TODO actualmente plantilla no tiene donde mostrar, validar con un producto que tenga minimal quantity si muestra modal
 */
const onInvalidQuantity = (input: HTMLInputElement) => {
  const { selectors } = getProductConfig();
  const parentElement = input.closest(selectors.addToCart);
  const minimalQuantityElement = parentElement?.querySelector(selectors.minimalQuantity);
  if (minimalQuantityElement) {
    minimalQuantityElement.classList.add('error');
  }
  const labelElement = input.parentElement?.querySelector('label');
  if (labelElement) {
    labelElement.classList.add('error');
  }
};