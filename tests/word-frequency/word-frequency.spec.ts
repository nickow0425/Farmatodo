import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { TextFileError } from '../../src/word-frequency/errors';
import { createAnalyzer } from '../../src/word-frequency/create-analyzer';
import { EXAMPLE_FILE, EXAMPLE_REPORT, lines, reportFor } from './helpers';

test.describe('Ejemplo del enunciado', () => {
  test('el archivo de ejemplo produce exactamente la salida esperada', async () => {
    const report = await createAnalyzer().analyzeFile(EXAMPLE_FILE);

    expect(report).toBe(EXAMPLE_REPORT);
  });

  test('el archivo de ejemplo no tiene salto de linea final ni retornos de carro', async () => {
    const raw = await readFile(EXAMPLE_FILE, 'utf8');

    expect(raw.endsWith('\n')).toBe(false);
    expect(raw).not.toContain('\r');
  });
});

test.describe('Orden del histograma', () => {
  test('ordena por frecuencia descendente', async ({}, testInfo) => {
    const report = await reportFor(testInfo, 'x y y z z z');

    expect(report).toBe(lines('6 words', '11 characters', '', 'z: 3', 'y: 2', 'x: 1'));
  });

  test('desempata alfabeticamente cuando la frecuencia es igual', async ({}, testInfo) => {
    const report = await reportFor(testInfo, 'b a c b a c d');

    expect(report).toBe(lines('7 words', '13 characters', '', 'a: 2', 'b: 2', 'c: 2', 'd: 1'));
  });

  test('desempata con la enie entre la n y la o', async ({}, testInfo) => {
    const report = await reportFor(testInfo, 'o ñ n');

    expect(report).toBe(lines('3 words', '5 characters', '', 'n: 1', 'ñ: 1', 'o: 1'));
  });
});

test.describe('Normalizacion de palabras', () => {
  test('ignora mayusculas y muestra la palabra en minuscula', async ({}, testInfo) => {
    const report = await reportFor(testInfo, 'Hola HOLA hola');

    expect(report).toBe(lines('3 words', '14 characters', '', 'hola: 3'));
  });

  test('conserva tildes y enie como parte de la palabra', async ({}, testInfo) => {
    const report = await reportFor(testInfo, 'Niño niño NIÑO café');

    expect(report).toBe(lines('4 words', '19 characters', '', 'niño: 3', 'café: 1'));
  });

  test('trata igual una tilde compuesta y una descompuesta', async ({}, testInfo) => {
    const report = await reportFor(testInfo, 'cafe\u0301 café');

    expect(report).toBe(lines('2 words', '10 characters', '', 'café: 2'));
  });

  test('la puntuacion actua como separador', async ({}, testInfo) => {
    const report = await reportFor(testInfo, 'Hola, mundo.');

    expect(report).toBe(lines('2 words', '12 characters', '', 'hola: 1', 'mundo: 1'));
  });

  test('los signos de apertura y cierre no forman parte de la palabra', async ({}, testInfo) => {
    const report = await reportFor(testInfo, '¡Qué rico! ¿Si?');

    expect(report).toBe(lines('3 words', '15 characters', '', 'qué: 1', 'rico: 1', 'si: 1'));
  });

  test('conserva el apostrofe interno entre letras', async ({}, testInfo) => {
    const report = await reportFor(testInfo, "don't Don't dont 'hola'");

    expect(report).toBe(lines('4 words', '23 characters', '', "don't: 2", 'dont: 1', 'hola: 1'));
  });

  test('acepta el apostrofe tipografico dentro de la palabra', async ({}, testInfo) => {
    const report = await reportFor(testInfo, 'don\u2019t');

    expect(report).toBe(lines('1 words', '5 characters', '', 'don\u2019t: 1'));
  });

  test('conserva el guion interno y descarta guiones sueltos', async ({}, testInfo) => {
    const report = await reportFor(testInfo, 'rock-and-roll rock - -- a-');

    expect(report).toBe(
      lines('3 words', '26 characters', '', 'a: 1', 'rock: 1', 'rock-and-roll: 1'),
    );
  });

  test('cuenta los numeros como palabras y separa en el punto decimal', async ({}, testInfo) => {
    const report = await reportFor(testInfo, '2024 abc123 3.14');

    expect(report).toBe(
      lines('4 words', '16 characters', '', '14: 1', '2024: 1', '3: 1', 'abc123: 1'),
    );
  });

  test('un texto solo con signos tiene cero palabras pero cuenta caracteres', async ({}, testInfo) => {
    const report = await reportFor(testInfo, '!!! ... ???');

    expect(report).toBe(lines('0 words', '11 characters'));
  });
});

