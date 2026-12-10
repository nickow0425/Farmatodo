import { readFile } from 'node:fs/promises';
import type { TextReader } from './contracts';
import { TextFileError } from './errors';

const BYTE_ORDER_MARK = '\uFEFF';

export class TextFileReader implements TextReader {
  async read(filePath: string): Promise<string> {
    try {
      const content = await readFile(filePath, { encoding: 'utf8' });
      return content.startsWith(BYTE_ORDER_MARK) ? content.slice(1) : content;
    } catch (error) {
      throw new TextFileError(this.describe(error, filePath), { cause: error });
    }
  }

  private describe(error: unknown, filePath: string): string {
    const code = (error as NodeJS.ErrnoException).code;
    switch (code) {
      case 'ENOENT':
        return `El archivo no existe: ${filePath}`;
      case 'EISDIR':
        return `La ruta es un directorio, no un archivo: ${filePath}`;
      case 'EACCES':
      case 'EPERM':
        return `Sin permisos para leer el archivo: ${filePath}`;
      default:
        return `No se pudo leer el archivo: ${filePath}`;
    }
  }
}
