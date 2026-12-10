import type { ScenarioData } from '../../src/word-counter/types';
import { repeatJoined } from './text-builders';

const LONG_TEXT_UNIT = 'apple banana apple cherry apple banana apple cherry banana apple';
const LONG_TEXT_REPETITIONS = 1000;
const WORDS_PER_UNIT = 10;
const CHARACTERS_PER_UNIT = 55 + 9;
const LONG_TEXT_WORDS = WORDS_PER_UNIT * LONG_TEXT_REPETITIONS;
const LONG_TEXT_CHARACTERS =
  CHARACTERS_PER_UNIT * LONG_TEXT_REPETITIONS + (LONG_TEXT_REPETITIONS - 1);

const SHORT_WORD_REPETITIONS = 5000;
const SHORT_WORD_CHARACTERS = 2 * SHORT_WORD_REPETITIONS + (SHORT_WORD_REPETITIONS - 1);

export const scenarios: readonly ScenarioData[] = [
  {
    name: 'T1 - Texto vacio',
    text: '',
    expectedWords: 0,
    expectedCharacters: 0,
    expectedTopKeywords: [],
  },
  {
    name: 'T2 - Una sola palabra',
    text: 'hello',
    expectedWords: 1,
    expectedCharacters: 5,
  },
  {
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
    name: 'T6 - Keywords no distinguen mayusculas de minusculas',
    text: 'Apple apple APPLE',
    expectedWords: 3,
    expectedCharacters: 17,
    expectedTopKeywords: [{ word: 'apple', count: 3, percentage: 100 }],
  },
  {
    name: 'T7 - Espacios multiples cuentan como caracteres pero no como palabras',
    text: 'hello    world',
    expectedWords: 2,
    expectedCharacters: 14,
  },
  {
    name: 'T8 - Salto de linea separa palabras y no cuenta como caracter',
    text: 'hello\nworld',
    expectedWords: 2,
    expectedCharacters: 10,
  },
  {
    name: 'T9 - Signos de puntuacion cuentan como caracteres',
    text: 'Hello, world! How are you?',
    expectedWords: 5,
    expectedCharacters: 26,
  },
  {
    name: 'T10 - Palabras con guion cuentan como una sola palabra',
    text: 'well-known state-of-the-art',
    expectedWords: 2,
    expectedCharacters: 27,
  },
  {
    name: 'T11 - Palabras con tildes y enie',
    text: 'canción año niño café',
    expectedWords: 4,
    expectedCharacters: 21,
  },
  {
    name: 'T16 - Texto multilinea con parrafos y tildes',
    text: 'Hola mundo.\nHola Farmatodo.\n\nAdiós mundo.',
    expectedWords: 6,
    expectedCharacters: 38,
  },
  {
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
    name: 'T18 - 5,000 repeticiones de una palabra corta',
    text: repeatJoined('ab', SHORT_WORD_REPETITIONS),
    expectedWords: SHORT_WORD_REPETITIONS,
    expectedCharacters: SHORT_WORD_CHARACTERS,
    expectedTopKeywords: [{ word: 'ab', count: 5000, percentage: 100 }],
  },
  {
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
    name: 'T21 - Apostrofes dentro de la palabra no la dividen',
    text: "don't can't it's",
    expectedWords: 3,
    expectedCharacters: 16,
  },
  {
    name: 'T22 - Numeros con separadores y simbolos cuentan como palabras',
    text: '123 4,567 3.14 100%',
    expectedWords: 4,
    expectedCharacters: 19,
  },
];

export const EMPTY_KEYWORDS_MESSAGE =
  'Start typing your document to get a list of most used keywords';

export const TOP_KEYWORDS_LIMIT = 3;
