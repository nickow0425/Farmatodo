import type { FrequencySorter, WordFrequency } from './contracts';

/**
 * Comparador de texto sensible al espanol (la "ñ" va entre "n" y "o").
 * Es determinista y no depende del locale del sistema donde se ejecute.
 */
const spanishCollator = new Intl.Collator('es');

/**
 * Ordena por frecuencia descendente y desempata alfabeticamente.
 *
 * Implementa `FrequencySorter`. Ordenar k palabras distintas cuesta O(k log k).
 */
export class FrequencyDescendingAlphabeticalSorter implements FrequencySorter {
  /**
   * @param frequencies Mapa palabra -> apariciones.
   * @returns Lista nueva ordenada; el mapa de entrada no se modifica.
   */
  sort(frequencies: ReadonlyMap<string, number>): WordFrequency[] {
    return Array.from(frequencies, ([word, count]) => ({ word, count })).sort(
      // Si las frecuencias difieren, la resta decide (mayor primero); si son iguales vale 0 y se desempata alfabeticamente.
      (a, b) => b.count - a.count || spanishCollator.compare(a.word, b.word),
    );
  }
}
