import { writeFile } from 'node:fs/promises';
import type { TestInfo } from '@playwright/test';
import { createAnalyzer } from '../../src/word-frequency/create-analyzer';

export const EXAMPLE_FILE = 'examples/ejemplo-farmatodo.txt';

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
