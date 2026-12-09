/** El texto, o `fallback` si es `null`, `undefined` o está vacío. */
export function valueOrFallback(value: string | null | undefined, fallback: string) {
  return value?.trim() ? value : fallback
}
