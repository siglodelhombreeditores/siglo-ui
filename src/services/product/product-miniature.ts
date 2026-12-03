import { documento } from "../../components/documento";
import { getProductConfig } from "../config/product";

const productMiniatureClickHandlers: Array<(event: MouseEvent, miniature: HTMLDivElement) => void> = [];

export function productMiniatureClickHandler(handler: (event: MouseEvent, miniature: HTMLDivElement) => void) {
  if (!productMiniatureClickHandlers.length) {
    documento.onClosest<'click', HTMLDivElement>('click', getProductConfig().selectors.miniature, (event, miniature) => {
      for (const h of productMiniatureClickHandlers) {
        h(event, miniature);
      }
    });
  }
  productMiniatureClickHandlers.push(handler);
}

export function getProductMiniatureIds(miniature?: HTMLElement|null): {idProduct: string, idProductAttribute: string}|null {
  const idProduct = miniature ? miniature.dataset.idProduct : null;
  const idProductAttribute = miniature ? miniature.dataset.idProductAttribute : '0';
  return idProduct ? {idProduct, idProductAttribute: idProductAttribute || '0'} : null;
}