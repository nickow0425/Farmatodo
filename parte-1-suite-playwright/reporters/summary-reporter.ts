/**
 * Reporter personalizado que imprime un resumen final de la ejecucion en espanol.
 *
 * Contenido: la clase `SummaryReporter` (export por defecto, como exige Playwright para
 * reporters cargados por ruta) y la interfaz interna `FailedScenario`.
 *
 * Responsabilidad: unicamente presentar el resultado agregado (ejecutados, pasados, fallidos,
 * omitidos, estado global y detalle de cada fallo). No genera archivos ni altera el resultado
 * de la ejecucion.
 *
 * Colabora con: `playwright.config.ts`, donde se registra junto a los reporters `list` y
 * `html`. Los dos primeros muestran progreso e informe; este agrega el bloque final.
 */
import { stripVTControlCharacters } from 'node:util';
import type { FullResult, Reporter, Suite, TestCase } from '@playwright/test/reporter';

/** Escenario fallido ya preparado para imprimirse: titulo legible y mensaje sin colores. */
interface FailedScenario {
  readonly title: string;
  readonly error: string;
}

/**
 * Implementa la interfaz `Reporter` de Playwright usando solo dos hooks (`onBegin` y `onEnd`).
 * Tiene una unica razon de cambio, el formato del resumen (principio de responsabilidad
 * unica); el calculo de cada contador se delega en metodos privados pequenos.
 */
export default class SummaryReporter implements Reporter {
  // Todos los tests de la ejecucion (de todos los proyectos), capturados en `onBegin`.
  private tests: TestCase[] = [];

  /**
   * Hook que Playwright invoca una vez, antes de ejecutar el primer test. Guarda la lista
   * plana de todos los tests para consultarla al terminar; el primer parametro (config) no se
   * necesita.
   *
   * @param _config Configuracion resuelta del runner (no se usa).
   * @param suite Suite raiz con todos los proyectos y archivos descubiertos.
   */
  onBegin(_config: unknown, suite: Suite): void {
    this.tests = suite.allTests();
  }

  /**
   * Hook que Playwright invoca una vez al terminar toda la ejecucion. Construye el bloque de
   * texto a partir del resultado de cada test y lo escribe de una sola vez en stdout.
   *
   * Contadores: "pasados" incluye los tests `expected` y los `flaky` (pasaron tras reintento);
   * "omitidos" son los `skipped`; "ejecutados" es el total descubierto menos los omitidos; y
   * "fallidos" son los de resultado `unexpected`. La linea de omitidos solo aparece si hay al
   * menos uno. El "estado global" es el `status` que reporta Playwright (passed, failed,
   * timedout o interrupted).
   *
   * @param result Resultado global de la ejecucion; de el se toma el estado global.
   */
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

    // Solo si hubo fallos se anade el detalle: numero, titulo del escenario y su mensaje de
    // error con sangria para distinguirlo del titulo.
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

    // Una unica escritura con el bloque completo evita que otras salidas se intercalen en
    // medio del resumen.
    process.stdout.write(lines.join('\n'));
  }

  /**
   * Indica a Playwright que este reporter no gestiona la salida de progreso por consola.
   * Esa tarea la cumple el reporter `list`; este solo imprime el bloque final.
   *
   * @returns Siempre `false`.
   */
  printsToStdio(): boolean {
    return false;
  }

  /**
   * Un test cuenta como pasado si su resultado fue el esperado o si fue `flaky` (fallo y
   * paso en un reintento). Con `retries: 0` los `flaky` no ocurren, pero se contemplan para
   * que el resumen siga siendo correcto si se activan los reintentos.
   */
  private isPassed(test: TestCase): boolean {
    return test.outcome() === 'expected' || test.outcome() === 'flaky';
  }

  /**
   * Reune los tests con resultado `unexpected` (fallaron sin reintento exitoso).
   *
   * El titulo se arma con `titlePath().slice(3)`: la ruta que entrega Playwright empieza con
   * tres niveles (suite raiz vacia, nombre del proyecto y archivo del spec) que no aportan
   * al lector; lo que queda es el bloque `describe` y el nombre del test, unidos con " > ".
   */
  private collectFailures(): FailedScenario[] {
    return this.tests
      .filter((test) => test.outcome() === 'unexpected')
      .map((test) => ({
        title: test.titlePath().slice(3).join(' > '),
        error: this.describeError(test),
      }));
  }

  /**
   * Devuelve el texto de error de un test fallido, tomado del ultimo intento ejecutado.
   * Une los mensajes de todos los errores de ese intento (las aserciones suaves pueden
   * producir varios) y elimina las secuencias de color ANSI para que el texto sea legible
   * en archivos de log. Si no hay mensajes usa un texto de respaldo.
   */
  private describeError(test: TestCase): string {
    const lastResult = test.results.at(-1);
    const messages = (lastResult?.errors ?? []).map(
      (error) => error.message ?? 'Error sin mensaje',
    );
    return stripVTControlCharacters(messages.join('\n')).trim() || 'Error sin descripcion';
  }
}
