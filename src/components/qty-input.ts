// basedon https://github.com/PrestaShop/hummingbird/blob/484309c0b6cc645549a28989ee49b8724b81bf53/src/js/components/useQuantityInput.ts
import { events } from '../services/event/events';
import { getQtyInputConfig } from "../services/config/qty-input";
import { isQtyInputValueValid, getQtyInputValue, getQtyInputMin } from "../services/cart/cart-qty";
import { prestashop } from "../services/prestashop";
import type { QtyInputType } from "../types/qty-input";

export function useQtyInputs(selector?: string): Array<QtyInput> {
  if (!selector) {
    selector = getQtyInputConfig().selectors.default;
  }
  const quantityInputs: Array<QtyInput> = []
  const qtyInputNodeList = document.querySelectorAll<HTMLElement>(selector);
  qtyInputNodeList.forEach((qtyInputWrapper: HTMLElement) => {
    const quantityInput = useQtyInput(qtyInputWrapper);
    if (quantityInput) {
      quantityInputs.push(quantityInput);
    }
  })
  return quantityInputs
}

export function useQtyInput(element?: HTMLElement|string|null): QtyInput|null {
  const qtyInputSelectors = getQtyInputConfig().selectors;
  const qtyInputWrapper = element instanceof HTMLElement ? element : document.querySelector<HTMLElement>(element ?? qtyInputSelectors.default);
  if (qtyInputWrapper) {
    const input = qtyInputWrapper.querySelector<HTMLInputElement>('input');
    if (input) {
      const incrementButton = qtyInputWrapper.querySelector<HTMLButtonElement>(qtyInputSelectors.increment);
      const decrementButton = qtyInputWrapper.querySelector<HTMLButtonElement>(qtyInputSelectors.decrement);
      if (incrementButton && decrementButton) {
        return new QtyInput(input, incrementButton, decrementButton);
      }
    }
  }
  return null;
}

class QtyInput implements QtyInputType.Class {
  public readonly input: HTMLInputElement;
  private readonly incrementButton: QtyInputButton;
  private readonly decrementButton: QtyInputButton;

  constructor(input: HTMLInputElement, incrementButton: HTMLButtonElement, decrementButton: HTMLButtonElement) {
    this.input = input;
    this.incrementButton = new QtyInputButton(this, incrementButton,1);
    this.decrementButton = new QtyInputButton(this, decrementButton,-1);

    // The changeQuantity() will be called immediatly and change the input value for Keyboard actions
    this.input.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key === 'ArrowUp') {
        this.changeQuantity(1);
      } else if (event.key === 'ArrowDown') {
        this.changeQuantity(-1);
      } else if (event.key === 'Escape') {
        this.blur()
      }
    });

    if (this.updateUrl !== undefined) {
      this.input.addEventListener('keyup', (event: KeyboardEvent) => {
        if (this.input.value !== this.baseValue) {
          this.showConfirmationButtons();
        } else {
          this.showSpinButtons();
        }
        if (event.key === 'Enter') {
          this.sendUpdateQuantityEvent(1);
        } else if (event.key === 'Escape') {
          this.showSpinButtons();
        }
      });
    }
  }

  get alertId(): string|undefined {
    return this.input.dataset.alertId;
  }

  get baseValue(): string {
    const baseValue = this.input.getAttribute('value');
    return baseValue === null ? '' : baseValue
  }

  get currentValue(): number {
    return getQtyInputValue(this.input);
  }

  get dataset(): DOMStringMap {
    return this.input.dataset
  }

  get min(): number {
    return getQtyInputMin(this.input);
  }

  get updateUrl(): string|undefined {
    return this.input.dataset.updateUrl
  }

  changeQuantity(change: number) {
    const baseValue = Number(this.baseValue);
    const currentValue = this.currentValue
    const newValue = Math.max(currentValue + change, this.min);
    const isValidInputNum = isQtyInputValueValid(newValue, this.min)
    this.input.value = String(isValidInputNum ? newValue : baseValue);
  }

  sendUpdateQuantityEvent(change: number) {
    const baseValue = Number(this.baseValue);
    const quantity = this.currentValue - baseValue;
    if (isQtyInputValueValid(this.currentValue, this.min) && quantity !== 0) {
      this.toggleSpinner(change);
      prestashop.emit(events.qtyChanged, { qtyInput: this, quantity, change })
    }
  }

  setValue(value: string) {
    // Change the input value based on returned quantity
    this.input.value = value;
    // If user used the confirmation mode, need to update input value in the DOM
    this.input.setAttribute('value', value);
  }

  resetValue() {
    this.input.value = this.baseValue
  }

  setAvailable(available: boolean) {
    this.input.parentElement?.classList.toggle('d-none', !available);
  }

  toggleSpinner(change: number): this {
    const targetButton = change > 0 ? this.incrementButton : this.decrementButton
    targetButton.toggleSpinner();
    return this;
  }

  showSpinButtons(): this {
    if (this.getMode() === 'confirmation') {
      this.toggleButtonsIcons().setMode('spin');
      const baseValue = this.baseValue;
      // Maybe user changed the input value manually bu not confirmed
      // so revert the input value based on the value in the DOM
      if (baseValue) {
        this.input.value = baseValue;
      }
    }
    return this;
  }

  getMode(): QtyInputType.Mode {
    return this.input.dataset.mode === 'confirmation' ? 'confirmation' : 'spin';
  }

  setMode(mode: QtyInputType.Mode): this {
    this.input.dataset.mode = mode;
    return this;
  }

  isMode(mode: QtyInputType.Mode): boolean {
    return this.getMode() === mode;
  }

  blur() {
    this.input.blur()
    this.incrementButton.blur()
    this.decrementButton.blur()
  }

  private showConfirmationButtons() {
    if (this.getMode() !== 'confirmation') {
      this.toggleButtonsIcons().setMode('confirmation');
    }
  };

  private toggleButtonsIcons(): this {
    this.incrementButton.toggleIcons();
    this.decrementButton.toggleIcons();
    return this;
  };
}

class QtyInputButton {
  private currentIcon: HTMLElement|null;
  constructor(
    private qtyInput: QtyInput,
    private button: HTMLButtonElement,
    private change: number
  ) {
    button.addEventListener('click', () => {
      if (this.qtyInput.isMode('confirmation') && this.change < 0) {
        this.qtyInput.showSpinButtons();
      } else {
        if (!this.qtyInput.isMode('confirmation')) {
          this.qtyInput.changeQuantity(this.change);
        }
        if (this.qtyInput.updateUrl !== undefined) {
          this.qtyInput.sendUpdateQuantityEvent(this.change);
        }
      }
      this.blur();
    });

    this.currentIcon = this.button.querySelector<HTMLElement>('i:not(.d-none)')
  }

  blur() {
    this.button.blur();
  }

  toggleSpinner() {
    this.button.toggleAttribute('disabled');
    this.currentIcon?.classList.toggle('d-none');
    this.button.querySelector<HTMLElement>(getQtyInputConfig().selectors.spinner)?.classList.toggle('d-none');
  };

  toggleIcons() {
    this.button.querySelectorAll<HTMLElement>('i').forEach(
      (icon: HTMLElement) => icon.classList.toggle('d-none')
    )
    this.currentIcon = this.button.querySelector<HTMLElement>('i:not(.d-none)')
  }
}