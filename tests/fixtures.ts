/**
 * Fixtures de Playwright para los tests de wordcounter.net.
 *
 * Contenido: el objeto `test` extendido con el fixture `wordCounter` y una sobrescritura del
 * fixture `page` que bloquea peticiones a terceros. Tambien reexporta `expect`.
 *
 * Responsabilidad: preparar el entorno de cada test (red controlada y pagina ya abierta) para
 * que los specs empiecen directamente en la accion que validan.
 *
 * Colabora con: `src/word-counter/pages/WordCounterPage.ts` (el fixture lo construye y abre) y
 * `tests/word-counter.spec.ts` (importa `test` y `expect` desde aqui en lugar de hacerlo
 * desde `@playwright/test`).
 */
import { test as base } from '@playwright/test';
import { WordCounterPage } from '../src/word-counter/pages/WordCounterPage';

/** Fixtures adicionales que este archivo agrega al `test` base. */
interface Fixtures {
  wordCounter: WordCounterPage;
}

// Dominio del sitio bajo prueba; cualquier peticion fuera de el se considera de terceros.
const SITE_HOST = 'wordcounter.net';

/**
 * `test` extendido que usan los specs. Cada test recibe su propia pagina y su propio
 * `WordCounterPage`, por lo que no comparten estado y pueden correr en paralelo.
 */
export const test = base.extend<Fixtures>({
  /**
   * Sobrescribe el fixture `page` para abortar toda peticion cuyo host no termine en
   * `wordcounter.net` (el dominio y sus subdominios).
   *
   * Se bloquean los terceros (anuncios, analitica, scripts externos) porque no forman parte
   * de lo que se prueba, ralentizan la carga y, al variar entre ejecuciones, vuelven la
   * carga impredecible. Con ellos fuera, el tiempo de carga depende solo del sitio y los
   * resultados son repetibles. Los recursos propios del sitio no se ven afectados.
   */
  page: async ({ page }, use) => {
    await page.route(
      (url) => url.hostname !== SITE_HOST && !url.hostname.endsWith(`.${SITE_HOST}`),
      (route) => route.abort(),
    );
    await use(page);
  },
  /**
   * Entrega un `WordCounterPage` con la pagina ya abierta y el area de texto editable
   * (`open()` espera esa condicion), de manera que cada test comience listo para escribir.
   * Depende del fixture `page` de arriba, asi que la pagina ya llega con el bloqueo activo.
   */
  wordCounter: async ({ page }, use) => {
    const wordCounter = new WordCounterPage(page);
    await wordCounter.open();
    await use(wordCounter);
  },
});

// Se reexporta para que los specs importen `test` y `expect` desde un unico modulo.
export { expect } from '@playwright/test';
