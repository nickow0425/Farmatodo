import { readFile } from 'node:fs/promises';
import type { TextReader } from './contracts';
import { TextFileError } from './errors';

/** Marca de orden de bytes (BOM) que algunos editores anteponen a los archivos UTF-8. */
const BYTE_ORDER_MARK = '\uFEFF';

/**
 * Implementacion de `TextReader` sobre el sistema de archivos.
 *
 * Lee el archivo completo en memoria como UTF-8 y traduce los errores de
 * E/S a `TextFileError` con mensajes claros.
 */
export class TextFileReader implements TextReader {
  /**
   * Lee un archivo UTF-8 y descarta el BOM inicial si existe.
   * @param filePath Ruta del archivo.
   * @returns Contenido sin BOM.
   * @throws TextFileError si el archivo no existe, es un directorio o no se puede leer.
   */
  async read(filePath: string): Promise<string> {
    try {
      const content = await readFile(filePath, { encoding: 'utf8' });
      // Node conserva el BOM como el caracter U+FEFF; se quita para que no cuente como caracter ni como parte de la primera palabra.
      return content.startsWith(BYTE_ORDER_MARK) ? content.slice(1) : content;
    } catch (error) {
      throw new TextFileError(this.describe(error, filePath), { cause: error });
    }
  }

  /**
   * Traduce el codigo de error del sistema a un mensaje para el usuario.
   * @param error Error original lanzado por `readFile`.
   * @param filePath Ruta que se intento leer.
   * @returns Mensaje en espanol.
   */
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
