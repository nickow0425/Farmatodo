import type { FrequencySorter, WordFrequency } from './contracts';

const spanishCollator = new Intl.Collator('es');

export class FrequencyDescendingAlphabeticalSorter implements FrequencySorter {
  sort(frequencies: ReadonlyMap<string, number>): WordFrequency[] {
    return Array.from(frequencies, ([word, count]) => ({ word, count })).sort(
      (a, b) => b.count - a.count || spanishCollator.compare(a.word, b.word),
    );
  }
}
