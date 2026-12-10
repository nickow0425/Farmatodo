import type {
  AnalysisResult,
  CharacterCounter,
  FrequencyCounter,
  FrequencySorter,
  ReportFormatter,
  TextReader,
  Tokenizer,
} from './contracts';

export interface AnalyzerDependencies {
  readonly reader: TextReader;
  readonly tokenizer: Tokenizer;
  readonly frequencyCounter: FrequencyCounter;
  readonly characterCounter: CharacterCounter;
  readonly sorter: FrequencySorter;
  readonly formatter: ReportFormatter;
}

export class WordFrequencyAnalyzer {
  constructor(private readonly dependencies: AnalyzerDependencies) {}

  async analyzeFile(filePath: string): Promise<string> {
    const text = await this.dependencies.reader.read(filePath);
    return this.dependencies.formatter.format(this.analyze(text));
  }

  analyze(text: string): AnalysisResult {
    const { tokenizer, frequencyCounter, characterCounter, sorter } = this.dependencies;
    const words = tokenizer.tokenize(text);
    return {
      totalWords: words.length,
      totalCharacters: characterCounter.count(text),
      frequencies: sorter.sort(frequencyCounter.count(words)),
    };
  }
}
