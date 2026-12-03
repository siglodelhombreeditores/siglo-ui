import { Request } from "./fetch/request";

/**
 * Basado en script de modules/psgdpr/views/templates/hook/displayGDPRConsent.tpl
 * Para no utilizar scripts en template
 * Arregla bug: si en tpl checked, form sigue deshabilitado
 */
export function gdprConsent () {
  document.querySelectorAll<HTMLInputElement>('.gdpr_consent_checkbox').forEach(gdprConsentInput => {
    const form = gdprConsentInput.closest('form');
    if (form) {
      toggleGdprConsentFormActive(form, gdprConsentInput.checked);
    }
  })

  document.addEventListener('change', (event) => {
    const gdprConsentInput = (event.target as any)?.closest('.gdpr_consent_checkbox');
    const form = gdprConsentInput?.closest('form');
    if (form) {
      toggleGdprConsentFormActive(form, gdprConsentInput.checked);
    }
  });

  document.addEventListener('submit', event => {
    const form = event.target as HTMLFormElement;
    const gdprConsent = form.querySelector('.gdpr_consent') as HTMLElement;
    if (gdprConsent) {
      const url = (gdprConsent.dataset.frontController as string).replace(/\amp;/g, '');
      const data = {
        action: 'AddLog',
        id_customer: gdprConsent.dataset.idCustomer,
        customer_token: gdprConsent.dataset.customerToken,
        id_guest: gdprConsent.dataset.idGuest,
        guest_token: gdprConsent.dataset.guestToken,
        id_module: gdprConsent.dataset.idModule,
      };

      const request = new Request();
      void request.setHeaders({}).setMethod('POST').setBody(data).fetch(url);
    }
  })
}

function toggleGdprConsentFormActive (form: HTMLFormElement, active: boolean) {
  if (active) {
    form.querySelector('[type="submit"]')?.removeAttribute('disabled');
  } else {
    form.querySelector('[type="submit"]')?.setAttribute('disabled', 'disabled');
  }
}