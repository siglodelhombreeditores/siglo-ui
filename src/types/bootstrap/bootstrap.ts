import type BootstrapModal from "bootstrap/js/dist/modal";

export type BootstrapBackdropType = {
  _getElement: () => HTMLElement;
  show: (callback?: () => void) => void;
  hide: (callback?: () => void) => void;
};

export type SigloBootstrapModal = BootstrapModal & {
  _scrollBar: { reset: () => void };
  _resetAdjustments: () => void;
  _backdrop: BootstrapBackdropType;
  _isShown: boolean;
  _isTransitioning: boolean;
};

export type BootstrapModalEvent = Event & {relatedTarget: HTMLElement|undefined};