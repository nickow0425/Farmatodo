import type { Tokenizer } from './contracts';

const WORD_PATTERN = /[\p{L}\p{N}\p{M}]+(?:['\u2019-][\p{L}\p{N}\p{M}]+)*/gu;

export class WordTokenizer implements Tokenizer {
  tokenize(text: string): string[] {
    const normalized = text.normalize('NFC').toLowerCase();
    return Array.from(normalized.matchAll(WORD_PATTERN), (match) => match[0]);
  }
}
