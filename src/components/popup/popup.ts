import { Modal } from "../modal/modal";

export class Popup extends Modal {

  constructor(selector: string|HTMLElement = '#siglo-popup') {
    super(selector);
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