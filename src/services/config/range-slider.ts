import { mergeConfig, type DeepPartial } from "./config";

const rangeSliderSelectors = {
  rangeSlider: '.js-faceted-slider',
};

const rangeSliderConfig = {
  selectors: rangeSliderSelectors,
}

type RangeSliderConfig = typeof rangeSliderConfig;

let current: RangeSliderConfig = rangeSliderConfig;

export const configureRangeSlider = (overrides: DeepPartial<RangeSliderConfig>) => {
  current = mergeConfig(rangeSliderConfig, overrides);
};

export const getRangeSliderSelectors = () => current.selectors;