import Cookies from 'js-cookie'
import { Modal } from "./modal/modal";

export class Popup extends Modal {
  constructor(selector = '#siglo-popup') {
    super(selector);
  }

  get name(): string {
    return this.dataset.name ?? ''
  }

  get cookieEnabled() {
    return this.dataset.cookieEnabled === '1'
  }

  get cookie() {
    return this.dataset.cookie ?? ''
  }

  get endDate(): string|null {
    return this.dataset.endDate ?? null
  }

  shouldShow() {
    let show = false
    const element = this.element()
    if (element) {
      show = !this.cookieEnabled
      if (!show && Cookies.get(this.name) !== this.cookie) {
        Cookies.set(this.name, this.cookie);
        show = true
      }
      // comparamos fecha por si smarty cache no se ha actualizado
      show = show && this.endDate ? new Date(this.endDate).getTime() >= new Date().getTime() : false
    }
    return show
  }

  protected instanceBootstrapModal () {
    super.instanceBootstrapModal();
    if (this.classList.contains('image')) {
      // ya que es centrado mediante display:flex, conflictua con display default de bootstrap y en cerrar no se oculta
      this.onShow(() => this.classList.remove('hidden'))
      this.onHidden(() => this.classList.add('hidden'))
      this.classList.add('hidden')

      this.addEventListener('click', () => this.hide());
    }
  }
}