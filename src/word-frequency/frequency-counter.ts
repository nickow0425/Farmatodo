import type { FrequencyCounter } from './contracts';

export class MapFrequencyCounter implements FrequencyCounter {
  count(words: readonly string[]): Map<string, number> {
    const frequencies = new Map<string, number>();
    for (const word of words) {
      frequencies.set(word, (frequencies.get(word) ?? 0) + 1);
    }
    return frequencies;
  }
}
