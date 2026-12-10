/**
 * Conversion de una fila de la lista "Keyword Density" (textos crudos) a un objeto `Keyword`.
 *
 * Contenido: la interfaz `RawKeyword` y la funcion `parseKeyword`.
 *
 * Responsabilidad: interpretar el texto de la insignia ("badge") de cada fila. Es logica pura,
 * sin acceso al navegador, de modo que el page object solo extrae textos y este modulo los
 * convierte a tipos numericos.
 *
 * Colabora con: `pages/WordCounterPage.ts` (produce los `RawKeyword` y usa `parseKeyword`),
 * `number-parser.ts` (conversion del conteo) y `types.ts` (tipo `Keyword` resultante).
 */
import type { Keyword } from '../types';
import { parseFormattedInteger } from './number-parser';

// Formato de la insignia: "<conteo> (<porcentaje>%)", por ejemplo "3 (19%)" o "5,000 (50%)".
// Grupo 1: conteo (digitos y comas, la validacion estricta la hace parseFormattedInteger).
// Grupo 2: porcentaje entero. Se toleran espacios alrededor.
const BADGE_FORMAT = /^\s*([\d,]+)\s*\((\d+)%\)\s*$/;

/**
 * Textos tal como salen del DOM para una fila de keywords, antes de interpretarlos.
 * Se separa del tipo `Keyword` para que la extraccion en el navegador solo transporte
 * cadenas simples.
 */
export interface RawKeyword {
  /** Contenido del elemento de la palabra. */
  readonly word: string;
  /** Contenido de la insignia con conteo y porcentaje, por ejemplo "3 (19%)". */
  readonly badge: string;
}

/**
 * Convierte una fila cruda en un `Keyword`: la palabra sin espacios en los extremos, el
 * conteo con el separador de miles ya normalizado y el porcentaje como entero.
 *
 * @param raw Fila con la palabra y el texto de su insignia.
 * @returns El `Keyword` con valores numericos.
 * @throws Error si la insignia no cumple el formato "<conteo> (<porcentaje>%)" o si el
 * conteo no es un entero valido segun `parseFormattedInteger`.
 */
export function parseKeyword({ word, badge }: RawKeyword): Keyword {
  const match = BADGE_FORMAT.exec(badge);
  // Se verifica cada grupo de captura ademas del resultado de la regex: con
  // `noUncheckedIndexedAccess` los grupos pueden ser `undefined` para el compilador.
  if (!match?.[1] || !match[2]) {
    throw new Error(`Formato de keyword no reconocido: "${badge}"`);
  }
  return {
    word: word.trim(),
    count: parseFormattedInteger(match[1]),
    percentage: Number(match[2]),
  };
}
