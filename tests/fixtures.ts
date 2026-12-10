import { test as base } from '@playwright/test';
import { WordCounterPage } from '../src/word-counter/pages/WordCounterPage';

interface Fixtures {
  wordCounter: WordCounterPage;
}

export const test = base.extend<Fixtures>({
  wordCounter: async ({ page }, use) => {
    const wordCounter = new WordCounterPage(page);
    await wordCounter.open();
    await use(wordCounter);
  },
});

export { expect } from '@playwright/test';
