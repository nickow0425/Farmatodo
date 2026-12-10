# Prueba tecnica QA Farmatodo

Repositorio de la prueba tecnica para el cargo de Ingeniero de Calidad QA. Contiene dos proyectos independientes en TypeScript: una suite de automatizacion con Playwright (Parte 1) y un algoritmo de frecuencia de palabras (Parte 4). Cada proyecto tiene su propio `package.json`, su propio README con el detalle y se instala y ejecuta dentro de su carpeta.

## Contenido del repositorio

| Parte | Carpeta                                                                 | Que es                                                                         | Pruebas                       |
| ----- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------- |
| 1     | [`parte-1-suite-playwright/`](parte-1-suite-playwright/README.md)       | Suite automatizada con Playwright contra <https://wordcounter.net/>            | 27 escenarios E2E (navegador) |
| 4     | [`parte-4-contador-frecuencia/`](parte-4-contador-frecuencia/README.md) | Algoritmo que cuenta palabras, caracteres y frecuencias de un archivo de texto | 31 pruebas (sin navegador)    |

Las partes 2 (reporte de fallas de wordcounter.net) y 3 (reporte de UX de farmatodo.com) son reportes con capturas y se entregan como documentos aparte, no forman parte de este repositorio.

### Relacion con lo que pide el enunciado

| Punto del enunciado                   | Donde esta                                                                                                |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 1. Suite de pruebas automatizadas     | `parte-1-suite-playwright/`: valida palabras, caracteres y las 3 palabras mas repetidas (Keyword Density) |
| 1. Reporte resumen de la ejecucion    | Reporter propio de la Parte 1: escenarios ejecutados, pasados, fallidos y descripcion de cada error       |
| 1 y 4. Instrucciones para ejecutar    | Este README y el README de cada carpeta                                                                   |
| 2. Reporte de fallas                  | Documento aparte (5 hallazgos reproducidos, con pasos y capturas)                                         |
| 3. Reporte de UX                      | Documento aparte (3 problemas, con vista, pasos y capturas)                                               |
| 4. Contador de frecuencia de palabras | `parte-4-contador-frecuencia/`: salida exacta del ejemplo del enunciado                                   |
| 4. Complejidad computacional          | Seccion "Complejidad computacional" del README de la Parte 4                                              |

## Requisitos

- **Node.js 20.19 o superior** (probado con Node 26.15). Es el minimo que exige ESLint 10. Incluye `npm`.
- **Acceso a internet** para la Parte 1, porque ejecuta el sitio real. La Parte 4 no lo necesita.
- **VS Code** con la extension **Playwright Test for VS Code** (`ms-playwright.playwright`) si se quieren ver las pruebas en la pestana Testing. Esta recomendada en `.vscode/extensions.json`.

## Ejecucion rapida

Despues de clonar el repositorio:

```bash
git clone <url-del-repositorio>
cd <carpeta-del-repositorio>
```

**Parte 1: suite de automatizacion** (descarga Chromium la primera vez):

```bash
cd parte-1-suite-playwright
npm install
npx playwright install chromium
npm test
```

Al terminar imprime un resumen con escenarios ejecutados, pasados y fallidos, y genera un reporte HTML (`npm run report` lo abre).

**Parte 4: contador de frecuencia de palabras:**

```bash
cd parte-4-contador-frecuencia
npm install
npm start -- examples/ejemplo-farmatodo.txt
npm test
```

La salida para el archivo de ejemplo es exactamente la del enunciado:

```
14 words
99 characters

farmatodo: 6
cuida: 3
salud: 2
tu: 2
toda: 1
```

Los dos guiones (`--`) son necesarios para que npm pase la ruta del archivo al programa. Se puede usar cualquier otro archivo de texto: `npm start -- ruta/a/mi-archivo.txt`.

## Estructura del repositorio

```
.
  README.md                              Este archivo: vision general del repositorio
  .gitignore                             Excluye node_modules, resultados y reportes generados
  .gitattributes                         Normaliza los finales de linea
  .vscode/
    extensions.json                      Recomienda la extension de Playwright
    settings.json                        Ajustes del editor para el proyecto
  parte-1-suite-playwright/
    README.md                            Alcance, escenarios, decisiones de diseno y limitaciones
    package.json                         Dependencias y scripts de la Parte 1
    playwright.config.ts                 Configuracion central y reporters (list, html, resumen propio)
    reporters/
      summary-reporter.ts                Reporter propio: ejecutados, pasados, fallidos y error de cada fallo
    src/word-counter/
      types.ts                           Tipos Keyword y ScenarioData
      pages/WordCounterPage.ts           Page Object: unico lugar que conoce los selectores del sitio
      parsers/number-parser.ts           Normaliza numeros con separador de miles ("10,000" -> 10000)
      parsers/keyword-parser.ts          Convierte " 3 (19%)" y la palabra en un Keyword tipado
    tests/
      fixtures.ts                        Fixture que abre el sitio y entrega el Page Object
      word-counter.spec.ts               Tests data-driven agrupados con test.describe
      data/scenarios.ts                  Escenarios tipados con el resultado esperado declarado
      data/text-builders.ts              Generacion por codigo de los textos largos
  parte-4-contador-frecuencia/
    README.md                            Formato de salida, suposiciones y complejidad computacional
    package.json                         Dependencias y scripts de la Parte 4
    playwright.config.ts                 Configuracion del runner de pruebas (sin navegador)
    src/
      contracts.ts                       Interfaces pequenas y tipos del resultado
      text-file-reader.ts                Lee UTF-8, quita el BOM y traduce errores de lectura
      word-tokenizer.ts                  Normaliza y extrae las palabras
      frequency-counter.ts               Cuenta apariciones con un Map
      character-counter.ts               Cuenta los caracteres del texto crudo
      frequency-sorter.ts                Ordena por frecuencia y desempata alfabeticamente
      report-formatter.ts                Genera la salida de texto
      word-frequency-analyzer.ts         Orquesta el flujo con dependencias inyectadas
      create-analyzer.ts                 Raiz de composicion: crea el analizador con las clases concretas
      errors.ts                          Errores propios de lectura de archivos
      cli.ts                             Punto de entrada de linea de comandos y codigos de salida
    tests/                               Pruebas del analizador y de la CLI como proceso hijo
    examples/                            ejemplo-farmatodo.txt (el del enunciado) y ejemplo-espanol.txt
```

