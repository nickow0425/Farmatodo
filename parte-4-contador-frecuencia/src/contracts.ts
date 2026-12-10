/**
 * Contratos del modulo de frecuencia de palabras.
 *
 * Cada interfaz describe una unica responsabilidad del pipeline
 * (leer, tokenizar, contar, ordenar, formatear). `WordFrequencyAnalyzer`
 * depende solo de estas abstracciones, de modo que cada pieza se puede
 * sustituir o simular en pruebas sin tocar al resto.
 */

/** Palabra normalizada junto con el numero de veces que aparece. */
export interface WordFrequency {
  readonly word: string;
  readonly count: number;
}

/** Resultado del analisis de un texto, previo a darle formato. */
export interface AnalysisResult {
  /** Total de palabras del texto (con repeticiones). */
  readonly totalWords: number;
  /** Total de caracteres del texto crudo, sin contar saltos de linea. */
  readonly totalCharacters: number;
  /** Palabras distintas ya ordenadas para el histograma. */
  readonly frequencies: readonly WordFrequency[];
}

/** Obtiene el contenido de texto a analizar desde una ruta. */
export interface TextReader {
  /**
   * Lee el texto de un archivo.
   * @param filePath Ruta del archivo.
   * @returns Contenido del archivo como cadena.
   * @throws Error descriptivo si el archivo no se puede leer.
   */
  read(filePath: string): Promise<string>;
}

/** Divide un texto en palabras normalizadas. */
export interface Tokenizer {
  /**
   * @param text Texto crudo.
   * @returns Palabras normalizadas, en orden de aparicion y con repeticiones.
   */
  tokenize(text: string): string[];
}

/** Acumula cuantas veces aparece cada palabra. */
export interface FrequencyCounter {
  /**
   * @param words Palabras ya normalizadas.
   * @returns Mapa palabra -> numero de apariciones.
   */
  count(words: readonly string[]): Map<string, number>;
}

/** Cuenta los caracteres de un texto crudo. */
export interface CharacterCounter {
  /**
   * @param text Texto crudo.
   * @returns Numero de caracteres, sin contar saltos de linea.
   */
  count(text: string): number;
}

/** Ordena las frecuencias para construir el histograma. */
export interface FrequencySorter {
  /**
   * @param frequencies Mapa palabra -> apariciones.
   * @returns Lista ordenada de mayor a menor frecuencia.
   */
  sort(frequencies: ReadonlyMap<string, number>): WordFrequency[];
}

/** Convierte un resultado de analisis en el texto de salida. */
export interface ReportFormatter {
  /**
   * @param result Resultado del analisis.
   * @returns Texto del reporte, sin salto de linea final.
   */
  format(result: AnalysisResult): string;
}
