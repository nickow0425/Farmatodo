import { createAnalyzer } from './create-analyzer';
import { TextFileError } from './errors';
import type { WordFrequencyAnalyzer } from './word-frequency-analyzer';

const USAGE = 'Uso: npm run word-frequency -- <ruta-del-archivo>';

/**
 * Punto de entrada de la linea de comandos.
 *
 * Adaptador de entrada: traduce argumentos y errores a salida estandar,
 * salida de error y codigo de salida; delega el trabajo en el analizador.
 *
 * @param args Argumentos sin `node` ni el script; se espera exactamente la ruta del archivo.
 * @param analyzer Analizador a usar; por defecto el compuesto por `createAnalyzer`.
 * @returns Codigo de salida: 0 si todo fue bien, 1 ante argumentos invalidos o archivo ilegible.
 * @throws Cualquier error inesperado (que no sea `TextFileError`) se propaga.
 */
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
    // Solo los fallos de acceso al archivo son errores de uso; el resto son defectos y no se ocultan.
    if (error instanceof TextFileError) {
      process.stderr.write(`Error: ${error.message}\n`);
      return 1;
    }
    throw error;
  }
}

// Se ejecuta solo al lanzarlo como script, no al importarlo desde otro modulo.
if (require.main === module) {
  run(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  });
}
