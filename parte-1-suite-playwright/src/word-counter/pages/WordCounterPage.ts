/**
 * Page object de la pagina principal de wordcounter.net.
 *
 * Contenido: la clase `WordCounterPage`, que expone las acciones y lecturas que necesitan los
 * tests (abrir la pagina, escribir texto, leer contadores y leer la lista de keywords).
 *
 * Responsabilidad: concentrar los selectores del sitio y la forma de leerlos. Si el HTML del
 * sitio cambia, solo se edita este archivo; los tests hablan en terminos del dominio
 * (palabras, caracteres, keywords) y no de IDs o clases CSS.
 *
 * Colabora con: `parsers/number-parser.ts` y `parsers/keyword-parser.ts` (convierten el texto
 * crudo del DOM en numeros y objetos `Keyword`), `types.ts` (tipo `Keyword`) y
 * `tests/fixtures.ts` (que construye la instancia y llama a `open()` antes de cada test).
 */
import { expect, type Locator, type Page } from '@playwright/test';
import { parseKeyword, type RawKeyword } from '../parsers/keyword-parser';
import { parseFormattedInteger } from '../parsers/number-parser';
import type { Keyword } from '../types';

/**
 * Encapsula la interaccion con la pagina del contador de palabras.
 *
 * Aplica responsabilidad unica: solo sabe localizar elementos y leer su contenido; la
 * interpretacion de los textos (miles, porcentajes) se delega en los parsers, y las aserciones
 * de negocio quedan en los specs. Los metodos de lectura NO esperan por si mismos a que el
 * sitio actualice sus contadores: devuelven el valor del instante, y es el test quien reintenta
 * con `expect.poll`.
 */
export class WordCounterPage {
  private readonly textArea: Locator;
  private readonly wordCount: Locator;
  private readonly characterCount: Locator;
  private readonly keywordItems: Locator;
  private readonly emptyKeywordsMessage: Locator;

  /**
   * Define los locators una sola vez. Los locators de Playwright son perezosos: no consultan
   * el DOM hasta que se usan, por lo que crearlos aqui no exige que la pagina este cargada.
   *
   * @param page Pagina de Playwright sobre la que opera el page object.
   */
  constructor(private readonly page: Page) {
    this.textArea = page.locator('#box');
    this.wordCount = page.locator('#word_count');
    this.characterCount = page.locator('#character_count');
    // Los items de keywords y el mensaje de lista vacia viven dentro del mismo panel del
    // acordeon "Keyword Density"; se acotan a el para no coincidir con otros elementos.
    const keywordPanel = page.locator('#kwd-accordion-data');
    this.keywordItems = keywordPanel.locator('a.list-group-item');
    this.emptyKeywordsMessage = keywordPanel.locator('.message_for_empty_panel');
  }

  /**
   * Abre la pagina principal del sitio (ruta `/` sobre el `baseURL` de la configuracion) y
   * espera a que el area de texto este lista para escribir.
   *
   * `goto` espera el evento `load` y despues `toBeEditable` confirma que el elemento que usan
   * todos los tests ya acepta entrada. Ninguna de las dos esperas garantiza que el sitio haya
   * terminado de enlazar sus manejadores de eventos (el sitio recalcula los contadores a
   * partir de eventos de foco y teclado); por eso los specs leen los contadores con
   * `expect.poll` y no asumen que se actualicen de inmediato.
   *
   * @throws Error si la navegacion falla o si el area de texto no queda editable dentro del
   * timeout de `expect`.
   */
  async open(): Promise<void> {
    await this.page.goto('/');
    await expect(this.textArea).toBeEditable();
  }

  /**
   * Reemplaza el contenido del area de texto por `text`. Usa `fill`, que asigna el valor
   * completo de una vez y dispara el evento de entrada, en lugar de simular tecla a tecla;
   * con los textos largos (decenas de miles de caracteres) esto evita una escritura lenta.
   * Pasar una cadena vacia limpia el area de texto.
   *
   * @param text Texto que debe quedar en el area de texto.
   * @throws Error si el area de texto no es localizable o editable dentro del timeout.
   */
  async typeText(text: string): Promise<void> {
    await this.textArea.fill(text);
  }

