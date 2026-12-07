import type { Modal } from "./modal";
import { addTemplateToContainer, useModal } from "./use-modal";
import { getModalSelectors } from "../../services/config/modal";
import { loadingMain } from "../loading/loading-main";

export class ModalProgress {
  private modal: Modal|null|undefined;
  private progressElement: HTMLElement|null = null;
  private currentProgress = 0;
  private cancelled = false;
  private closedBy: 'close'|'failed'|null = null;

  isCancelled() {
    return this.cancelled;
  }

  setCancelled(cancelled: boolean) {
    this.cancelled = cancelled;
  }

  advance(progress: number) {
    this.create();
    this.show();
    if (progress >= this.currentProgress) {
      this.setProgress(progress);
    }
  }

  show() {
    if (this.modal && !this.modal.isShown) {
      this.closedBy = null;
      this.modal.show();
    }
  }

  close() {
    this.closedBy = 'close';
    if (this.modal && this.modal.isShown) {
      this.modal.hide();
    } else {
      loadingMain.hide();
    }
    this.setProgress(0);
  }

  failed() {
    this.closedBy = 'failed';
    if (this.modal) {
      this.modal.hideOnlyModal();
    }
    this.setProgress(0);
  }

  private setProgress(progress: number) {
    if (this.progressElement) {
      this.progressElement.style.width = progress + '%';
    }
    this.currentProgress = progress;
  }

  private create() {
    if (this.modal === undefined) {
      this.modal = null;
      const modalElement = cloneModalTemplate(document.querySelector<HTMLElement>(getModalSelectors().container));
      if (modalElement) {
        const modal = useModal({modalElement}) as Modal;
        this.modal = modal.useLoadingMain(loadingMain, true);
        // abrir y cerrar muy rapido la transicion de abrir impide cerrar, verificamos que abierto no halla sido cerrado
        modalElement.addEventListener('shown.bs.modal',() => {
          if (this.closedBy) {
            this[this.closedBy]();
          }
        })
        this.progressElement = modalElement.querySelector('.progress-bar');

        modalElement.querySelector<HTMLButtonElement>('button')?.addEventListener('click', () => {
          this.cancelled = true
          this.close();
        });
      }
    }
  }
}

const cloneModalTemplate = (modalContainer: HTMLElement|null): HTMLElement | null => {
  const modalTemplate = addTemplateToContainer(modalContainer, '.js-modal-progress-template', modalProgressTemplate);
  const modalClone = modalTemplate?.content.cloneNode(true) as DocumentFragment;
  const modalElement = modalClone?.querySelector<HTMLElement>('.modal-progress');
  if (modalContainer && modalElement) {
    modalContainer.appendChild(modalElement);
  }
  return modalElement;
};

const modalProgressTemplate: string = `
<template class="js-modal-progress-template">
<div class="modal fade modal-progress" data-bs-backdrop="static" data-bs-keyboard="false" tabindex="-1" role="dialog" aria-hidden="true" >
  <div class="modal-dialog" role="document">
    <div class="modal-content loader-container">
      <div class="modal-content real">
        <div class="modal-header"><h5 class="modal-title">Generando ...</h5></div>
        <div class="modal-body">
          <div class="progress">
            <div class="progress-bar" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"></div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary">Cancelar</button>
        </div>
      </div>
    </div>
  </div>
</div>
</template>`;