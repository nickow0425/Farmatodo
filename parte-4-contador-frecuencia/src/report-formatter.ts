import type { AnalysisResult, ReportFormatter } from './contracts';

/**
 * Formateador de texto plano del reporte.
 *
 * Implementa `ReportFormatter`. Formato de salida:
 *
 *     14 words
 *     99 characters
 *
 *     farmatodo: 6
 *     cuida: 3
 */
export class PlainTextReportFormatter implements ReportFormatter {
  /**
   * @param result Resultado del analisis.
   * @returns Totales, una linea en blanco y una linea `palabra: n` por palabra
   *   distinta. Si no hay palabras, solo las dos lineas de totales. No incluye
   *   salto de linea final.
   */
  format({ totalWords, totalCharacters, frequencies }: AnalysisResult): string {
    const summary = [`${totalWords} words`, `${totalCharacters} characters`];
    if (frequencies.length === 0) {
      return summary.join('\n');
    }
    const histogram = frequencies.map(({ word, count }) => `${word}: ${count}`);
    return [...summary, '', ...histogram].join('\n');
  }
}
