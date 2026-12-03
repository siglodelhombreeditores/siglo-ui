import { documento } from "../../components/documento";
import { events, eventTypes } from "../event/events";
import { ajax } from "../fetch/ajax";
import { errorToHandleErrorResp, prestashop } from "../prestashop";
import { getProductConfig } from "../config/product";

let quickviewClickBinded = false;
const quickviewClickHandlers: Array<(idProduct: string, idProductAttribute: string|undefined) => void> = [];

export function bindQuickviewClick(handler: (idProduct: string, idProductAttribute: string|undefined) => void) {
  quickviewClickHandlers.push(handler);
  if (!quickviewClickBinded) {
    quickviewClickBinded = true;
    const { selectors } = getProductConfig();
    documento.onClosest('click', selectors.quickviewLink, (e, button) => {
      const productMiniature = button.closest<HTMLElement>(selectors.miniature);
      if (productMiniature) {
        const idProduct = productMiniature.dataset.idProduct;
        const idProductAttribute = productMiniature.dataset.idProductAttribute;
        if (idProduct) {
          e.preventDefault();
          for (const h of quickviewClickHandlers) {
            h(idProduct, idProductAttribute);
          }
        }
      }
    })
  }
}

export async function fetchQuickviewContent(idProduct: number|string, idProductAttribute: number|string = 0): Promise<string> {
  try {
    const response = await ajax
      .abortPreviousRequest()
      .post(prestashop.urls.pages.product, {
        action: 'quickview',
        id_product: idProduct,
        id_product_attribute: idProductAttribute
      });
    return response.quickview_html || '';
  } catch (resp) {
    prestashop.emit(events.handleError, {
      eventType: eventTypes.clickQuickView,
      resp: errorToHandleErrorResp(resp),
    });
    throw resp;
  }
}