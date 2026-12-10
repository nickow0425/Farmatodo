import { expect, type Locator, type Page } from '@playwright/test';
import { parseKeyword, type RawKeyword } from '../parsers/keyword-parser';
import { parseFormattedInteger } from '../parsers/number-parser';
import type { Keyword } from '../types';

export class WordCounterPage {
  private readonly textArea: Locator;
  private readonly wordCount: Locator;
  private readonly characterCount: Locator;
  private readonly keywordItems: Locator;
  private readonly emptyKeywordsMessage: Locator;

  constructor(private readonly page: Page) {
    this.textArea = page.locator('#box');
    this.wordCount = page.locator('#word_count');
    this.characterCount = page.locator('#character_count');
    const keywordPanel = page.locator('#kwd-accordion-data');
    this.keywordItems = keywordPanel.locator('a.list-group-item');
    this.emptyKeywordsMessage = keywordPanel.locator('.message_for_empty_panel');
  }

  async open(): Promise<void> {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(this.textArea).toBeEditable();
  }

  async typeText(text: string): Promise<void> {
    await this.textArea.fill(text);
  }

  async getWordCount(): Promise<number> {
    return parseFormattedInteger(await this.readText(this.wordCount));
  }

  async getCharacterCount(): Promise<number> {
    return parseFormattedInteger(await this.readText(this.characterCount));
  }

  async getTopKeywords(limit: number): Promise<Keyword[]> {
    const rawKeywords = await this.keywordItems.evaluateAll((items): RawKeyword[] =>
      items.map((item) => ({
        word: item.querySelector('.word')?.textContent ?? '',
        badge: item.querySelector('.badge')?.textContent ?? '',
      })),
    );
    return rawKeywords.slice(0, limit).map(parseKeyword);
  }

  async isEmptyKeywordsMessageVisible(): Promise<boolean> {
    return this.emptyKeywordsMessage.isVisible();
  }

  async getEmptyKeywordsMessage(): Promise<string> {
    return (await this.emptyKeywordsMessage.textContent())?.trim() ?? '';
  }

  private async readText(locator: Locator): Promise<string> {
    return (await locator.textContent()) ?? '';
  }
}
