/**
 * Conversion de numeros enteros con separador de miles (texto del DOM) a `number`.
 *
 * Contenido: la funcion `parseFormattedInteger`.
 *
 * Responsabilidad: ser la unica logica que interpreta cifras mostradas por el sitio. Es una
 * funcion pura y sin dependencias del navegador, por lo que se reutiliza para los contadores
 * y para el conteo de cada keyword.
 *
 * Colabora con: `pages/WordCounterPage.ts` (contadores) y `keyword-parser.ts` (conteo de cada
 * keyword).
 */

// Dos formas validas: miles agrupados de a tres con coma ("1,234", "10,000", "64,999") o un
// entero sin separadores ("0", "55", "1000"). Rechaza decimales, comas mal ubicadas ("1,23"),
// signos y cadenas vacias.
const THOUSANDS_FORMAT = /^\d{1,3}(,\d{3})+$|^\d+$/;

/**
 * Convierte un entero tal como lo muestra el sitio ("64,999") en un `number` (64999).
 *
 * Se normaliza el separador de miles porque el sitio formatea los conteos grandes con coma y
 * `Number("64,999")` devolveria `NaN`. Antes de convertir se valida el formato completo:
 * asi un valor inesperado (vacio, con punto decimal, con texto) falla de forma explicita en
 * lugar de producir un `0` o un `NaN` silencioso que podria coincidir con un esperado erroneo.
 *
 * @param raw Texto leido del DOM; se ignoran los espacios al inicio y al final.
 * @returns El valor entero sin separadores.
 * @throws Error si el texto no es un entero plano ni un entero con miles agrupados.
 */
export function parseFormattedInteger(raw: string): number {
  const trimmed = raw.trim();
  if (!THOUSANDS_FORMAT.test(trimmed)) {
    throw new Error(`Valor numerico no reconocido: "${raw}"`);
  }
  return Number(trimmed.replaceAll(',', ''));
}
