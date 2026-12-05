import { BaseForm } from "./form";
import { ProxyElemento } from "../elemento/proxy-elemento";
import { addressSelectors } from "../../services/config/address";
import { events, eventTypes } from "../../services/event/events";
import { ajax } from "../../services/fetch/ajax";
import { errorToHandleErrorResp, prestashop } from "../../services/prestashop";
import type { UpdatedAddressFormEvent } from "../../types/address";
import { replaceElementWith } from "../../services/element/element";

export class AddressForm extends BaseForm {
  declare parent: HTMLElement;
  private countrySelect: ProxySelect|null = null;
  private stateSelect: ProxySelect|null = null;

  static initAll(container = addressSelectors.container, selector = addressSelectors.form) {
    document.querySelectorAll<HTMLElement>(container).forEach(container =>
      new AddressForm(selector, container)
    )
  }

  static registerUpdatedAddressForm() {
    prestashop.on(events.updatedAddressForm, (event) => {
      if (isUpdatedAddressFormEvent(event)) {
        event.addressForm.replaceWithResponse(event.resp.address_form)
      }
    })
  }

  constructor (selector: HTMLFormElement|string, parent: HTMLElement) {
    super(selector, parent);
    this.decorateSubmission();
    // en cambio de pais solicitar a servidor nuevo formulario correspondiente a pais seleccionado
    this.getCountrySelect().addEventListener('change', e => this.post({
      id_country: this.getCountrySelect().value,
      id_address: this.idAddress,
    }))
    // en cambio de departamento solicitar a servidor nuevo formulario correspondiente a pais y estado seleccionado
    this.getStateSelect().addEventListener('change', e => this.post({
      id_country: this.getCountrySelect().value,
      id_state: this.getStateSelect().value,
      id_address: this.idAddress,
    }));
  }

  get refreshUrl() {
    return this.dataset.refreshUrl as string;
  }

  get idAddress() {
    const idAddress = this.dataset.idAddress;
    return idAddress ? parseInt(idAddress) : null
  }

  protected reconnectEvents(): this {
    super.reconnectEvents();
    this.getCountrySelect().reconnect();
    this.getStateSelect().reconnect();
    return this;
  }

  private async post(data: { [k: string]: any }) {
    try {
      const resp = await ajax.post(this.refreshUrl, data);
      const event: UpdatedAddressFormEvent = {addressForm: this, resp}
      prestashop.emit(events.updatedAddressForm, event);
    } catch (e) {
      prestashop.emit(events.handleError, {
        eventType: eventTypes.updateAddressForm,
        resp: errorToHandleErrorResp(e),
      })
    }
  }

  private getCountrySelect(): ProxySelect {
    return this.countrySelect ? this.countrySelect : (this.countrySelect = new ProxySelect(addressSelectors.country));
  }

  private getStateSelect(): ProxySelect {
    return this.stateSelect ? this.stateSelect : (this.stateSelect = new ProxySelect(addressSelectors.state));
  }

  private replaceWithResponse(newAddressForm: string) {
    const currentValues = this.getInputValues();
    const parent = replaceElementWith(this.parent, newAddressForm);
    const element = parent?.querySelector<HTMLFormElement>(addressSelectors.form)
    if (parent && element) {
      this.parent = parent;
      this._element = element;
      this.setInputValues(currentValues);
      this.reconnectEvents();
    }
  }

}

class ProxySelect extends ProxyElemento<HTMLSelectElement> {
  get value() {
    const value = this.element()?.value
    return value ? parseInt(value) : null
  }
}

const isUpdatedAddressFormEvent = (event: unknown): event is UpdatedAddressFormEvent =>
  typeof event === "object" && event !== null && "addressForm" in event && "resp" in event;