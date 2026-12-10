/**
 * Tipos de datos compartidos por la automatizacion de wordcounter.net (parte 1).
 *
 * Contenido: `Keyword` (una fila de la lista de densidad de palabras tal como la muestra el
 * sitio) y `ScenarioData` (la definicion de un escenario de prueba).
 *
 * Responsabilidad: ser el contrato de datos entre capas sin contener logica. Lo producen y
 * consumen `parsers/keyword-parser.ts`, `pages/WordCounterPage.ts`, `tests/data/scenarios.ts`
 * y `tests/word-counter.spec.ts`. Mantenerlo aparte evita que la capa de datos dependa del
 * page object o al reves.
 */

/**
 * Una palabra de la lista "Keyword Density" ya interpretada a valores numericos.
 * Es el resultado de `parseKeyword` y, a la vez, la forma de los esperados en los escenarios,
 * de modo que se comparan directamente con `toEqual`.
 */
export interface Keyword {
  /** Palabra tal como la muestra el sitio (en minusculas; el sitio no distingue mayusculas). */
  readonly word: string;
  /** Numero de apariciones. */
  readonly count: number;
  /** Porcentaje entero que muestra el sitio junto al conteo, ya redondeado por el sitio. */
  readonly percentage: number;
}

/**
 * Definicion declarativa de un escenario: el texto a escribir y lo que el sitio debe mostrar.
 * Los tests se generan recorriendo una lista de estos objetos (pruebas guiadas por datos).
 */
export interface ScenarioData {
  /** Titulo del test (identificador "Tn - descripcion"); debe ser unico en la lista. */
  readonly name: string;
  /** Texto exacto que se escribe en el area de texto. */
  readonly text: string;
  /** Contador de palabras esperado. */
  readonly expectedWords: number;
  /** Contador de caracteres esperado (los saltos de linea no se cuentan). */
  readonly expectedCharacters: number;
  /**
   * Resultado esperado de la lista de keywords (opcional, con tres significados):
   * - ausente: el escenario no valida keywords;
   * - arreglo vacio: se espera el mensaje de lista vacia del sitio;
   * - arreglo con elementos: se espera ese top, en ese orden.
   */
  readonly expectedTopKeywords?: readonly Keyword[];
}
