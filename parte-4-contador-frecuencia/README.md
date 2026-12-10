# Parte 4: contador de frecuencia de palabras

Programa en TypeScript que lee un archivo de texto, cuenta palabras y caracteres (con espacios, sin contar saltos de linea) y muestra un histograma de frecuencias ordenado de mayor a menor. Es un proyecto independiente de la Parte 1: tiene su propio `package.json` y no necesita navegador.

## Requisitos

- Node.js 20.19 o superior. `tsx` (devDependency) ejecuta TypeScript directamente, sin paso de compilacion; se instala con `npm install`.

## Instalacion

```bash
git clone <url-del-repositorio>
cd <carpeta-del-repositorio>/parte-4-contador-frecuencia
npm install
```

## Como ejecutarlo

Con el archivo de ejemplo del enunciado:

```bash
npm start -- examples/ejemplo-farmatodo.txt
```

Con el ejemplo en espanol (tildes, mayusculas y puntuacion) o con cualquier archivo propio:

```bash
npm start -- examples/ejemplo-espanol.txt
npm start -- ruta/a/mi-archivo.txt
```

Los dos guiones (`--`) son necesarios para que npm pase la ruta del archivo al programa.

Errores (archivo inexistente, ruta que es un directorio, falta el argumento o sobran argumentos): mensaje en `stderr` y codigo de salida `1`. Un archivo vacio no es error: imprime `0 words` y `0 characters` sin lista.

## Como ejecutar las pruebas

Son 31 pruebas unitarias y de la CLI. No abren navegador y no requieren `npx playwright install`.

```bash
npm test
```

Se usa el runner de Playwright solo como ejecutor, porque permite ver y ejecutar cada prueba desde la pestana **Testing** de VS Code: abrir la carpeta `parte-4-contador-frecuencia` como raiz del workspace (el `playwright.config.ts` debe estar en la raiz) y tener instalada la extension `ms-playwright.playwright`. Si se abre el repositorio completo, la extension detecta las dos configuraciones y hay que seleccionar la de esta carpeta.

Otros comandos: `npm run lint`, `npm run typecheck` y `npm run format`.

## Formato de salida

Para `examples/ejemplo-farmatodo.txt` la salida es exactamente:

```
14 words
99 characters

farmatodo: 6
cuida: 3
salud: 2
tu: 2
toda: 1
```

Orden: frecuencia descendente y, en empate, alfabetico. La salida termina con un unico salto de linea.

## Estructura

```
parte-4-contador-frecuencia/
  src/                          Algoritmo y CLI (ver tabla de abajo)
  tests/
    helpers.ts                  Rutas, salida esperada del enunciado y utilidades comunes
    word-frequency.spec.ts      Pruebas del analizador (26 tests)
    cli.spec.ts                 Pruebas de la CLI como proceso hijo (5 tests)
  examples/                     Archivos de entrada de ejemplo
  playwright.config.ts          Configuracion del runner de pruebas (sin navegador)
  eslint.config.mjs             Reglas de ESLint
  .prettierrc.json              Formato de Prettier
  tsconfig.json                 TypeScript estricto
  package.json                  Dependencias, scripts y version minima de Node
```

## Arquitectura (`src/`)

Cada pieza tiene una sola responsabilidad y el orquestador depende de interfaces (`contracts.ts`), no de clases concretas.

| Archivo                      | Responsabilidad                                                  |
| ---------------------------- | ---------------------------------------------------------------- |
| `contracts.ts`               | Interfaces pequenas y tipos del resultado                        |
| `text-file-reader.ts`        | Lee UTF-8, quita el BOM y traduce errores de E/S                 |
| `word-tokenizer.ts`          | Normaliza (NFC, minusculas) y extrae palabras                    |
| `frequency-counter.ts`       | Cuenta apariciones con `Map`                                     |
| `character-counter.ts`       | Cuenta caracteres del texto crudo                                |
| `frequency-sorter.ts`        | Ordena por frecuencia y desempata con `Intl.Collator('es')`      |
| `report-formatter.ts`        | Genera la salida de texto                                        |
| `word-frequency-analyzer.ts` | Orquesta el flujo con dependencias inyectadas                    |
| `create-analyzer.ts`         | Raiz de composicion: crea el analizador con las clases concretas |
| `cli.ts`                     | Adaptador de linea de comandos y codigos de salida               |

