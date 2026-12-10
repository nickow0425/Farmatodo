import { createAnalyzer } from './create-analyzer';
import { TextFileError } from './errors';
import type { WordFrequencyAnalyzer } from './word-frequency-analyzer';

const USAGE = 'Uso: npm run word-frequency -- <ruta-del-archivo>';

export async function run(
  args: readonly string[],
  analyzer: WordFrequencyAnalyzer = createAnalyzer(),
): Promise<number> {
  const [filePath, ...extra] = args;
  if (filePath === undefined || extra.length > 0) {
    process.stderr.write(
      `Error: se esperaba exactamente un argumento con la ruta del archivo.\n${USAGE}\n`,
    );
    return 1;
  }
  try {
    process.stdout.write(`${await analyzer.analyzeFile(filePath)}\n`);
    return 0;
  } catch (error) {
    if (error instanceof TextFileError) {
      process.stderr.write(`Error: ${error.message}\n`);
      return 1;
    }
    throw error;
  }
}

if (require.main === module) {
  run(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  });
}