  /**
   * Lee el contador de palabras que muestra el sitio y lo convierte a numero (quitando el
   * separador de miles, por ejemplo "10,000" pasa a 10000).
   *
   * Es una lectura inmediata: justo despues de `typeText` el sitio puede no haber actualizado
   * aun el contador, por eso los specs la consultan dentro de `expect.poll`.
   *
   * @returns Numero de palabras mostrado.
   * @throws Error si el texto del contador no tiene un formato numerico reconocido.
   */
  async getWordCount(): Promise<number> {
    return parseFormattedInteger(await this.readText(this.wordCount));
  }

  /**
   * Lee el contador de caracteres que muestra el sitio y lo convierte a numero, con la misma
   * normalizacion de miles que `getWordCount` (por ejemplo "64,999" pasa a 64999).
   *
   * @returns Numero de caracteres mostrado.
   * @throws Error si el texto del contador no tiene un formato numerico reconocido.
   */
  async getCharacterCount(): Promise<number> {
    return parseFormattedInteger(await this.readText(this.characterCount));
  }

  /**
   * Lee las primeras `limit` filas de la lista de keywords, en el orden en que el sitio las
   * muestra.
   *
   * Toda la lista se extrae con un unico `evaluateAll`: la lectura ocurre en una sola
   * pasada dentro de la pagina y produce una instantanea coherente. Consultar fila por
   * fila con varios `textContent` abriria la posibilidad de mezclar datos de dos
   * renderizados si el sitio redibuja la lista entre una lectura y otra, y costaria un viaje
   * al navegador por cada campo. Ademas, `evaluateAll` no espera elementos: con la lista
   * vacia devuelve `[]` de inmediato, que es justo lo que se necesita en los escenarios sin
   * keywords.
   *
   * @param limit Cantidad maxima de filas a devolver (se recorta despues de leer todas).
   * @returns Arreglo de hasta `limit` keywords con conteo y porcentaje numericos; vacio si no
   * hay filas.
   * @throws Error si el texto de alguna fila leida no cumple el formato "N (P%)".
   */
  async getTopKeywords(limit: number): Promise<Keyword[]> {
    // Dentro de evaluateAll el codigo se ejecuta en el navegador, asi que solo se extraen
    // textos planos; el parseo a numeros se hace despues, ya en Node.
    const rawKeywords = await this.keywordItems.evaluateAll((items): RawKeyword[] =>
      items.map((item) => ({
        word: item.querySelector('.word')?.textContent ?? '',
        badge: item.querySelector('.badge')?.textContent ?? '',
      })),
    );
    return rawKeywords.slice(0, limit).map(parseKeyword);
  }

  /**
   * Indica si el mensaje de "lista de keywords vacia" esta visible en este instante.
   * No espera: `isVisible` responde de inmediato con el estado actual.
   *
   * @returns `true` si el mensaje esta visible, `false` en caso contrario.
   */
  async isEmptyKeywordsMessageVisible(): Promise<boolean> {
    return this.emptyKeywordsMessage.isVisible();
  }

  /**
   * Devuelve el texto del mensaje de lista vacia, sin espacios sobrantes en los extremos.
   *
   * @returns Texto del mensaje, o cadena vacia si el elemento no tiene contenido.
   * @throws Error si el elemento no aparece en el DOM antes de agotarse el timeout del test.
   */
  async getEmptyKeywordsMessage(): Promise<string> {
    return (await this.emptyKeywordsMessage.textContent())?.trim() ?? '';
  }

  /** Devuelve el texto de un locator, usando cadena vacia cuando `textContent` es `null`. */
  private async readText(locator: Locator): Promise<string> {
    return (await locator.textContent()) ?? '';
  }
}
