import type { ModalOptions } from "../../types/modal";
import { type DeepPartial, mergeConfig } from "./config";

const modalDefaultOptions: ModalOptions = {
  type: '',
  dismissible: true,
};

const modalHeaderSelector = ".modal-header";
const modalTitleSelector = ".modal-title";
const modalSelectors = {
  container: '#js-modal-container',
  template: '.js-modal-template',
  modal: '.js-modal',
  dialog: '.modal-dialog',
  header: modalHeaderSelector,
  title: modalTitleSelector,
  headerTitle: `${modalHeaderSelector} ${modalTitleSelector}`,
  body: '.modal-body',
  close: '.btn-close',
}

const modalTemplate = `
<template class="js-modal-template">
  <div class="js-modal modal fade" tabindex="-1" role="dialog" aria-hidden="true" >
    <div class="modal-dialog" role="document">
      <div class="modal-content loader-container">
        <div class="modal-content real">
          <div class="modal-header">
            <h5 class="modal-title"></h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
          </div>
          <div class="modal-body">
          </div>
        </div>
      </div>
    </div>
  </div>
</template>`;

const modalTheme = {
  '': '',
  info: 'info',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
};

const modalConfig = {
  defaultOptions: modalDefaultOptions,
  selectors: modalSelectors,
  template: modalTemplate,
  theme: modalTheme,
}

type ModalConfig = typeof modalConfig;

let current: ModalConfig = modalConfig;

export const configureModal = (overrides: DeepPartial<ModalConfig>) => {
  current = mergeConfig(modalConfig, overrides);
};

export const getModalConfig = () => current;
export const getModalSelectors = () => current.selectors;