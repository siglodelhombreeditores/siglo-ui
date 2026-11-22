import EventEmitter from 'events';
import { documento } from "./documento";
import { events } from "./event/events";
import type { Prestashop, PrestashopResponsive } from "../types/prestashop";

function init(): Prestashop {
  const prestashop = (window as unknown as { prestashop: Prestashop }).prestashop;
  if (!prestashop.on) {
    // Add all properties and methods from EventEmitter.prototype to prestashop
    Object.assign(prestashop, (EventEmitter as any).prototype);
  }
  return prestashop;
}

export const prestashop: Prestashop = init();

let responsiveUpdateEnabled = false;

export function enableResponsiveUpdate() {
  if (responsiveUpdateEnabled) return;
  responsiveUpdateEnabled = true;

  prestashopInitResponsive();

  documento.onReady(() => {
    if (getPrestashopResponsive().mobile) {
      prestashop.emit(events.responsiveUpdate, true);
    }
  })

  window.addEventListener('resize', () => {
    const responsive = prestashop.responsive!;

    const currentWidth = responsive.current_width;
    const minWidth = responsive.min_width;
    const screenWidth = window.innerWidth;
    const toggle = (currentWidth >= minWidth && screenWidth < minWidth)
      || (currentWidth < minWidth && screenWidth >= minWidth);

    responsive.current_width = screenWidth;
    responsive.mobile = responsive.current_width < responsive.min_width;
    if (toggle) {
      prestashop.emit(events.responsiveUpdate, responsive.mobile);
    }
  });
}

export function responsiveStyleToggler() {
  enableResponsiveUpdate();
  prestashop.on(events.responsiveUpdate, (mobile) => {
    const source: 'mobile' | 'desktop' = mobile ? 'desktop' : 'mobile';
    const target: 'mobile' | 'desktop' = mobile ? 'mobile' : 'desktop';
    document.querySelectorAll<HTMLElement>(`*[id^='_${source}_']`).forEach(sourceElement => {
      const targetId = sourceElement.id.replace(`_${source}_`, `_${target}_`);
      const targetElement = document.getElementById(targetId);
      if (targetElement) {
        while (sourceElement.firstChild) {
          targetElement.appendChild(sourceElement.firstChild);
        }
      }
    })
  });
}

const getPrestashopResponsive = (): PrestashopResponsive => prestashop.responsive || prestashopInitResponsive();

function prestashopInitResponsive(): PrestashopResponsive {
  const prestashopResponsive = prestashop.responsive;
  const current_width = window.innerWidth;
  const min_width = prestashopResponsive?.min_width || 768;
  return prestashop.responsive = { current_width, min_width, mobile: current_width < min_width }
}