Cada proyecto incluye ademas su `tsconfig.json` (TypeScript estricto), `eslint.config.mjs` y `.prettierrc.json`.

## Como esta resuelto cada proyecto

### Parte 1: suite de automatizacion

- **Que valida:** con la configuracion por defecto del sitio, el numero de palabras, el numero de caracteres y las 3 palabras mas repetidas con su conteo y porcentaje (seccion Keyword Density).
- **Escenarios:** 27 pruebas con nombre en espanol, cada una un `test()` individual. Los datos viven en `tests/data/scenarios.ts`, separados del codigo de las pruebas: agregar un escenario es agregar un objeto, sin tocar el spec.
- **Resultados esperados independientes del sitio:** salen de un conteo manual declarado en los datos, nunca de lo que muestra el sitio. Los textos de Keyword Density usan palabras que el sitio no excluye como stop words.
- **Arquitectura:** Page Object para los selectores, parsers puros para interpretar los textos del sitio, fixture de Playwright para abrir la pagina y datos tipados separados.
- **Sin esperas fijas:** no hay `sleep`. Los contadores del sitio se actualizan con retardo, asi que las lecturas se reintentan con `expect.poll` hasta el timeout.
- **Aislamiento:** cada prueba usa un contexto de navegador nuevo, porque el sitio guarda el texto en `localStorage`. Las peticiones de terceros (anuncios y analitica) se bloquean.
- **Reporte:** reporter propio que siempre imprime el resumen (ejecutados, pasados, fallidos y descripcion del error), mas el reporte HTML de Playwright. Cada prueba conserva captura de pantalla y trace como evidencia de la ejecucion.

### Parte 4: contador de frecuencia de palabras

- **Que hace:** lee un archivo de texto y muestra el total de palabras, el total de caracteres (con espacios, sin saltos de linea) y el histograma de frecuencias ordenado de mayor a menor, con desempate alfabetico.
- **Arquitectura:** cada pieza tiene una sola responsabilidad (leer, tokenizar, contar, ordenar, formatear) y el orquestador depende de interfaces, no de clases concretas. Las dependencias se inyectan en una raiz de composicion.
- **Definicion de palabra:** secuencia de letras Unicode (con tildes y enie) o digitos, sin distinguir mayusculas. Las demas decisiones sobre apostrofes, guiones, numeros y caracteres estan documentadas en su README.
- **Complejidad:** tiempo O(n + k log k) y espacio O(n + k), con n la longitud del texto y k las palabras distintas. La justificacion y la alternativa por streaming estan en su README.
- **Errores:** archivo inexistente, ruta que es un directorio o argumentos incorrectos producen un mensaje claro y codigo de salida distinto de cero.

## Pestana Testing de VS Code

Para ver y ejecutar cada prueba por separado desde la pestana **Testing** (icono del matraz):

1. Instalar la extension `ms-playwright.playwright`. VS Code la sugiere al abrir el repositorio.
2. Ejecutar `npm install` en la carpeta de la parte que se quiere probar (y `npx playwright install chromium` en la Parte 1).
3. Abrir en VS Code directamente la carpeta de esa parte (`parte-1-suite-playwright` o `parte-4-contador-frecuencia`), de modo que su `playwright.config.ts` quede en la raiz del workspace. Si se abre el repositorio completo, la extension detecta las dos configuraciones y hay que seleccionar una.
4. Ejecutar todo, un grupo o una prueba con el boton de play. En la Parte 1 se puede marcar _Show browser_ para ver el navegador en vivo, y abrir el trace de cada prueba (clic derecho > _Open trace_).

## Calidad del codigo

- TypeScript con `strict: true` y `noUncheckedIndexedAccess` en ambos proyectos.
- ESLint (`typescript-eslint` y `eslint-plugin-playwright`) y Prettier configurados en cada proyecto: `npm run lint`, `npm run typecheck` y `npm run format`.
- Codigo comentado con cabecera por archivo y por clase, y documentacion de cada metodo publico.
- Historial de git con commits pequenos y descriptivos, con convencion de tipo (`feat`, `fix`, `docs`, `test`, `refactor`).

## Suposiciones generales

- La Parte 1 usa siempre la configuracion por defecto del sitio y solo el navegador Chromium.
- Los defectos del sitio encontrados (por ejemplo, nombres propios tratados como stop words o tokenizacion distinta con tildes) no estan como pruebas, porque fallarian a proposito. Estan documentados en el reporte de fallas de la Parte 2.
- La Parte 4 no tiene dependencias con la Parte 1: se pueden instalar y ejecutar por separado.
- Con poca memoria libre en el equipo, la suite de la Parte 1 puede ser inestable. En ese caso conviene reducir el paralelismo: `npx playwright test --workers=3`.
