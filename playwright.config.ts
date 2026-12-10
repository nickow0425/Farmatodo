/**
 * Configuracion global de Playwright del proyecto.
 *
 * Contenido: opciones del runner (paralelismo, timeouts, reporters), opciones comunes de los
 * contextos de navegador y la definicion de los dos proyectos de la suite.
 *
 * Responsabilidad: ser el unico punto donde se decide COMO se ejecutan las pruebas; los tests
 * y los page objects no contienen configuracion de entorno.
 *
 * Colabora con: `reporters/summary-reporter.ts` (resumen final), `tests/` (specs descubiertos
 * por `testDir`) y `package.json` (los scripts `test`, `test:ui`, `test:headed` y `report`
 * invocan al runner con este archivo).
 */
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // Carpeta raiz donde el runner busca specs; los dos proyectos filtran dentro de ella.
  testDir: './tests',
  // Solo los archivos *.spec.ts son tests; helpers, fixtures y datos del mismo directorio
  // (fixtures.ts, data/, word-frequency/helpers.ts) nunca se ejecutan como specs.
  testMatch: '**/*.spec.ts',
  // Cada test (no solo cada archivo) puede correr en su propio worker. Es seguro porque los
  // tests son independientes: cada uno abre su propia pagina y no comparte estado.
  fullyParallel: true,
  // En CI (variable CI definida) un `test.only` olvidado hace fallar la ejecucion en lugar de
  // dejar pasar la suite con la mayoria de los tests omitidos.
  forbidOnly: !!process.env.CI,
  // Sin reintentos: un fallo se reporta tal cual, de modo que un test inestable se vea y no
  // quede enmascarado por un segundo intento exitoso.
  retries: 0,
  // Tope por test (30 s). Cubre la navegacion inicial y el relleno del textarea con los textos
  // largos de T17 y T18; un test que lo supera indica un problema real, no lentitud normal.
  timeout: 30_000,
  // Tope de las aserciones `expect` (10 s). Tambien es el tiempo maximo que `expect.poll`
  // espera a que el contador del sitio converja al valor esperado tras escribir el texto.
  expect: { timeout: 10_000 },
  // Se combinan tres reporters:
  // - list: progreso test a test en consola.
  // - html: informe navegable en playwright-report/; `open: 'never'` evita que abra el
  //   navegador al terminar (necesario en CI y en ejecuciones desatendidas).
  // - summary-reporter propio: bloque final en espanol con ejecutados/pasados/fallidos.
  reporter: [['list'], ['html', { open: 'never' }], ['./reporters/summary-reporter.ts']],
  use: {
    // Permite que los page objects naveguen con rutas relativas (`page.goto('/')`).
    baseURL: 'https://wordcounter.net',
    // Fija el idioma del navegador para que el sitio no cambie textos ni formato numerico
    // segun la maquina donde se ejecute.
    locale: 'en-US',
    // Graba el trace de TODOS los tests (pasen o fallen). Es la evidencia paso a paso de la
    // ejecucion: acciones, capturas de cada instante, red y consola. Se abre desde el informe
    // HTML o desde la pestana Testing de VS Code (clic derecho > "Open trace").
    trace: 'on',
    // Captura de pantalla final de TODOS los tests: deja constancia visual del estado del
    // sitio (texto escrito, contadores y Keyword Density) al terminar cada escenario.
    screenshot: 'on',
  },
  projects: [
    {
      // Pruebas E2E de la parte 1 contra wordcounter.net. Usa el perfil de Chrome de
      // escritorio y solo toma los specs `word-counter*.spec.ts`.
      name: 'chromium',
      testMatch: '**/word-counter*.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      // Pruebas del analizador de frecuencia de palabras (parte 4). Es codigo Node puro, asi
      // que este proyecto no declara perfil de dispositivo ni lanza navegador alguno para
      // sus specs bajo `tests/word-frequency/`.
      name: 'unitarios',
      testMatch: '**/word-frequency/**/*.spec.ts',
    },
  ],
});
