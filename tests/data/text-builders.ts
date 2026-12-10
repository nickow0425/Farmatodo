/**
 * Utilidades para construir textos de prueba grandes sin escribirlos a mano.
 *
 * Contenido: la funcion `repeatJoined`.
 *
 * Responsabilidad: generar entradas largas de forma determinista para que los esperados de
 * `scenarios.ts` se puedan derivar por aritmetica a partir de la unidad repetida.
 *
 * Colabora con: `scenarios.ts` (escenarios T17 y T18).
 */

/**
 * Repite `unit` exactamente `times` veces separando las copias con un unico espacio, sin
 * espacio al inicio ni al final. Para `times >= 1` el resultado mide
 * `unit.length * times + (times - 1)` caracteres: la formula que usan los esperados de T17
 * y T18.
 *
 * @param unit Fragmento a repetir (por ejemplo una palabra o una frase).
 * @param times Numero de repeticiones; con 0 (o un valor negativo) devuelve la cadena vacia y
 * un decimal se trunca, porque `Array.from` normaliza la longitud.
 * @returns El texto con las copias unidas por un espacio.
 * @throws No lanza errores para valores numericos.
 */
export function repeatJoined(unit: string, times: number): string {
  return Array.from({ length: times }, () => unit).join(' ');
}
