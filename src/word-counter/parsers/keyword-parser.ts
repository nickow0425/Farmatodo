import type { Keyword } from '../types';
import { parseFormattedInteger } from './number-parser';

const BADGE_FORMAT = /^\s*([\d,]+)\s*\((\d+)%\)\s*$/;

export interface RawKeyword {
  readonly word: string;
  readonly badge: string;
}

export function parseKeyword({ word, badge }: RawKeyword): Keyword {
  const match = BADGE_FORMAT.exec(badge);
  if (!match?.[1] || !match[2]) {
    throw new Error(`Formato de keyword no reconocido: "${badge}"`);
  }
  return {
    word: word.trim(),
    count: parseFormattedInteger(match[1]),
    percentage: Number(match[2]),
  };
}
