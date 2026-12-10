const THOUSANDS_FORMAT = /^\d{1,3}(,\d{3})+$|^\d+$/;

export function parseFormattedInteger(raw: string): number {
  const trimmed = raw.trim();
  if (!THOUSANDS_FORMAT.test(trimmed)) {
    throw new Error(`Valor numerico no reconocido: "${raw}"`);
  }
  return Number(trimmed.replaceAll(',', ''));
}
