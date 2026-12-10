/**
 * Datos de prueba de wordcounter.net (parte 1): catalogo de escenarios y constantes asociadas.
 *
 * Contenido: la lista `scenarios` (texto de entrada + palabras, caracteres y keywords
 * esperados), `EMPTY_KEYWORDS_MESSAGE` y `TOP_KEYWORDS_LIMIT`.
 *
 * Responsabilidad: separar los datos de la logica de los tests. Para agregar un caso basta con
 * anadir un objeto a `scenarios`; el spec genera el test sin cambios. Los esperados son
 * valores contados manualmente a partir del texto de entrada, no copiados de la salida del
 * sitio; en los escenarios largos se derivan por aritmetica (ver las constantes).
 *
 * Reglas de conteo que aplican los esperados (verificadas contra el sitio):
 * - palabra: secuencia separada por espacios o saltos de linea;
 * - caracter: todo lo visible, incluidos espacios y signos de puntuacion; el salto de linea
 *   NO cuenta como caracter;
 * - keywords: sin distinguir mayusculas, sin las palabras vacias (stop words), con el porcentaje
 *   redondeado por el sitio; ante igual frecuencia se respeta el orden de primera aparicion.
 *
 * Colabora con: `src/word-counter/types.ts` (tipo `ScenarioData`), `text-builders.ts`
 * (`repeatJoined` para los textos largos) y `tests/word-counter.spec.ts` (consumidor).
 */
import type { ScenarioData } from '../../src/word-counter/types';
import { repeatJoined } from './text-builders';

// --- Constantes de T17 (texto largo de 10,000 palabras) ---------------------------------
// Unidad de 10 palabras: apple x5, banana x3, cherry x2.
const LONG_TEXT_UNIT = 'apple banana apple cherry apple banana apple cherry banana apple';
const LONG_TEXT_REPETITIONS = 1000;
const WORDS_PER_UNIT = 10;
// Caracteres de la unidad: letras 5*5 (apple) + 3*6 (banana) + 2*6 (cherry) = 55, mas 9
// espacios entre sus 10 palabras = 64.
const CHARACTERS_PER_UNIT = 55 + 9;
// 10 palabras x 1000 repeticiones = 10,000 palabras.
const LONG_TEXT_WORDS = WORDS_PER_UNIT * LONG_TEXT_REPETITIONS;
// 64 x 1000 = 64,000 caracteres de las unidades, mas 999 espacios que `repeatJoined` pone
// entre las 1000 copias (uno menos que las copias) = 64,999.
const LONG_TEXT_CHARACTERS =
  CHARACTERS_PER_UNIT * LONG_TEXT_REPETITIONS + (LONG_TEXT_REPETITIONS - 1);

// --- Constantes de T18 (5,000 repeticiones de una palabra de 2 letras) ------------------
const SHORT_WORD_REPETITIONS = 5000;
// "ab" mide 2 caracteres: 2 x 5000 = 10,000, mas 4,999 espacios entre las 5000 copias = 14,999.
const SHORT_WORD_CHARACTERS = 2 * SHORT_WORD_REPETITIONS + (SHORT_WORD_REPETITIONS - 1);

/**
 * Escenarios que recorre el spec. El orden es el de ejecucion/reporte. Los identificadores
 * T12 a T15 no estan en esta lista. Los campos `expectedTopKeywords` siguen la convencion de
 * `ScenarioData`: ausente = no se validan keywords, `[]` = lista vacia, con elementos = top.
 */
