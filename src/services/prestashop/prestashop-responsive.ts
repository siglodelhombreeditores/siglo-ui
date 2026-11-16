import { prestashop, type PrestashopResponsive } from "./prestashop";
import { events } from "../../constants";

function prestashopInitResponsive(): PrestashopResponsive {
  const prestashopResponsive = prestashop.responsive;
  const current_width = window.innerWidth;
  const min_width = prestashopResponsive?.min_width || 768;
  return prestashop.responsive = { current_width, min_width, mobile: current_width < min_width }
}

export function prestashopSubscribeResponsive() {
  prestashopInitResponsive();

  document.addEventListener('DOMContentLoaded', () => {
    if (getPrestashopResponsive().mobile) {
      triggerResponsiveUpdateEvent();
    }
  });

  window.addEventListener('resize', () => {
    const responsive = getPrestashopResponsive();

    const currentWidth = responsive.current_width;
    const minWidth = responsive.min_width;
    const screenWidth = window.innerWidth;
    const toggle = (currentWidth >= minWidth && screenWidth < minWidth)
      || (currentWidth < minWidth && screenWidth >= minWidth);

    responsive.current_width = screenWidth;
    responsive.mobile = responsive.current_width < responsive.min_width;
    if (toggle) {
      triggerResponsiveUpdateEvent();
    }
  });
}

function triggerResponsiveUpdateEvent() {
  prestashop.emit(events.responsiveUpdate, getPrestashopResponsive().mobile);
}

const getPrestashopResponsive = (): PrestashopResponsive => prestashop.responsive || prestashopInitResponsive();