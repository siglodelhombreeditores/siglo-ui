// based on themes/_core/js/checkout-steps.js
import { getCheckoutSelectors } from "../../services/config/checkout";
import { getSiblingsNext, getSiblingsPrevious } from "../../services/element/element";
import { events } from "../../services/event/events";
import { prestashop } from "../../services/prestashop";

export class StepsAccordion {
  private readonly steps: NodeListOf<HTMLElement>;
  private readonly clickableSteps: HTMLElement[];

  static init(): void {
    const steps = new StepsAccordion();
    steps.on('click', event => {
      const clickedStep = StepsAccordion.getClickedStep(event);
      if (clickedStep) {
        if (!clickedStep.isUnreachable()) {
          steps.makeCurrent(clickedStep);
          if (clickedStep.hasContinueButton()) {
            clickedStep.disableAllAfter();
          } else {
            clickedStep.enableAllBefore();
          }
        }
        prestashop.emit(events.changedCheckoutStep, { event });
      }
    })
  }


  static getClickedStep(event: Event): Step|null {
    const step = (event.target as HTMLElement)?.closest<HTMLElement>(getCheckoutSelectors().step);
    return step ? new Step(step) : null;
  }

  constructor() {
    this.steps = document.querySelectorAll<HTMLElement>(getCheckoutSelectors().step);

    const current = document.querySelector<HTMLElement>(getCheckoutSelectors().currentStep);
    this.clickableSteps = current ? [current, ...getSiblingsPrevious(current)] : [];
  }

  on(event: string, listener: EventListenerOrEventListenerObject) {
    this.clickableSteps.forEach(clickableStep => clickableStep.addEventListener(event, listener))
  }

  makeCurrent(currentStep: Step) {
    this.steps.forEach(step => step.classList.remove('current', getCheckoutSelectors().currentStepToken))
    currentStep.makeCurrent();
  }
}

class Step {
  constructor(
    private readonly step: HTMLElement
  ) {}

  isUnreachable() {
    return this.step.classList.contains('unreachable');
  }

  makeCurrent() {
    this.step.classList.add('current', getCheckoutSelectors().currentStepToken);
  }

  hasContinueButton() {
    return this.step.querySelectorAll('button.continue').length > 0;
  }

  disableAllAfter() {
    const nextSteps = getSiblingsNext(this.step);
    for (const el of nextSteps) {
      el.classList.add('unreachable');
      el.classList.remove('complete');
      el.querySelector<HTMLElement>(getCheckoutSelectors().stepTitle)?.classList.add('not-allowed');
    }
  }

  enableAllBefore() {
    const nextSteps = getSiblingsNext(this.step, `${getCheckoutSelectors().step}.clickable`);
    for (const el of nextSteps) {
      el.classList.remove('unreachable');
      el.classList.add('complete');
      el.querySelector<HTMLElement>(getCheckoutSelectors().stepTitle)?.classList.remove('not-allowed');
    }
  }
}