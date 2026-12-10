/**
 * Errores propios del modulo de frecuencia de palabras.
 */

/**
 * Error esperable al acceder al archivo de entrada (inexistente, sin
 * permisos, directorio). Permite a la CLI distinguir fallos de uso, que
 * informa con un mensaje claro, de errores inesperados, que propaga.
 */
export class TextFileError extends Error {
  /**
   * @param message Mensaje legible para el usuario.
   * @param options Opciones estandar de `Error`; `cause` conserva el error original.
   */
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'TextFileError';
  }
}
