# Prueba tecnica QA Farmatodo

Suite automatizada con **Playwright + TypeScript** contra <https://wordcounter.net/>.

## Parte 1: alcance

La suite valida, con la configuracion por defecto del sitio (sin tocar settings, x2/x3 ni OPTIONS):

1. Numero de **palabras**.
2. Numero de **caracteres**.
3. Las **3 palabras mas repetidas** con su conteo y porcentaje (seccion _Keyword Density_).

La Parte 4 (frecuencia de palabras) esta en `src/word-frequency/`; ver la seccion [Parte 4](#parte-4-frecuencia-de-palabras).

## Requisitos

- Node.js 20.19 o superior (probado con Node 26.15). Es el minimo que exige ESLint 10.
- Acceso a internet (los tests ejecutan el sitio real).
- VS Code con la extension **Playwright Test for VS Code** (`ms-playwright.playwright`), recomendada en `.vscode/extensions.json`.

## Instalacion

```bash
git clone <url-del-repositorio>
cd <carpeta-del-repositorio>
npm install
npx playwright install chromium
```

Se usa el Chromium que descarga Playwright (no el Chrome del sistema) para que la ejecucion sea reproducible en cualquier maquina o CI.

## Como ejecutar

### Consola

| Comando                                   | Descripcion                                             |
| ----------------------------------------- | ------------------------------------------------------- |
| `npm test`                                | Ejecuta toda la suite (headless): Parte 1 y Parte 4     |
| `npm run test:headed`                     | Ejecuta con el navegador visible                        |
| `npm run test:ui`                         | Abre el modo UI de Playwright                           |
| `npm run report`                          | Abre el reporte HTML de la ultima ejecucion             |
| `npm run word-frequency -- <archivo.txt>` | Ejecuta el contador de frecuencia de palabras (Parte 4) |
| `npm run lint`                            | ESLint (incluye reglas de `eslint-plugin-playwright`)   |
| `npm run typecheck`                       | `tsc --noEmit` con `strict: true`                       |
| `npm run format`                          | Prettier                                                |

### Pestana Testing de VS Code

1. Abrir la carpeta `prueba-qa-farmatodo` como raiz del workspace (el `playwright.config.ts` debe estar en la raiz).
2. Instalar la extension recomendada cuando VS Code lo sugiera.
3. Abrir la pestana **Testing** (icono del matraz). Los escenarios aparecen agrupados asi:
   - `Palabras y caracteres`
   - `Keyword Density - lista vacia`
   - `Keyword Density - palabras mas repetidas`
4. Ejecutar todo, un grupo o un escenario con el boton de play; marcar _Show browser_ para verlo en vivo.
5. Evidencia de la ejecucion: tras correr un escenario, se puede abrir su trace desde la pestana Testing (clic derecho sobre el test > _Open trace_) para ver paso a paso las acciones y la captura de cada instante. Cada test conserva ademas una captura final de pantalla, visible en el informe HTML (`npm run report`).

`npx playwright test --list` muestra el mismo arbol por consola: 58 tests en total, 27 del proyecto `chromium` (Parte 1) y 31 del proyecto `unitarios` (Parte 4).

## Escenarios

Cada escenario es un `test()` individual, con nombre en espanol. Los datos estan en `tests/data/scenarios.ts` (T1 a T22 sin numeracion continua: se conservan los identificadores aprobados).

| Grupo                             | Escenarios                                                                                             |
| --------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Palabras y caracteres (18 tests)  | T1, T2, T3, T4, T5, T6, T7, T8, T9, T10, T11, T16, T17, T18, T19, T20, T21 (apostrofes), T22 (numeros) |
| Keyword Density - lista vacia (1) | T1 (mensaje "Start typing your document to get a list of most used keywords")                          |
| Keyword Density - top 3 (8)       | T3, T4, T5, T6, T17, T18, T19, T20                                                                     |

T11, T16, T21 y T22 validan solo palabras y caracteres (tildes, apostrofes y numeros se excluyen de Keyword Density a proposito).

## Estructura

```
prueba-qa-farmatodo/
  playwright.config.ts          Config central y reporters (list, html, resumen propio)
  reporters/
    summary-reporter.ts         Reporter propio: ejecutados, pasados, fallidos y error de cada fallo
  src/
    word-counter/
      types.ts                  Keyword y ScenarioData
      pages/WordCounterPage.ts  Page Object (localizadores encapsulados)
      parsers/
        number-parser.ts        Normaliza numeros con separador de miles ("10,000" -> 10000)
        keyword-parser.ts       Convierte " 3 (19%)" + palabra en un Keyword tipado
    word-frequency/             Parte 4: analizador de frecuencia de palabras y CLI
  tests/
    fixtures.ts                 Fixture `wordCounter`: abre el sitio y entrega el Page Object
    word-counter.spec.ts        Parte 1: tests data-driven agrupados con test.describe
    data/
      scenarios.ts              Datos de prueba tipados con resultado esperado declarado
      text-builders.ts          Generacion de textos largos por codigo
    word-frequency/             Parte 4: pruebas unitarias y de la CLI (sin navegador)
      helpers.ts                Rutas, salida esperada del enunciado y utilidades comunes
      word-frequency.spec.ts    Pruebas del analizador (26 tests)
      cli.spec.ts               Pruebas de la CLI como proceso hijo (5 tests)
  examples/                     Archivos de entrada de ejemplo para la Parte 4
  .vscode/                      Extension recomendada y ajustes
  eslint.config.mjs             Reglas de ESLint
  .prettierrc.json              Formato de Prettier
  tsconfig.json                 TypeScript estricto
  package.json                  Dependencias, scripts y version minima de Node
```

## Decisiones de diseno

- **Page Object (SRP)**: `WordCounterPage` es el unico lugar que conoce selectores (`#box`, `#word_count`, `#character_count`, `#kwd-accordion-data`). Expone metodos de intencion: `typeText`, `getWordCount`, `getCharacterCount`, `getTopKeywords(n)`, `isEmptyKeywordsMessageVisible`. Si el sitio cambia, se corrige en un solo archivo.
- **Parsers separados (SRP / OCP)**: la normalizacion de numeros con separador de miles y el parseo del badge de Keyword Density viven fuera del Page Object y son funciones puras, faciles de probar y de extender.
- **Datos separados del codigo de test (OCP)**: agregar un escenario es agregar un objeto `ScenarioData` en `scenarios.ts`; el spec no cambia. El campo `expectedTopKeywords` es opcional segun el escenario valide o no Keyword Density.
- **Esperados independientes del sitio**: los valores salen de un conteo manual declarado en los datos. Para los textos largos (T17, T18) los esperados se calculan por constantes y formula (palabras por unidad x repeticiones, caracteres de la unidad + separadores), nunca leyendo lo que muestra el sitio.
- **Fixture de Playwright (DIP)**: los tests dependen de la abstraccion `wordCounter` inyectada, no construyen la pagina ni navegan por su cuenta.
- **Sin sleeps**: no hay `waitForTimeout`. El sitio actualiza los contadores ~250 ms despues de escribir, por lo que se usa `expect.poll(...)` con reintento automatico hasta el timeout de `expect` (10 s). `getTopKeywords` toma una lectura atomica de la lista con `evaluateAll` para no mezclar estados intermedios. Se usa `expect.poll` y no `toHaveText` porque los valores se comparan ya normalizados (numeros, no cadenas con comas).
- **Aserciones suaves en "Palabras y caracteres"**: un escenario reporta a la vez palabras y caracteres incorrectos en lugar de detenerse en el primero.
- **Aislamiento**: cada test usa un contexto nuevo (el sitio persiste el texto en `localStorage`), y los tests corren en paralelo sin estado compartido.
- **Aislamiento de terceros**: el fixture `page` aborta toda peticion fuera de `wordcounter.net` y sus subdominios (anuncios y analitica, que no forman parte de lo probado). Sin esto, con varios workers en paralelo la carga de publicidad saturaba el navegador y algunos tests agotaban el timeout.
- **Como se actualizan los contadores del sitio**: el sitio no escucha el evento `input`; recalcula con un retardo de unos 300 ms a partir de eventos de foco y de teclado. `fill()` funciona porque enfoca el area de texto. Por eso no se asume una actualizacion inmediata y las lecturas se hacen con `expect.poll`.
- **Reporter propio** (`reporters/summary-reporter.ts`, clase que implementa `Reporter`): se registra en `playwright.config.ts` junto a `list` y `html`, por lo que se genera siempre en cada ejecucion. Imprime escenarios ejecutados, pasados, fallidos y la descripcion del error de cada fallo (sin codigos de color).
- **Evidencia de ejecucion**: trace y screenshot se guardan en todos los tests (`trace: 'on'`, `screenshot: 'on'`), de modo que tambien los escenarios que pasan dejan evidencia visual. El video se descarto: en una corrida aislada el cierre de contexto con grabacion de video agoto el timeout en 5 tests bajo carga; el trace es mas util para depurar. `retries: 0` para que un fallo bloquee en el primer intento y no se enmascare una inestabilidad.
- **Calidad**: TypeScript con `strict: true` (+ `noUncheckedIndexedAccess`), ESLint con `typescript-eslint` y `eslint-plugin-playwright`, Prettier.

## Suposiciones

- Se usan textos en ingles o sin palabras ambiguas para Keyword Density; los textos de relleno no usan stop words ni nombres propios ingleses que el sitio pueda excluir.
- Solo se usa el navegador Chromium; no hay matriz multi-navegador.
- Idioma de pagina `en-US` (configurado en `locale`) para obtener el mismo formato de numeros.
- Porcentaje de Keyword Density = apariciones / total de apariciones de palabras no excluidas, redondeado al entero (mitad hacia arriba); los esperados ya incluyen ese redondeo.
- Criterio de desempate en el ranking: primera aparicion en el texto.
- En T18 el texto es `ab` repetido 5000 veces unido por un espacio (sin espacio final): 14,999 caracteres.

## Limitaciones

- La suite depende de un sitio externo en produccion: una caida o un cambio de selectores o reglas lo detectara como fallo.
- Los tiempos por test (~7 s) estan dominados por la carga del sitio, no por las aserciones.
- Con la maquina muy cargada (poca memoria libre y muchos navegadores abiertos) el sitio puede tardar en registrar el texto y algun test fallar por timeout. Si ocurre, volver a ejecutar o reducir el paralelismo: `npx playwright test --workers=3`.
- No se cubren defectos conocidos del sitio (nombres propios tratados como stop words, tildes, espacios no separables, rendimiento con muchas lineas, persistencia con AutoSave desactivado, limite de 100k caracteres). Se documentaran como hallazgos en la Parte 2; no forman parte de esta suite porque fallarian a proposito.

## Reportes

Cada ejecucion produce:

1. Salida `list` con el avance por escenario.
2. **Resumen en consola** del reporter propio. Con `npm test` cuenta los tests de las dos partes (en el resumen se llaman "escenarios"); con `npx playwright test --project=chromium` solo los de la Parte 1 (27). Ejemplo con `npm test`:

```
==================== RESUMEN DE EJECUCION ====================
Escenarios ejecutados : 58
Escenarios pasados    : 58
Escenarios fallidos   : 0
Estado global         : passed
==============================================================
```

Ante fallos agrega la seccion `Detalle de fallos` con el nombre del escenario y el mensaje de error esperado/recibido.

3. **Reporte HTML** en `playwright-report/` (`npm run report` para abrirlo). Los artefactos de cada ejecucion (capturas y traces) quedan en `test-results/`.

## Parte 4: frecuencia de palabras

Programa en TypeScript que lee un archivo de texto, cuenta palabras y caracteres y muestra un histograma de frecuencias.

### Requisitos

- Node.js 20.19 o superior. `tsx` (devDependency) ejecuta TypeScript directamente, sin paso de compilacion; se instala con `npm install`.

### Como ejecutarlo

CLI:

```bash
npm run word-frequency -- examples/ejemplo-farmatodo.txt
npm run word-frequency -- examples/ejemplo-espanol.txt
```

Errores (archivo inexistente, ruta que es un directorio, falta el argumento o sobran argumentos): mensaje en `stderr` y codigo de salida `1`. Un archivo vacio no es error: imprime `0 words` y `0 characters` sin lista.

Pruebas, sin abrir navegador:

```bash
npx playwright test --project=unitarios
```

Desde la pestana **Testing** de VS Code aparecen dos proyectos: `chromium` (Parte 1, sitio real) y `unitarios` (Parte 4). Ejecutar solo `unitarios` no abre ningun navegador. `playwright.config.ts` define `testMatch` por proyecto: `chromium` ejecuta `word-counter*.spec.ts` y `unitarios` ejecuta `tests/word-frequency/**`. `npm test` ejecuta ambos.

### Formato de salida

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

### Arquitectura (`src/word-frequency/`)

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

### Suposiciones sobre el texto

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

### Complejidad computacional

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
