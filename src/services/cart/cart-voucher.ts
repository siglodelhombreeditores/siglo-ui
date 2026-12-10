import { documento } from "../../components/documento";
import { loadingMain } from "../../components/loading/loading-main";
import { events } from "../event/events";
import { errorToHandleErrorResp, prestashop } from "../prestashop";

export function cartVoucher() {
  documento.onMatches<HTMLFormElement>('submit', '[data-link-action="add-voucher"]', (e, f) => {
    addVoucher(e, f);
  });
}

function addVoucher(event: Event, addVoucherForm: HTMLFormElement) {
  event.preventDefault();
  const getCartViewUrl = addVoucherForm.getAttribute('action') as string;

  if (!addVoucherForm.querySelector('[name="ajax"]')) {
    const ajaxInput = document.createElement('input');
    ajaxInput.type = 'hidden';
    ajaxInput.name = 'ajax';
    ajaxInput.value = '1';
    addVoucherForm.appendChild(ajaxInput);
  }
  if (!addVoucherForm.querySelector('[name="action"]')) {
    const actionInput = document.createElement('input');
    actionInput.type = 'hidden';
    actionInput.name = 'action';
    actionInput.value = 'update';
    addVoucherForm.appendChild(actionInput);
  }

  const formData = new FormData(addVoucherForm);

  loadingMain.show()
  fetch(getCartViewUrl, {
    method: 'POST',
    body: formData,
  })
    .then(response => response.json())
    .then(resp => {
      if (resp.hasError) {
        const errorElement = document.querySelector<HTMLElement>('.js-error');
        if (errorElement) {
          errorElement.classList.add('shown');
          const errorTextElement = errorElement.querySelector('.js-error-text');
          if (errorTextElement) {
            errorTextElement.textContent = resp.errors[0];
          }
        }
        loadingMain.hide();
        return;
      }
      // Refresh cart preview
      prestashop.emit(events.updateCart, {
        reason: addVoucherForm.dataset,
        resp,
      });
    })
    .catch(error => {
      prestashop.emit(events.handleError, {eventType: 'updateCart', resp: errorToHandleErrorResp(error)});
    });
}