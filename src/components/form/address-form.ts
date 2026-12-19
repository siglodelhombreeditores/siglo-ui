import { BaseForm } from "./form";
import { formManager } from "./form-manager";
import { ProxyElemento } from "../elemento/proxy-elemento";
import { addressSelectors } from "../../services/config/address";
import { events, eventTypes } from "../../services/event/events";
import { ajax } from "../../services/fetch/ajax";
import { errorToHandleErrorResp, prestashop } from "../../services/prestashop";
import { replaceElementWith } from "../../services/element/element";

export class AddressForm extends BaseForm {
  private container: HTMLElement;
  private containerIsChild: boolean = false;
  private countrySelect: ProxySelect|null = null;
  private stateSelect: ProxySelect|null = null;

  static initAll(containerSelector = addressSelectors.container, formSelector = addressSelectors.form) {
    document.querySelectorAll<HTMLElement>(containerSelector).forEach(container => {
      const form = container.querySelector<HTMLFormElement>(formSelector);
      if (form) {
        formManager.createForm(form, container, AddressForm);
      }
    })
  }

  constructor (form: HTMLFormElement, container: HTMLElement) {
    super(form);
    this.container = container;
    this.containerIsChild = form.contains(container);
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

  protected async post(data: { [k: string]: any }) {
    try {
      const resp = await ajax.post(this.refreshUrl, data);
      this.replaceWithResponse(resp.address_form);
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

  protected replaceWithResponse(newAddressForm?: any) {
    if (newAddressForm && typeof newAddressForm === 'string') {
      const currentValues = this.getInputValues();
      const container = replaceElementWith(this.container, newAddressForm);
      const form = this.containerIsChild ? this.element() : container?.querySelector<HTMLFormElement>(addressSelectors.form)
      if (container && form) {
        this.container = container;
        this._element = form;
        this.setInputValues(currentValues);
        if (!this.containerIsChild) {
          this.reconnectEvents();
        }
        this.getCountrySelect().reconnect();
        this.getStateSelect().reconnect();
      }
    }
  }
}

class ProxySelect extends ProxyElemento<HTMLSelectElement> {
  get value() {
    const value = this.element()?.value
    return value ? parseInt(value) : null
  }
}