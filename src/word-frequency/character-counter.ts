import type { CharacterCounter } from './contracts';

const LINE_FEED = 0x0a;
const CARRIAGE_RETURN = 0x0d;

export class CodePointCharacterCounter implements CharacterCounter {
  count(text: string): number {
    let total = 0;
    for (const character of text) {
      const codePoint = character.codePointAt(0);
      if (codePoint !== LINE_FEED && codePoint !== CARRIAGE_RETURN) {
        total++;
      }
    }
    return total;
  }
}
