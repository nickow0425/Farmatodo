import { stripVTControlCharacters } from 'node:util';
import type { FullResult, Reporter, Suite, TestCase } from '@playwright/test/reporter';

interface FailedScenario {
  readonly title: string;
  readonly error: string;
}

export default class SummaryReporter implements Reporter {
  private tests: TestCase[] = [];

  onBegin(_config: unknown, suite: Suite): void {
    this.tests = suite.allTests();
  }

  onEnd(result: FullResult): void {
    const passed = this.tests.filter((test) => this.isPassed(test)).length;
    const skipped = this.tests.filter((test) => test.outcome() === 'skipped').length;
    const failures = this.collectFailures();
    const executed = this.tests.length - skipped;

    const lines = [
      '',
      '==================== RESUMEN DE EJECUCION ====================',
      `Escenarios ejecutados : ${executed}`,
      `Escenarios pasados    : ${passed}`,
      `Escenarios fallidos   : ${failures.length}`,
      ...(skipped > 0 ? [`Escenarios omitidos   : ${skipped}`] : []),
      `Estado global         : ${result.status}`,
    ];

    if (failures.length > 0) {
      lines.push('', 'Detalle de fallos:');
      failures.forEach(({ title, error }, index) => {
        lines.push(
          `  ${index + 1}. ${title}`,
          ...error.split('\n').map((line) => `       ${line}`),
        );
      });
    }
    lines.push('==============================================================', '');

    process.stdout.write(lines.join('\n'));
  }

  printsToStdio(): boolean {
    return false;
  }

  private isPassed(test: TestCase): boolean {
    return test.outcome() === 'expected' || test.outcome() === 'flaky';
  }

  private collectFailures(): FailedScenario[] {
    return this.tests
      .filter((test) => test.outcome() === 'unexpected')
      .map((test) => ({
        title: test.titlePath().slice(3).join(' > '),
        error: this.describeError(test),
      }));
  }

  private describeError(test: TestCase): string {
    const lastResult = test.results.at(-1);
    const messages = (lastResult?.errors ?? []).map(
      (error) => error.message ?? 'Error sin mensaje',
    );
    return stripVTControlCharacters(messages.join('\n')).trim() || 'Error sin descripcion';
  }
}
