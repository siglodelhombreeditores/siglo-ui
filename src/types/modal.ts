import type { BootstrapModalEvent } from "./bootstrap/bootstrap";
import type { LoadingMain } from "../components/loading/loading-main";

export type ModalOptions = {
  template?: string;
  type?: ModalType;
  title?: string|false;
  dismissible?: boolean;
  classlist?: string;
  modalElement?: HTMLElement;
}

export type ModalType = '' | 'success' | 'warning' | 'danger';

export type SigloModalEvent = BootstrapModalEvent & {triggerOpen: HTMLElement|undefined};