test.describe('Conteo de caracteres', () => {
  test('cuenta cada espacio de los espacios multiples', async ({}, testInfo) => {
    const report = await reportFor(testInfo, 'a  b   c');

    expect(report).toBe(lines('3 words', '8 characters', '', 'a: 1', 'b: 1', 'c: 1'));
  });

  test('cuenta el tabulador como un caracter', async ({}, testInfo) => {
    const report = await reportFor(testInfo, 'a\tb');

    expect(report).toBe(lines('2 words', '3 characters', '', 'a: 1', 'b: 1'));
  });

  test('no cuenta los saltos de linea \\n', async ({}, testInfo) => {
    const report = await reportFor(testInfo, 'a\nb\nc\n');

    expect(report).toBe(lines('3 words', '3 characters', '', 'a: 1', 'b: 1', 'c: 1'));
  });

  test('no cuenta los saltos de linea \\r\\n', async ({}, testInfo) => {
    const report = await reportFor(testInfo, 'a\r\nb\r\nc\r\n');

    expect(report).toBe(lines('3 words', '3 characters', '', 'a: 1', 'b: 1', 'c: 1'));
  });

  test('cuenta un emoji como un solo caracter (code point)', async ({}, testInfo) => {
    const report = await reportFor(testInfo, 'hola \u{1F600}');

    expect(report).toBe(lines('1 words', '6 characters', '', 'hola: 1'));
  });
});

test.describe('Archivos especiales', () => {
  test('un archivo vacio produce 0 words y 0 characters sin lista', async ({}, testInfo) => {
    const report = await reportFor(testInfo, '');

    expect(report).toBe(lines('0 words', '0 characters'));
  });

  test('un archivo con solo saltos de linea produce 0 words y 0 characters', async ({}, testInfo) => {
    const report = await reportFor(testInfo, '\n\r\n\n');

    expect(report).toBe(lines('0 words', '0 characters'));
  });

  test('un archivo inexistente lanza un error claro', async ({}, testInfo) => {
    const missing = testInfo.outputPath('no-existe.txt');

    const failure = createAnalyzer().analyzeFile(missing);

    await expect(failure).rejects.toBeInstanceOf(TextFileError);
    await expect(failure).rejects.toThrow('El archivo no existe');
  });

  test('un directorio en lugar de un archivo lanza un error claro', async ({}, testInfo) => {
    const failure = createAnalyzer().analyzeFile(testInfo.outputDir);

    await expect(failure).rejects.toBeInstanceOf(TextFileError);
  });

  test('un archivo con BOM UTF-8 no cuenta el BOM como caracter', async ({}, testInfo) => {
    const content = Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from('hola mundo')]);

    const report = await reportFor(testInfo, content);

    expect(report).toBe(lines('2 words', '10 characters', '', 'hola: 1', 'mundo: 1'));
  });
});

test.describe('Rendimiento', () => {
  test('procesa 200 000 palabras en menos de un segundo', async ({}, testInfo) => {
    const vocabulary = 1000;
    const total = 200_000;
    const words = Array.from(
      { length: total },
      (_, index) => `w${String(index % vocabulary).padStart(4, '0')}`,
    );
    const text = words.join(' ');
    const analyzer = createAnalyzer();

    const started = performance.now();
    const result = analyzer.analyze(text);
    const elapsed = performance.now() - started;

    testInfo.annotations.push({ type: 'duracion', description: `${elapsed.toFixed(0)} ms` });
    expect(result.totalWords).toBe(total);
    expect(result.totalCharacters).toBe(total * 5 + (total - 1));
    expect(result.frequencies).toHaveLength(vocabulary);
    expect(result.frequencies[0]).toEqual({ word: 'w0000', count: total / vocabulary });
    expect(elapsed).toBeLessThan(1000);
  });
});
