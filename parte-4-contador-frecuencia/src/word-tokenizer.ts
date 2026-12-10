import type { Tokenizer } from './contracts';

/**
 * Una palabra es una secuencia de letras, digitos o marcas combinantes
 * (Unicode), que puede contener apostrofes (recto o tipografico) o guiones
 * internos siempre que haya caracteres alfanumericos a ambos lados.
 * Cualquier otro caracter actua como separador.
 */
const WORD_PATTERN = /[\p{L}\p{N}\p{M}]+(?:['\u2019-][\p{L}\p{N}\p{M}]+)*/gu;

/**
 * Tokenizador que normaliza el texto y extrae sus palabras.
 *
 * Implementa `Tokenizer`; lo usa `WordFrequencyAnalyzer`. Una pasada lineal
 * sobre el texto: O(n).
 */
export class WordTokenizer implements Tokenizer {
  /**
   * Extrae las palabras de un texto, sin distinguir mayusculas.
   * @param text Texto crudo.
   * @returns Palabras en minuscula, en orden de aparicion y con repeticiones.
   */
  tokenize(text: string): string[] {
    // NFC unifica "e" + tilde combinante con "é", y asi ambas formas cuentan como la misma palabra.
    const normalized = text.normalize('NFC').toLowerCase();
    return Array.from(normalized.matchAll(WORD_PATTERN), (match) => match[0]);
  }
}
