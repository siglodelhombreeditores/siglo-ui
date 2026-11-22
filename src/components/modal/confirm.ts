import { Modal } from "./modal";

export class Confirm extends Modal {

  private currentPromise: Promise<boolean>|null = null
  private currentResolve: ((confirmed: boolean) => void)|null = null;
  private confirmed = false

  confirm() {
    this.show()
    return this.currentPromise = new Promise<boolean>(resolve => this.currentResolve = resolve)
  }

  protected instanceBootstrapModal() {
    super.instanceBootstrapModal()
    this.onHidden(() => this.resolveCurrentPromise());
    this.on('click', '.confirm', () => {
      this.confirmed = true;
      this.hide();
    });
  }

  private resolveCurrentPromise() {
    this.currentResolve?.(this.confirmed);
    this.currentResolve = null;
    this.confirmed = false;
  }
}