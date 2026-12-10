import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { TestInfo } from '@playwright/test';
import { createAnalyzer } from '../../src/word-frequency/create-analyzer';

// Raiz del proyecto. Las rutas se resuelven desde aqui para que las pruebas no dependan de la
// carpeta desde la que se lance Playwright.
export const PROJECT_ROOT = path.resolve(__dirname, '..', '..');

export const EXAMPLE_FILE = path.join(PROJECT_ROOT, 'examples', 'ejemplo-farmatodo.txt');

export const EXAMPLE_REPORT = [
  '14 words',
  '99 characters',
  '',
  'farmatodo: 6',
  'cuida: 3',
  'salud: 2',
  'tu: 2',
  'toda: 1',
].join('\n');

export async function writeTempFile(testInfo: TestInfo, content: string | Buffer): Promise<string> {
  const filePath = testInfo.outputPath('entrada.txt');
  await writeFile(filePath, content);
  return filePath;
}

export async function reportFor(testInfo: TestInfo, content: string | Buffer): Promise<string> {
  return createAnalyzer().analyzeFile(await writeTempFile(testInfo, content));
}

export const lines = (...rows: string[]): string => rows.join('\n');
