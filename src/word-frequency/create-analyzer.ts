import { CodePointCharacterCounter } from './character-counter';
import { MapFrequencyCounter } from './frequency-counter';
import { FrequencyDescendingAlphabeticalSorter } from './frequency-sorter';
import { PlainTextReportFormatter } from './report-formatter';
import { TextFileReader } from './text-file-reader';
import { WordFrequencyAnalyzer } from './word-frequency-analyzer';
import { WordTokenizer } from './word-tokenizer';

/**
 * Raiz de composicion: unico lugar que conoce las implementaciones
 * concretas y las inyecta en el analizador.
 *
 * @returns Analizador listo para usar con la configuracion por defecto.
 */
export function createAnalyzer(): WordFrequencyAnalyzer {
  return new WordFrequencyAnalyzer({
    reader: new TextFileReader(),
    tokenizer: new WordTokenizer(),
    frequencyCounter: new MapFrequencyCounter(),
    characterCounter: new CodePointCharacterCounter(),
    sorter: new FrequencyDescendingAlphabeticalSorter(),
    formatter: new PlainTextReportFormatter(),
  });
}