## Suposiciones sobre el texto

- **Palabra**: secuencia de letras Unicode (incluye tildes y enie), digitos y marcas combinantes. Todo lo demas separa palabras. `Hola, mundo.` son 2 palabras.
- **Mayusculas**: se ignoran; se cuenta y se muestra en minuscula (`Hola` = `hola`).
- **Normalizacion Unicode**: el texto se pasa a NFC para que `é` compuesta y `e` + tilde combinante sean la misma palabra.
- **Apostrofes y guiones**: se conservan si estan entre caracteres alfanumericos (`don't`, `rock-and-roll`; el apostrofe tipografico `’` tambien puede ir dentro de una palabra, pero `don’t` y `don't` se cuentan como palabras distintas porque se muestran tal cual). Al inicio, al final o solos separan: `'hola'` es `hola` y `--` no es palabra.
- **Numeros**: son palabras (`2024`, `abc123`). El punto decimal separa: `3.14` son `3` y `14`.
- **Solo signos**: `!!! ...` tiene 0 palabras; sus caracteres si se cuentan.
- **Palabras en la salida**: la cifra `N words` es el total con repeticiones, no las distintas. La forma `1 words` no se pluraliza porque el formato debe ser exacto.
- **Caracteres**: se cuentan sobre el texto crudo (no el normalizado); cuentan espacios y tabuladores, no `\n` ni `\r`. Se cuentan **code points** Unicode, no unidades UTF-16: un emoji cuenta 1 (con `length` contaria 2) porque es lo que el usuario percibe como un caracter. No se agrupan clusters de grafemas (un emoji con modificadores cuenta varios).
- **Codificacion**: UTF-8; el BOM inicial se descarta.
- **Desempate**: `Intl.Collator('es')` con locale fijo, de modo que el resultado no depende de la configuracion regional del equipo y respeta el orden del espanol (`n` < `ñ` < `o`, y las tildes no se ordenan despues de la `z` como pasaria con una comparacion por code units). No es numerico: `10` va antes que `2`.

## Complejidad computacional

Sea **n** la longitud del texto en caracteres, **m** el numero total de palabras y **k** el numero de palabras distintas (k <= m <= n).

| Fase                                               | Tiempo                   |
| -------------------------------------------------- | ------------------------ |
| Lectura del archivo                                | O(n)                     |
| Normalizacion (NFC + minusculas)                   | O(n)                     |
| Tokenizacion (una pasada con la regex)             | O(n)                     |
| Conteo con `Map` (insercion/lectura O(1) esperado) | O(m) esperado            |
| Conteo de caracteres (una pasada)                  | O(n)                     |
| Ordenamiento de las k palabras distintas           | O(k log k) comparaciones |
| Formato de salida                                  | O(k)                     |

**Tiempo total: O(n + k log k)**, ya que m <= n. Cada comparacion del ordenamiento compara cadenas, cuyo coste depende de su longitud; con palabras de longitud acotada se considera O(1). En el peor caso del `Map` (colisiones) el conteo seria O(m^2), pero con las tablas hash de V8 se considera O(m) esperado.

**Espacio: O(n + k)**: la implementacion lee el archivo completo en memoria (O(n)), mantiene la lista de las m palabras (O(m), que esta acotada por O(n)) y el `Map` de k entradas. Los valores concretos dependen de la representacion de V8.

Para archivos que no caben en memoria, la alternativa es leer por streaming por bloques, tokenizando de forma incremental (cuidando las palabras partidas entre dos bloques) y actualizando el `Map` sin conservar la lista de palabras. El tiempo seguiria siendo O(n + k log k) y el espacio bajaria a O(k) mas el bloque en curso.

Prueba de rendimiento: procesar 200 000 palabras (1,2 millones de caracteres) debe tardar menos de 1 segundo; en la maquina de desarrollo tarda unos pocos cientos de milisegundos. El umbral depende del reloj, asi que en un equipo muy cargado podria requerir ajuste.
