export namespace QtyInputType {
  export type ChangedEvent = {
    qtyInput: Class,
    quantity: number;
    change: number;
  }

  export interface Class {
    alertId: string|undefined;
    baseValue: string;
    dataset: DOMStringMap;
    updateUrl: string|undefined;
    setValue(value: string): void;
    resetValue(): void;
    toggleSpinner(change: number): this;
    showSpinButtons(): this;
  }

  export type Mode = 'spin' | 'confirmation';
}