import type { AnalysisResult, ReportFormatter } from './contracts';

export class PlainTextReportFormatter implements ReportFormatter {
  format({ totalWords, totalCharacters, frequencies }: AnalysisResult): string {
    const summary = [`${totalWords} words`, `${totalCharacters} characters`];
    if (frequencies.length === 0) {
      return summary.join('\n');
    }
    const histogram = frequencies.map(({ word, count }) => `${word}: ${count}`);
    return [...summary, '', ...histogram].join('\n');
  }
}
