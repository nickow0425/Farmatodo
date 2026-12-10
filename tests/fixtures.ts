import { test as base } from '@playwright/test';
import { WordCounterPage } from '../src/word-counter/pages/WordCounterPage';

interface Fixtures {
  wordCounter: WordCounterPage;
}

const SITE_HOST = 'wordcounter.net';

export const test = base.extend<Fixtures>({
  page: async ({ page }, use) => {
    await page.route(
      (url) => !url.hostname.endsWith(SITE_HOST),
      (route) => route.abort(),
    );
    await use(page);
  },
  wordCounter: async ({ page }, use) => {
    const wordCounter = new WordCounterPage(page);
    await wordCounter.open();
    await use(wordCounter);
  },
});

export { expect } from '@playwright/test';
