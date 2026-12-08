import { Modal } from "../modal/modal";
import { Loading } from "../loading/loading";

export class ModalBlockwishlistManager {
  private modals: { [key: string]: BlockwishlistModal } = {};

  get share() {
    return this.getModal('share');
  }

  get create() {
    return this.getModal('create');
  }

  get delete() {
    return this.getModal('delete');
  }

  get rename() {
    return this.getModal('rename');
  }

  private getModal(modalKey: 'share' | 'create' | 'delete' | 'rename'): BlockwishlistModal {
    if (typeof this.modals[modalKey] === 'undefined') {
      this.modals[modalKey] = new BlockwishlistModal(`#wishlist-modal-${modalKey}`);
    }
    return this.modals[modalKey];
  }
}

class BlockwishlistModal extends Modal {
  private confirmCallback: ((modal: BlockwishlistModal) => void) | null = null;
  private confirmed = false
  private resolveConfirm: ((value: boolean) => void) | null = null;

  constructor(selector: string) {
    super(selector);
    this.element()?.querySelector('.modal-footer .btn-primary')?.addEventListener('click', () => {
      this.handleConfirm();
    })
    this.onHide(() =>
      this.resolveConfirmPromise().setInputValue('').removeInputInvalid().getLoadingContent().hide()
    );
  }

  onConfirm(callback: (modal: BlockwishlistModal) => void): this {
    this.confirmCallback = callback;
    return this
  }

  confirm(): Promise<boolean> {
    this.show()
    return new Promise(resolve => this.resolveConfirm = resolve)
  }

  getInput(): HTMLInputElement | null {
    return this.element()?.querySelector<HTMLInputElement>('input[type="text"]') ?? null;
  }

  getInputValue(): string {
    return this.getInput()?.value || '';
  }

  setInputValue(value: string) {
    const input = this.getInput();
    if (input) {
      input.value = value;
    }
    return this;
  }

  setInputInvalid(message: string) {
    this.getInput()?.classList.add('is-invalid')
    this.setInvalidFeedbackText(message);
  }

  removeInputInvalid() {
    this.getInput()?.classList.remove('is-invalid')
    this.setInvalidFeedbackText('');
    return this;
  }

  validateInput(): boolean {
    const nameWithoutSpaces = this.getInputValue().replace(/ /g, '');
    if (nameWithoutSpaces.length < 1) {
      this.setInputInvalid(this.dataset.lengthText || 'List title is too short')
      return false;
    }
    return true;
  }

  hideBody() {
    this.getBody().proxySelector('p').innerText = '';
    this.getBody().classList.add('d-none');
    return this;
  }

  setBodyText(text: string) {
    this.getBody().proxySelector('p').innerText = text;
    this.getBody().classList.remove('d-none');
    return this;
  }

  protected instanceLoadingContent(): Loading {
    return Loading.instance('.page-loader', '.spinner', this);
  }

  private handleConfirm() {
    this.confirmed = true;
    if (this.confirmCallback) {
      this.confirmCallback(this);
    }
    if (this.resolveConfirm) {
      this.hide();
    }
  }

  private setInvalidFeedbackText(text: string) {
    const invalidFeedback = this.getInput()?.nextElementSibling;
    if (invalidFeedback) {
      invalidFeedback.innerHTML = text;
    }
  }

  private resolveConfirmPromise() {
    if (this.resolveConfirm) {
      this.resolveConfirm(this.confirmed);
    }
    this.resolveConfirm = null;
    this.confirmed = false;
    return this;
  }
}