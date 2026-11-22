export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export const mergeConfig = <T extends object>(base: T, over?: DeepPartial<T>): T => {
  const out: any = { ...base };
  for (const key in over) {
    const v = (over as any)[key];
    out[key] =
      v && typeof v === 'object' && !Array.isArray(v)
        ? mergeConfig((base as any)[key], v)
        : v ?? (base as any)[key];
  }
  return out;
};