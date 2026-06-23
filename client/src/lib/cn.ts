type ClassValue = string | number | false | null | undefined;

/** Minimal class combiner — joins truthy class names with a space. */
export const cn = (...values: ClassValue[]): string =>
  values.filter(Boolean).join(' ');
