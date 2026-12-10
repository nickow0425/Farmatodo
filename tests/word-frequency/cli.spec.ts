import { execFile } from 'node:child_process';
import path from 'node:path';
import { promisify } from 'node:util';
import { expect, test } from '@playwright/test';
import { EXAMPLE_FILE, EXAMPLE_REPORT, PROJECT_ROOT, writeTempFile } from './helpers';

const execFileAsync = promisify(execFile);
const CLI_PATH = path.join(PROJECT_ROOT, 'src', 'word-frequency', 'cli.ts');

interface CliOutcome {
  readonly code: number;
  readonly stdout: string;
  readonly stderr: string;
}

async function runCli(args: string[]): Promise<CliOutcome> {
  const env = { ...process.env };
  delete env.FORCE_COLOR;
  try {
    const { stdout, stderr } = await execFileAsync(
      process.execPath,
      ['--import', 'tsx', CLI_PATH, ...args],
      { encoding: 'utf8', env, cwd: PROJECT_ROOT },
    );
    return { code: 0, stdout, stderr };
  } catch (error) {
    const failure = error as { code: number; stdout: string; stderr: string };
    return { code: failure.code, stdout: failure.stdout, stderr: failure.stderr };
  }
}

test.describe('CLI (proceso hijo)', () => {
  test('imprime exactamente la salida del enunciado para el archivo de ejemplo', async () => {
    const outcome = await runCli([EXAMPLE_FILE]);

    expect(outcome.code).toBe(0);
    expect(outcome.stdout).toBe(`${EXAMPLE_REPORT}\n`);
    expect(outcome.stderr).toBe('');
  });

  test('un archivo vacio imprime 0 words y 0 characters sin lista', async ({}, testInfo) => {
    const outcome = await runCli([await writeTempFile(testInfo, '')]);

    expect(outcome.code).toBe(0);
    expect(outcome.stdout).toBe('0 words\n0 characters\n');
  });

  test('un archivo inexistente termina con codigo 1 y mensaje en stderr', async ({}, testInfo) => {
    const outcome = await runCli([testInfo.outputPath('no-existe.txt')]);

    expect(outcome.code).toBe(1);
    expect(outcome.stdout).toBe('');
    expect(outcome.stderr).toContain('El archivo no existe');
  });

  test('sin argumentos termina con codigo 1 y muestra el uso', async () => {
    const outcome = await runCli([]);

    expect(outcome.code).toBe(1);
    expect(outcome.stdout).toBe('');
    expect(outcome.stderr).toContain('Uso: npm run word-frequency');
  });

  test('con mas de un argumento termina con codigo 1', async () => {
    const outcome = await runCli([EXAMPLE_FILE, EXAMPLE_FILE]);

    expect(outcome.code).toBe(1);
    expect(outcome.stderr).toContain('Uso: npm run word-frequency');
  });
});
