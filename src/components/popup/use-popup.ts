import Cookies from 'js-cookie'
import { Popup } from "./popup";

export function usePopup(selector: string = '#siglo-popup') {
  const popupElement = document.querySelector<HTMLElement>(selector);
  if (shouldShowPopup(popupElement)) {
    new Popup(popupElement).show();
  }
}

function shouldShowPopup(popupElement: HTMLElement|null): popupElement is HTMLElement {
  let show = false;
  if (popupElement) {
    const popupName = popupElement.dataset.name ?? '';
    const popupCookie = popupElement.dataset.cookie ?? '';
    show = !(popupElement.dataset.cookieEnabled === '1')
    if (!show && Cookies.get(popupName) !== popupCookie) {
      Cookies.set(popupName, popupCookie);
      show = true
    }
    // comparamos fecha por si smarty cache no se ha actualizado
    const popupEndDate = popupElement.dataset.endDate ?? null;
    show = show && popupEndDate ? new Date(popupEndDate).getTime() >= new Date().getTime() : false
  }
  return show
}