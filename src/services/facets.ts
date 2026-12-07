/**
 * basado en themes/_core/js/facets.js
 */
import { loadingMain } from "../components/loading/loading-main";
import { RangeSlider } from "../components/range-slider";
import { Request } from "./fetch/request";
import { replaceSelectorWith } from "./element/element";
import { eventTargetClosest } from "./event/event";
import { events } from "./event/events";
import { prestashop } from "./prestashop";
import type { FacetRequestResponse } from "../types/facets";

let currentRequest: Request|null = null;

export async function fetchResults(url?: HTMLElement|string): Promise<FacetRequestResponse|null> {
  let trigger: HTMLElement|null = null;
  let requestUrl: string|null|undefined;
  if (url instanceof HTMLElement) {
    trigger = url;
    requestUrl = trigger instanceof HTMLAnchorElement ? trigger.href : getDataSearchUrl(trigger);
  } else {
    requestUrl = url || window.location.href;
  }
  if (!requestUrl) return null;
  loadingMain.show();
  const data = await requestResults(requestUrl);
  if (data) {
    updateProductListDom(data);
    prestashop.emit(events.updatedProductList, { data, trigger })
    RangeSlider.createFacets();
    window.history.pushState(data, document.title, data.current_url);
  }
  loadingMain.hide();
  return data;
}

export function fetchResultsOnSearchLinkClick(e: UIEvent, onResultFetched?: (data: FacetRequestResponse, searchLink: HTMLAnchorElement) => void) {
  const searchLink = eventTargetClosest<HTMLAnchorElement>(e.target, '.js-search-link');
  if (searchLink) {
    e.preventDefault();
    fetchResults(searchLink).then(data => {
      if (data) {
        onResultFetched?.(data, searchLink)
      }
    });
  }
}

export const listenDocumentClicks = (onResultFetched?: (data: FacetRequestResponse, searchLink: HTMLAnchorElement) => void) =>
  document.addEventListener('click', e => fetchResultsOnSearchLinkClick(e, onResultFetched));

export const isSearchLinkPagination = (searchLink?: HTMLElement|null) => searchLink && searchLink.matches('.pagination .js-search-link');

export const isLoadMoreFacetsElement = (element?: HTMLElement|null) => element && element.matches('.js-load-facets-link');

export async function requestResults(url: string): Promise<FacetRequestResponse|null> {
  currentRequest?.abort();

  // We need to add a parameter to the URL
  // to make it different from the one we're on,
  // otherwise when you do "duplicate tab" under chrome
  // it mixes up the cache between the AJAX request (that
  // returns JSON) and the non-AJAX request (that returns
  // HTML) and you just get a mess of JSON on the duplicated tab.
  const separator = url.indexOf('?') >= 0 ? '&' : '?';
  const slightlyDifferentURL = `${url + separator}from-xhr`;

  currentRequest = new Request();

  try {
    return currentRequest.get<FacetRequestResponse>(slightlyDifferentURL);
  } catch (e) {
    // prestashop.emit(events.handleError, {resp: e})
    return null;
  } finally {
    currentRequest = null
  }
}

export function updateProductListDom(data: FacetRequestResponse) {
  replaceSelectorWith('#search-filters', data.rendered_facets);
  replaceSelectorWith('#js-active-search-filters', data.rendered_active_filters);
  replaceSelectorWith('#js-product-list-top', data.rendered_products_top);
  replaceSelectorWith('#js-product-list', data.rendered_products);
  replaceSelectorWith('#js-product-list-bottom', data.rendered_products_bottom);
  if (data.rendered_products_header) {
    replaceSelectorWith('#js-product-list-header', data.rendered_products_header);
  }
}

export function getDataSearchUrl(element: HTMLElement): string|null|undefined {
  if (element.dataset.searchUrl !== undefined) {
    return element.dataset.searchUrl;
  }
  return element.parentNode instanceof HTMLElement ? element.parentNode.dataset.searchUrl : null;
}