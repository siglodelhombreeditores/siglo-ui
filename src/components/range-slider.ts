// basedon https://github.com/PrestaShop/hummingbird/blob/develop/src/js/modules/facetedsearch/index.ts
import noUiSlider, { type Options } from 'nouislider';
import wNumb from 'wnumb';
import { getRangeSliderSelectors } from "../services/config/range-slider";
import { EventDispatcher } from "../services/event/event-dispatcher";
import { fetchResults } from '../services/facets';

type ChangeListener = (this: RangeSlider, fetchUrl: string) => void;

export class RangeSlider {
  private readonly min: number;
  private readonly max: number;
  private readonly type: string;
  private readonly urlSetSeparator: string;
  private readonly urlItemSeparator: string;
  private readonly dispatcher: EventDispatcher;
  private value: [number, number];

  static createRangeSliders(changeListener?: ChangeListener): RangeSlider[] {
    const selector = getRangeSliderSelectors().rangeSlider;
    return [...document.querySelectorAll<HTMLElement>(selector)].map(el => new RangeSlider(el, changeListener));
  }

  static createFacets(): void {
    const selector = getRangeSliderSelectors().rangeSlider;
    for (const el of document.querySelectorAll<HTMLElement>(selector)) {
      new RangeSlider(el).onChange(url => fetchResults(url))
    }
  }

  constructor(
    private readonly container: HTMLElement,
    changeListener?: ChangeListener
  ) {
    this.min = parseInt(container.dataset.sliderMin ?? '0', 10);
    this.max = parseInt(container.dataset.sliderMax ?? '100', 10);
    this.type = container.dataset.sliderType as string
    this.urlSetSeparator = container.dataset.sliderUrlSetSeparator ?? '!';
    this.urlItemSeparator = container.dataset.sliderUrlItemSeparator ?? '~';
    this.dispatcher = new EventDispatcher(this);
    if (changeListener) {
      this.onChange(changeListener);
    }

    const sliderValues = this.container.dataset.sliderValues ? JSON.parse(this.container.dataset.sliderValues) : null;
    this.value = Array.isArray(sliderValues) ? this.parseRangeValues(sliderValues) : [this.min, this.max];

    let noUiSliderInstance: noUiSlider.noUiSlider|undefined = (container as any).noUiSlider;
    const noUiSliderOptions = this.buildNoUiSliderOptions(!noUiSliderInstance);
    if (!noUiSliderInstance) {
      noUiSliderInstance = noUiSlider.create(container, noUiSliderOptions);
    } else {
      noUiSliderInstance.updateOptions(noUiSliderOptions, true);
    }

    noUiSliderInstance.on('set', (values: string[]) => this.changeHandler(values));
  }

  onChange(listener: ChangeListener) {
    this.dispatcher.add('change', listener);
  }

  private changeHandler(values: string[]) {
    const [prevMin, prevMax] = this.value;
    this.value = this.parseRangeValues(values);
    if (this.value[0] !== prevMin || this.value[1] !== prevMax) {
      this.dispatcher.dispatch('change', this.buildFetchUrl());
    }
  }

  private buildFetchUrl(): string {
    const encodedUrl = window.location.href;
    const splittedUrl = encodedUrl.split('?');
    const searchParams = new URLSearchParams(splittedUrl[1]);
    const qOld = searchParams.get('q') || '';
    const groups = qOld
      ? qOld.split(this.urlSetSeparator).filter(e => e.replace(this.type + this.urlItemSeparator, '') === e)
      : []

    if (this.value[0] !== this.min || this.value[1] !== this.max) {
      groups.push(this.type + this.urlItemSeparator + this.value[0] + this.urlItemSeparator + this.value[1]);
    }
    const qNew = groups.join(this.urlSetSeparator)
    if (qNew !== qOld) {
      if (qNew) {
        searchParams.set('q', qNew);
      } else {
        searchParams.delete('q')
      }
    }
    const search = searchParams.toString();
    return splittedUrl[0] + (search ? '?' + search : '');
  }

  private parseRangeValues(values: (string|number)[]): [number, number] {
    return [
      typeof values[0] !== 'undefined' ? Math.floor(Number(values[0])) : this.min,
      typeof values[1] !== 'undefined' ? Math.floor(Number(values[1])) : this.max,
    ];
  }

  private buildNoUiSliderOptions(connect: boolean): Options {
    const tooltipsFormat = wNumb({
      prefix: this.container.dataset.sliderUnit,
      decimals: parseInt(this.container.dataset.sliderFormatDecimals ?? '0'),
      mark: this.container.dataset.sliderFormatMark,
      thousand: this.container.dataset.sliderFormatThousand,
    });
    const noUiSliderOptions: Options =  {
      start: this.value,
      tooltips: [tooltipsFormat, tooltipsFormat],
      range: {
        min: this.min,
        max: this.max,
      },
      step: parseInt(this.container.dataset.sliderStep ?? '10')
    }
    if (connect) {
      noUiSliderOptions.connect = [false, true, false];
    }
    return noUiSliderOptions;
  }
}