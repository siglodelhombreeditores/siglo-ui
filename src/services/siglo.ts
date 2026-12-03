import type { Siglo } from '../types/siglo'

export let siglo = (window as unknown as { siglo: Siglo }).siglo;

/** Use in page-specific scripts to get the base type + extra page values. */
export function getSiglo<Extra extends object = {}>(): Siglo & Extra {
  return siglo as Siglo & Extra;
}

export function sigloSheUpgrade() {
  siglo = proxifySiglo(siglo);
}

export function proxifySiglo(base: Siglo) {
  return new Proxy(base, {
    get(target, prop, receiver) {
      if (prop in target) {
        return Reflect.get(target, prop, receiver);
      }
      const legacy = (window as unknown as { she?: Record<string, unknown> }).she;
      if (legacy && prop in legacy) {
        return legacy[prop as string];
      }
      return undefined;
    },
    has(target, prop) {
      const w = window as unknown as { she?: Record<string, unknown> };
      return prop in target || (!!w.she && prop in w.she);
    },
  });
}