export const scenarios: readonly ScenarioData[] = [
  {
    // Valida el estado inicial: sin texto ambos contadores marcan 0 y el panel de keywords
    // muestra el mensaje de lista vacia (por eso el esperado es `[]`).
    name: 'T1 - Texto vacio',
    text: '',
    expectedWords: 0,
    expectedCharacters: 0,
    expectedTopKeywords: [],
  },
  {
    // Caso minimo: una palabra de 5 letras = 1 palabra, 5 caracteres.
    name: 'T2 - Una sola palabra',
    text: 'hello',
    expectedWords: 1,
    expectedCharacters: 5,
  },
  {
    // 2 palabras; caracteres = 5 + 1 (espacio) + 5 = 11. Cada palabra es 1 de 2 = 50%.
    name: 'T3 - Dos palabras distintas',
    text: 'hello world',
    expectedWords: 2,
    expectedCharacters: 11,
    expectedTopKeywords: [
      { word: 'hello', count: 1, percentage: 50 },
      { word: 'world', count: 1, percentage: 50 },
    ],
  },
  {
    // Valida que las stop words no entran al ranking de keywords. Palabras: 9 + 8 + 4 = 21.
    // Caracteres: la frase completa mide 104 contando espacios y signos. En el ranking,
    // quick (quick, Quick, quick), fox (3 veces) y dog (3 veces) aparecen 3 veces cada una;
    // "the" aparece 4 veces pero es stop word y no figura. Las tres empatan en 3 y se ordenan
    // por primera aparicion en el texto: quick, fox, dog. El porcentaje se calcula sobre las
    // apariciones de las palabras que no son stop words: 3 + 3 + 3 de las tres repetidas mas
    // 1 de cada una de brown, jumps, over, lazy, barks, runs y away = 16. Por tanto 3/16 =
    // 18,75%, que el sitio redondea a 19%.
    name: 'T4 - Oracion con stop words y palabras repetidas',
    text: 'The quick brown fox jumps over the lazy dog. The dog barks, and the fox runs away. Quick fox, quick dog!',
    expectedWords: 21,
    expectedCharacters: 104,
    expectedTopKeywords: [
      { word: 'quick', count: 3, percentage: 19 },
      { word: 'fox', count: 3, percentage: 19 },
      { word: 'dog', count: 3, percentage: 19 },
    ],
  },
  {
    // 6 palabras; caracteres = 3+5+5+5+3+5 = 26 letras + 5 espacios = 31. Ranking por
    // frecuencia: apple 3 (3/6 = 50%), red 2 (2/6 = 33,3% se muestra 33), green 1
    // (1/6 = 16,7% se muestra 17). Valida el redondeo de los porcentajes y que "Red" y
    // "red" se agrupan.
    name: 'T5 - Ranking por frecuencia con porcentajes redondeados',
    text: 'Red apple green apple red apple',
    expectedWords: 6,
    expectedCharacters: 31,
    expectedTopKeywords: [
      { word: 'apple', count: 3, percentage: 50 },
      { word: 'red', count: 2, percentage: 33 },
      { word: 'green', count: 1, percentage: 17 },
    ],
  },
  {
    // Las tres variantes de mayusculas son la misma keyword, en minusculas: 3 de 3 = 100%.
    // Caracteres: 5 + 5 + 5 + 2 espacios = 17.
    name: 'T6 - Keywords no distinguen mayusculas de minusculas',
    text: 'Apple apple APPLE',
    expectedWords: 3,
    expectedCharacters: 17,
    expectedTopKeywords: [{ word: 'apple', count: 3, percentage: 100 }],
  },
  {
    // Cuatro espacios seguidos separan dos palabras (2, no 6) pero cada espacio es un
    // caracter: 5 + 4 + 5 = 14.
    name: 'T7 - Espacios multiples cuentan como caracteres pero no como palabras',
    text: 'hello    world',
    expectedWords: 2,
    expectedCharacters: 14,
  },
  {
    // El salto de linea separa las palabras (2) pero el sitio no lo cuenta: 5 + 5 = 10, no 11.
    name: 'T8 - Salto de linea separa palabras y no cuenta como caracter',
    text: 'hello\nworld',
    expectedWords: 2,
    expectedCharacters: 10,
  },
  {
    // 5 palabras ("Hello," "world!" "How" "are" "you?"). Caracteres: 6+6+3+3+4 = 22, mas
    // 4 espacios = 26; la coma, "!" y "?" cuentan.
    name: 'T9 - Signos de puntuacion cuentan como caracteres',
    text: 'Hello, world! How are you?',
    expectedWords: 5,
    expectedCharacters: 26,
  },
  {
    // Los guiones no dividen: "well-known" y "state-of-the-art" son 2 palabras.
    // Caracteres: 10 + 1 (espacio) + 16 = 27.
    name: 'T10 - Palabras con guion cuentan como una sola palabra',
    text: 'well-known state-of-the-art',
    expectedWords: 2,
    expectedCharacters: 27,
  },
  {
    // Caracteres con tilde y enie cuentan como 1 cada uno: 7 + 3 + 4 + 4 = 18 letras mas
    // 3 espacios = 21. Valida el manejo de caracteres no ASCII.
    name: 'T11 - Palabras con tildes y enie',
    text: 'canción año niño café',
    expectedWords: 4,
    expectedCharacters: 21,
  },
  {
    // Tres lineas con una linea en blanco entre ellas. Palabras: 2 + 2 + 2 = 6. Caracteres sin
    // saltos de linea: "Hola mundo." (11) + "Hola Farmatodo." (15) + "Adiós mundo." (12) = 38.
    name: 'T16 - Texto multilinea con parrafos y tildes',
    text: 'Hola mundo.\nHola Farmatodo.\n\nAdiós mundo.',
    expectedWords: 6,
    expectedCharacters: 38,
  },
  {
    // Prueba de volumen: 1000 copias de una unidad de 10 palabras. Palabras = 10,000;
    // caracteres = 64,999 (ver LONG_TEXT_CHARACTERS: 64 x 1000 + 999 espacios). Keywords sobre
    // el total de 10,000: apple 5 x 1000 = 5000 (50%), banana 3 x 1000 = 3000 (30%), cherry
    // 2 x 1000 = 2000 (20%). Los conteos de 4 cifras ejercitan el parseo del separador de miles.
    name: 'T17 - Texto largo de 10,000 palabras',
    text: repeatJoined(LONG_TEXT_UNIT, LONG_TEXT_REPETITIONS),
    expectedWords: LONG_TEXT_WORDS,
    expectedCharacters: LONG_TEXT_CHARACTERS,
    expectedTopKeywords: [
      { word: 'apple', count: 5000, percentage: 50 },
      { word: 'banana', count: 3000, percentage: 30 },
      { word: 'cherry', count: 2000, percentage: 20 },
    ],
  },
  {
    // 5000 palabras identicas: palabras = 5000; caracteres = 14,999 (ver SHORT_WORD_CHARACTERS).
    // La unica keyword es "ab" con 5000 apariciones = 100%.
    name: 'T18 - 5,000 repeticiones de una palabra corta',
    text: repeatJoined('ab', SHORT_WORD_REPETITIONS),
    expectedWords: SHORT_WORD_REPETITIONS,
    expectedCharacters: SHORT_WORD_CHARACTERS,
    expectedTopKeywords: [{ word: 'ab', count: 5000, percentage: 100 }],
  },
  {
    // 8 palabras unicas: caracteres = 5+4+5+5+7+4+3+5 = 38 letras + 7 espacios = 45. Todas
    // empatan en 1 y el top 3 sigue el orden de aparicion: alpha, beta, gamma. 1 de 8 =
    // 12,5%, que el sitio muestra redondeado a 13.
    name: 'T19 - Ocho palabras unicas',
    text: 'alpha beta gamma delta epsilon zeta eta theta',
    expectedWords: 8,
    expectedCharacters: 45,
    expectedTopKeywords: [
      { word: 'alpha', count: 1, percentage: 13 },
      { word: 'beta', count: 1, percentage: 13 },
      { word: 'gamma', count: 1, percentage: 13 },
    ],
  },
  {
    // Valida el desempate: zebra y apple aparecen 2 veces (2/6 = 33%) y zebra va primero por
    // aparecer antes en el texto, no por orden alfabetico (apple iria antes). Entre las
    // palabras con 1 aparicion (mango, banana) entra al top 3 mango, la primera (1/6 = 17%).
    // Caracteres: 5+5+5+5+5+6 = 31 letras + 5 espacios = 36.
    name: 'T20 - Empate de frecuencia se resuelve por primera aparicion',
    text: 'mango zebra zebra apple apple banana',
    expectedWords: 6,
    expectedCharacters: 36,
    expectedTopKeywords: [
      { word: 'zebra', count: 2, percentage: 33 },
      { word: 'apple', count: 2, percentage: 33 },
      { word: 'mango', count: 1, percentage: 17 },
    ],
  },
  {
    // El apostrofe no parte la palabra: 3 palabras. Caracteres: "don't" 5 + "can't" 5 +
    // "it's" 4 = 14, mas 2 espacios = 16.
    name: 'T21 - Apostrofes dentro de la palabra no la dividen',
    text: "don't can't it's",
    expectedWords: 3,
    expectedCharacters: 16,
  },
  {
    // Cada token separado por espacios cuenta como palabra, aunque lleve coma, punto o "%":
    // 4 palabras. Caracteres: "123" 3 + "4,567" 5 + "3.14" 4 + "100%" 4 = 16, mas 3 espacios = 19.
    name: 'T22 - Numeros con separadores y simbolos cuentan como palabras',
    text: '123 4,567 3.14 100%',
    expectedWords: 4,
    expectedCharacters: 19,
  },
];

/** Mensaje exacto que el sitio muestra en el panel de keywords cuando no hay texto. */
export const EMPTY_KEYWORDS_MESSAGE =
  'Start typing your document to get a list of most used keywords';

/** Cantidad de filas de la lista de keywords que se leen y comparan (el top 3). */
export const TOP_KEYWORDS_LIMIT = 3;
