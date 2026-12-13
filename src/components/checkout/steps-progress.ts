// based on https://github.com/PrestaShop/hummingbird/blob/f9839bfa6699bc26c9487a2fd11ea5d66afb1ed8/src/js/pages/checkout.ts
import { getCheckoutSelectors } from "../../services/config/checkout";
import { Elemento } from "../elemento/elemento";

export class StepsProgress {
  private readonly steps: Step[];
  private readonly progressRing: ProgressRing|null;

  static init(): void {
    const stepper = new StepsProgress();
    for (const step of stepper.steps) {
      // If step is finished, we mark it green
      if (step.isComplete()) {
        step.setSuccessful()
      }
      // Current step will get an active property
      if (step.isCurrent()) {
        stepper.setCurrent(step);
      } else {
        step.setInactive()
      }
      // If the step can be navigated
      if (step.isReachable()) {
        step.setReachable()
      }
      // If the step is not finished yet, we disable the navigator
      if (step.isUnreachable()) {
        step.disable()
      }
    }

    document.querySelectorAll<HTMLElement>(getCheckoutSelectors().actionsButtons)
      .forEach(actionButton => actionButton.addEventListener('click', (event: Event) => {
        event.preventDefault();
        // const button = event.currentTarget as HTMLElement;
        const step = stepper.steps.find(step => step.stepName === actionButton.dataset.step);
        step?.navigateTo();
      }));

  }

  constructor () {
    const elements = [].slice.call(document.querySelectorAll(getCheckoutSelectors().stepsProgress.stepDesktop))
    this.steps = elements.map((element, index) => new Step(element, index, this));
    this.progressRing = ProgressRing.init();
  }

  setCurrent(step: number|Step): void {
    const stepElemento = step instanceof Step ? step : this.steps[step];
    if (stepElemento) {
      stepElemento.setCurrent();
      this.progressRing?.setProgress(stepElemento.index);
    }
  }

  toggleStep(step: number|Step) {
    const stepElemento = step instanceof Step ? step : this.steps[step];
    if (stepElemento) {
      const currentStep = this.steps.find(step => step.isCurrent())
      if (currentStep && stepElemento.index !== currentStep.index) {
        currentStep.removeCurrent()
        stepElemento.setCurrent()
        this.progressRing?.setProgress(stepElemento.index);
      }
    }
  }
}

class Step extends Elemento {
  private readonly content: HTMLElement|null;
  private readonly button: HTMLButtonElement|null;

  constructor (
    element: HTMLElement,
    public readonly index: number,
    private readonly stepsProgress: StepsProgress,
  ) {
    super(element);
    this.content = document.querySelector<HTMLElement>(`#${this.stepName}`)
    this.button = this.querySelector<HTMLButtonElement>('button');
  }

  get stepName(): string {
    return this.dataset.step ?? ''
  }

  isComplete(): boolean {
    return !!(this.content?.classList.contains('step--complete'))
  }

  isCurrent(): boolean {
    return !!(this.content?.classList.contains('step--current'));
  }

  setCurrent() {
    this.classList.add('checkout__steps--current');
    this.button?.classList.add('active');
    this.content?.classList.add('js-current-step', 'step--current');
  }

  removeCurrent() {
    this.content?.classList.remove('step--current', 'js-current-step')
  }

  setInactive() {
    this.button?.classList.remove('active');
  }

  setSuccessful() {
    this.classList.add('checkout__steps--success')
  }

  isReachable() {
    return !!(this.content?.classList.contains('step--reachable'))
  }

  setReachable() {
    const button = this.button;
    if (button) {
      button.classList.add('btn-link');
      button.addEventListener('click', () => this.stepsProgress.toggleStep(this));
      const spanNumber = button.previousElementSibling;
      spanNumber?.addEventListener('click', () => button.click())
    }
  }

  isUnreachable() {
    return !!(this.content?.classList.contains('step--unreachable'));
  }

  disable() {
    this.button?.setAttribute('disabled', 'true');
  }

  navigateTo() {
    this.button?.click();
  }
}

class ProgressRing extends Elemento {
  private readonly steps: Elemento[];
  private readonly stepsLength: number;

  public static init() {
    const selectors = getCheckoutSelectors().stepsProgress;
    const element = document.querySelector<HTMLElement>(selectors.progressRing);
    if (element) {
      const circleElement = element.querySelector<SVGCircleElement>(selectors.progressRingCircle)
      if (circleElement) {
        return new ProgressRing(element, circleElement, element.querySelector<SVGTextElement>(selectors.progressRingText));
      }
    }
    return null;
  }

  constructor (
    element: HTMLElement,
    private readonly circleElement: SVGCircleElement,
    private readonly text: SVGTextElement|null,
  ) {
    super(element);
    const elements = [].slice.call(document.querySelectorAll(getCheckoutSelectors().stepsProgress.stepMobile))
    this.steps = elements.map(element => new Elemento(element));
    this.stepsLength = this.steps.length;
  }

  setProgress (index: number) {
    this.hideShownStep();
    this.steps[index]?.show();
    this.advance(index + 1)
  }

  hideShownStep() {
    const shownResponsiveStep = document.querySelector(getCheckoutSelectors().stepsProgress.stepMobileShown);
    shownResponsiveStep?.classList.add('d-none');
  }

  private advance(step: number): void {
    const percent = (Math.min(step, this.stepsLength) / this.stepsLength) * 100;
    const offset = this.getCircleCircumference() - (percent / 100) * this.getCircleCircumference();

    this.circleElement.style.strokeDashoffset = offset.toString();
    this.circleElement.dataset.percent = String(percent);

    if (this.text) {
      this.text.innerHTML = `${Math.min(step, this.stepsLength)} / ${this.stepsLength}`;
    }
  }

  private getCircleRadius() {
    return Number(this.circleElement.getAttribute('r'));
  }

  private getCircleCircumference() {
    return this.getCircleRadius() * 2 * Math.PI;
  }
}