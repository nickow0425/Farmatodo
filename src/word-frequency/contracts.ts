export interface WordFrequency {
  readonly word: string;
  readonly count: number;
}

export interface AnalysisResult {
  readonly totalWords: number;
  readonly totalCharacters: number;
  readonly frequencies: readonly WordFrequency[];
}

export interface TextReader {
  read(filePath: string): Promise<string>;
}

export interface Tokenizer {
  tokenize(text: string): string[];
}

export interface FrequencyCounter {
  count(words: readonly string[]): Map<string, number>;
}

export interface CharacterCounter {
  count(text: string): number;
}

export interface FrequencySorter {
  sort(frequencies: ReadonlyMap<string, number>): WordFrequency[];
}

export interface ReportFormatter {
  format(result: AnalysisResult): string;
}
