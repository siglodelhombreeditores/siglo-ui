import { ProxyElemento } from "../elemento/proxy-elemento";

export class Spinner extends ProxyElemento {
  isShown(): boolean {
    return !this.classList.contains('d-none')
  }
}

export const pageLoaderSpinner = new Spinner('#page-loader-spinner')