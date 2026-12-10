/**
 * Configuracion del runner de pruebas de la Parte 4.
 *
 * Se usa el runner de Playwright unicamente como ejecutor de pruebas unitarias: ninguna prueba
 * abre un navegador, por lo que no hace falta instalar navegadores. Se eligio porque permite
 * ver y ejecutar cada prueba desde la pestana Testing de VS Code.
 */
import { defineConfig } from '@playwright/test';

export default defineConfig({
  // Carpeta donde viven las pruebas; solo los archivos *.spec.ts son pruebas.
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  // Las pruebas son independientes (cada una escribe su propio archivo temporal), por lo que
  // pueden correr en paralelo.
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  // Progreso por consola y un informe HTML navegable que no se abre solo al terminar.
  reporter: [['list'], ['html', { open: 'never' }]],
});
