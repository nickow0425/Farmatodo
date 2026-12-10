import type { FrequencyCounter } from './contracts';

/**
 * Contador de frecuencias basado en `Map`.
 *
 * Implementa `FrequencyCounter`. Cada insercion y consulta en el `Map` es
 * O(1) esperado, por lo que contar m palabras cuesta O(m).
 */
export class MapFrequencyCounter implements FrequencyCounter {
  /**
   * Cuenta las apariciones de cada palabra.
   * @param words Palabras ya normalizadas.
   * @returns Mapa palabra -> apariciones; contiene solo las palabras distintas (k entradas).
   */
  count(words: readonly string[]): Map<string, number> {
    const frequencies = new Map<string, number>();
    for (const word of words) {
      frequencies.set(word, (frequencies.get(word) ?? 0) + 1);
    }
    return frequencies;
  }
}
