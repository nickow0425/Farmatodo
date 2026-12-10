import type {
  AnalysisResult,
  CharacterCounter,
  FrequencyCounter,
  FrequencySorter,
  ReportFormatter,
  TextReader,
  Tokenizer,
} from './contracts';

/** Colaboradores que necesita el analizador, inyectados por constructor. */
export interface AnalyzerDependencies {
  readonly reader: TextReader;
  readonly tokenizer: Tokenizer;
  readonly frequencyCounter: FrequencyCounter;
  readonly characterCounter: CharacterCounter;
  readonly sorter: FrequencySorter;
  readonly formatter: ReportFormatter;
}

/**
 * Orquestador del caso de uso: leer, tokenizar, contar, ordenar y formatear.
 *
 * No contiene reglas de negocio propias: solo coordina a sus colaboradores,
 * que recibe por constructor (inversion de dependencias). La CLI lo invoca y
 * las pruebas pueden inyectar dobles.
 */
export class WordFrequencyAnalyzer {
  /** @param dependencies Colaboradores del pipeline. */
  constructor(private readonly dependencies: AnalyzerDependencies) {}

  /**
   * Analiza un archivo y devuelve el reporte listo para imprimir.
   * @param filePath Ruta del archivo de texto.
   * @returns Reporte formateado, sin salto de linea final.
   * @throws TextFileError si el archivo no se puede leer.
   */
  async analyzeFile(filePath: string): Promise<string> {
    const text = await this.dependencies.reader.read(filePath);
    return this.dependencies.formatter.format(this.analyze(text));
  }

  /**
   * Analiza un texto ya cargado en memoria.
   * @param text Texto crudo.
   * @returns Totales y frecuencias ordenadas.
   */
  analyze(text: string): AnalysisResult {
    const { tokenizer, frequencyCounter, characterCounter, sorter } = this.dependencies;
    const words = tokenizer.tokenize(text);
    return {
      totalWords: words.length,
      // Los caracteres se cuentan sobre el texto crudo, no sobre el normalizado.
      totalCharacters: characterCounter.count(text),
      frequencies: sorter.sort(frequencyCounter.count(words)),
    };
  }
}
