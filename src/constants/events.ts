export interface PrestashopEventMap {
  handleError: [payload: {eventType: string; resp: any}],
  quickviewOpened: [],
  responsiveUpdate: [mobile: boolean];
  // TODO reason no es DOMStringMap
  updateCart: [payload: { quantity: string, reason: DOMStringMap, resp: any }],
  // ejemplos
  // updateCart: [reason: string, resp?: unknown];
  // ready: []; // no envia nada
}

export const events = {
  handleError: 'handleError',
  quickviewOpened: 'quickviewOpened',
  responsiveUpdate: "responsiveUpdate",
  updateCart: 'updateCart',
} as const satisfies Record<string, keyof PrestashopEventMap>;