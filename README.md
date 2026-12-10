# Prueba tecnica QA Farmatodo

Este repositorio contiene dos proyectos independientes. Cada uno tiene su propio `package.json`, su propio README y se instala y ejecuta dentro de su carpeta.

| Parte | Carpeta                                                                 | Que es                                                                           |
| ----- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| 1     | [`parte-1-suite-playwright/`](parte-1-suite-playwright/README.md)       | Suite automatizada con Playwright y TypeScript contra <https://wordcounter.net/> |
| 4     | [`parte-4-contador-frecuencia/`](parte-4-contador-frecuencia/README.md) | Algoritmo de frecuencia de palabras en TypeScript, con CLI y pruebas             |

Las partes 2 (reporte de fallas) y 3 (reporte de UX) se entregan como documentos aparte.

## Ejecucion rapida

Requisito: Node.js 20.19 o superior.

**Parte 1** (necesita internet, ejecuta el sitio real):

```bash
cd parte-1-suite-playwright
npm install
npx playwright install chromium
npm test
```

**Parte 4** (no necesita navegador):

```bash
cd parte-4-contador-frecuencia
npm install
npm start -- examples/ejemplo-farmatodo.txt
npm test
```

Los detalles, las decisiones de diseno, las suposiciones y, en la Parte 4, la explicacion de la complejidad computacional estan en el README de cada carpeta.

## Pestana Testing de VS Code

Para ver y ejecutar las pruebas desde la pestana **Testing**, instalar la extension **Playwright Test for VS Code** (`ms-playwright.playwright`, recomendada en `.vscode/extensions.json`). Como el repositorio tiene dos proyectos, la extension detecta las dos configuraciones de Playwright y permite elegir cual usar; tambien se puede abrir directamente la carpeta de una de las partes como raiz del workspace.
