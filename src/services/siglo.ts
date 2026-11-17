import type { Siglo } from '../types/siglo'

export const siglo = (window as unknown as { siglo: Siglo }).siglo;

/** Use in page-specific scripts to get the base type + extra page values. */
export function getSiglo<Extra extends object = {}>(): Siglo & Extra {
  return siglo as Siglo & Extra;
}