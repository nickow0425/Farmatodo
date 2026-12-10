/**
 * Specs E2E de wordcounter.net (parte 1): contadores de palabras y caracteres y lista de
 * keywords ("Keyword Density").
 *
 * Contenido: tres grupos de tests generados a partir de los escenarios de `data/scenarios.ts`
 * (pruebas guiadas por datos). Cada escenario escribe un texto y compara lo que muestra el
 * sitio con los esperados del escenario.
 *   1. "Palabras y caracteres": se ejecuta para TODOS los escenarios.
 *   2. "Keyword Density - lista vacia": escenarios cuyo `expectedTopKeywords` es `[]`.
 *   3. "Keyword Density - palabras mas repetidas": escenarios con un top no vacio.
 *
 * Responsabilidad: describir el comportamiento esperado; no contiene selectores ni parseo
 * (eso vive en `WordCounterPage` y los parsers) ni datos (viven en `scenarios.ts`).
 *
 * Colabora con: `tests/fixtures.ts` (fixture `wordCounter` con la pagina ya abierta),
 * `tests/data/scenarios.ts` (escenarios y constantes) y `playwright.config.ts` (proyecto
 * `chromium`, que toma este archivo por el patron `word-counter*.spec.ts`).
 */
import { expect, test } from './fixtures';
import { EMPTY_KEYWORDS_MESSAGE, TOP_KEYWORDS_LIMIT, scenarios } from './data/scenarios';

// `expect` en modo suave: un fallo se registra y el test continua con la siguiente asercion,
// marcando el test como fallido al final. Se usa donde hay varias comprobaciones
// independientes sobre la misma entrada, para que un solo test muestre todas las
// discrepancias (por ejemplo, palabras Y caracteres incorrectos) en lugar de solo la primera.
const softExpect = expect.configure({ soft: true });

// Particion de los escenarios segun su `expectedTopKeywords`:
// - withKeywords: los que validan keywords (el campo esta presente).
// - emptyKeywordScenarios: esperan lista vacia (arreglo de longitud 0).
// - rankedKeywordScenarios: esperan un top con al menos un elemento.
const withKeywords = scenarios.filter(({ expectedTopKeywords }) => expectedTopKeywords);
const emptyKeywordScenarios = withKeywords.filter(
  ({ expectedTopKeywords }) => expectedTopKeywords?.length === 0,
);
const rankedKeywordScenarios = withKeywords.filter(
  ({ expectedTopKeywords }) => (expectedTopKeywords?.length ?? 0) > 0,
);

// Valida los dos contadores del sitio para cada escenario.
test.describe('Palabras y caracteres', () => {
  for (const scenario of scenarios) {
    test(scenario.name, async ({ wordCounter }) => {
      await wordCounter.typeText(scenario.text);

      // Se usa `expect.poll` y no `toHaveText` porque lo que se compara es un NUMERO ya
      // normalizado (el sitio muestra "10,000" y `getWordCount` lo devuelve como 10000), no
      // el texto del elemento. `poll` reejecuta la lectura completa hasta que el valor
      // coincide o se agota el timeout de `expect`; asi tolera que el sitio recalcule el
      // contador un instante despues de escribir. Solo se reintenta cuando el valor leido
      // no coincide; si la lectura lanza una excepcion (por ejemplo, un elemento ausente),
      // `poll` la propaga de inmediato y el test falla sin esperar el timeout.
      // Las dos aserciones son suaves: si fallan ambas, el informe muestra las dos.
      await softExpect
        .poll(() => wordCounter.getWordCount(), { message: 'numero de palabras' })
        .toBe(scenario.expectedWords);
      await softExpect
        .poll(() => wordCounter.getCharacterCount(), { message: 'numero de caracteres' })
        .toBe(scenario.expectedCharacters);
    });
  }
});

// Escenarios sin texto (hoy T1): el sitio debe mostrar su mensaje de lista vacia y ninguna
// fila de keywords.
test.describe('Keyword Density - lista vacia', () => {
  for (const scenario of emptyKeywordScenarios) {
    test(scenario.name, async ({ wordCounter }) => {
      await wordCounter.typeText(scenario.text);

      // Tres comprobaciones independientes sobre el mismo estado (mensaje visible, texto del
      // mensaje y lista sin filas), por eso son suaves: un fallo no oculta a los demas.
      await softExpect
        .poll(() => wordCounter.isEmptyKeywordsMessageVisible(), {
          message: 'mensaje de lista vacia visible',
        })
        .toBe(true);
      await softExpect
        .poll(() => wordCounter.getEmptyKeywordsMessage(), { message: 'texto del mensaje' })
        .toBe(EMPTY_KEYWORDS_MESSAGE);
      await softExpect
        .poll(() => wordCounter.getTopKeywords(TOP_KEYWORDS_LIMIT), { message: 'keywords' })
        .toEqual([]);
    });
  }
});

// Escenarios con ranking: se compara el top completo (palabra, conteo y porcentaje, en orden).
test.describe('Keyword Density - palabras mas repetidas', () => {
  for (const scenario of rankedKeywordScenarios) {
    test(scenario.name, async ({ wordCounter }) => {
      await wordCounter.typeText(scenario.text);

      // Aqui hay una unica asercion: la lista completa. Es estricta (no suave) porque no
      // queda nada que comprobar despues y un fallo debe detener el test de inmediato.
      // `toEqual` sobre el arreglo entero cubre palabra, conteo, porcentaje y orden a la vez.
      await expect
        .poll(() => wordCounter.getTopKeywords(TOP_KEYWORDS_LIMIT), {
          message: 'top de palabras mas repetidas con su conteo y porcentaje',
        })
        .toEqual(scenario.expectedTopKeywords);
    });
  }
});
