import type { CharacterCounter } from './contracts';

const LINE_FEED = 0x0a;
const CARRIAGE_RETURN = 0x0d;

/**
 * Contador de caracteres por code points Unicode.
 *
 * Implementa `CharacterCounter`. Cuenta espacios y tabuladores, pero no los
 * saltos de linea (`\n`, `\r`).
 */
export class CodePointCharacterCounter implements CharacterCounter {
  /**
   * Cuenta los caracteres de un texto crudo.
   * @param text Texto sin normalizar.
   * @returns Numero de code points que no son salto de linea.
   */
  count(text: string): number {
    let total = 0;
    // Iterar una cadena recorre code points, no unidades UTF-16: un caracter fuera del plano basico (p. ej. un emoji) cuenta como 1 y no como 2.
    for (const character of text) {
      const codePoint = character.codePointAt(0);
      if (codePoint !== LINE_FEED && codePoint !== CARRIAGE_RETURN) {
        total++;
      }
    }
    return total;
  }
}
