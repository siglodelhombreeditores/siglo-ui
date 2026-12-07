import { Modal } from "./modal";
import { getModalConfig, getModalSelectors } from "../../services/config/modal";
import type { ModalOptions, ModalType } from "../../types/modal";

export function useModal(options?: ModalOptions) {
  const clonedOptions: ModalOptions = {...getModalConfig().defaultOptions, ...options};
  const modalElement = clonedOptions.modalElement ?? getModalElement();
  let modal = null;
  if (modalElement) {
    if (!clonedOptions.dismissible) {
      modalElement.dataset.bsBackdrop = 'static';
      modalElement.dataset.bsKeyboard = 'false';
      const alertElementCloseBtn = modalElement.querySelector<HTMLElement>(getModalSelectors().close);
      alertElementCloseBtn?.classList.add('d-none');
    }

    addModalClassList(modalElement, clonedOptions);
    handleModalHeader(modalElement, clonedOptions);
    modal = new Modal(modalElement);
  }
  return modal;
}

export function modalMessage(type: ModalType, message: string, title?: string): Modal|null {
  const modal = useModal({type, title});
  modal?.setBody(message);
  return modal;
}


const getModalElement = (): HTMLElement | null => {
  const modalContainer = document.querySelector<HTMLElement>(getModalSelectors().container);
  return modalContainer ? cloneModalTemplate(modalContainer) : null;
};

const cloneModalTemplate = (modalContainer: HTMLElement): HTMLElement | null => {
  let modalTemplate = modalContainer.querySelector<HTMLTemplateElement>(getModalSelectors().template);
  if (!modalTemplate) {
    modalTemplate = addTemplateToContainer(modalContainer);
  } else {
    modalContainer.querySelector<HTMLElement>(getModalSelectors().modal)?.remove();
  }
  const modalClone = modalTemplate?.content.cloneNode(true) as DocumentFragment;
  const modalElement = modalClone?.querySelector<HTMLElement>(getModalSelectors().modal);

  if (modalElement) {
    modalContainer.appendChild(modalElement);
  }
  return modalElement;
};

export function addTemplateToContainer(modalContainer: HTMLElement|null, templateSelector?: string, templateContent?: string): HTMLTemplateElement | null {
  let template: HTMLTemplateElement|null = null;
  if (modalContainer) {
    const dummyElement = document.createElement('div');
    dummyElement.innerHTML = templateContent ?? getModalConfig().template;
    template = dummyElement.querySelector<HTMLTemplateElement>(templateSelector ?? getModalSelectors().template);
    if (template) {
      modalContainer.appendChild(template);
    }
  }
  return template;
}

const addModalClassList = (modalElement: HTMLElement, options: ModalOptions): void => {
  let bsClassList: string = getModalConfig().theme[options.type || ''];
  const customClassList = options.classlist;

  if (customClassList) {
    bsClassList = bsClassList.concat(' ', customClassList.trim());
  }

  bsClassList.split(' ').forEach((value) => {
    if (value) {
      modalElement.classList.add(value);
    }
  });
};

const handleModalHeader = (modalElement: HTMLElement, options?: ModalOptions): HTMLElement | null => {
  const title = options?.title;
  if (typeof title !== 'undefined') {
    const alertTitle = modalElement.querySelector<HTMLElement>(getModalSelectors().title);
    if (alertTitle) {
      if (title) {
        alertTitle.innerHTML = title;
        alertTitle.parentElement?.classList.remove('d-none');
        return alertTitle;
      } else if (title === false) {
        alertTitle.parentElement?.classList.add('d-none');
      }
    }
  }
  return null;
};