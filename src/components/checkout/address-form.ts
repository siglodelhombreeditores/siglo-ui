import { addressSelectors } from "../../services/config/address";
import { AddressForm } from "../form/address-form";
import { formManager } from "../form/form-manager";

export class CheckoutAddressForm extends AddressForm {

  static init(selector = addressSelectors.form) {
    const container = document.querySelector<HTMLElement>(addressSelectors.container)
    if (container) {
      const form = container.querySelector<HTMLFormElement>(selector);
      if (form) {
        formManager.createForm(form, container, CheckoutAddressForm);
      }
    }
  }

  get saveAddress() {
    return this.element()?.querySelector<HTMLInputElement>('input[name="saveAddress"]')?.value
  }

  async post(data: { [k: string]: any }) {
    data.saveAddress = this.saveAddress
    return super.post(data)
  }
}