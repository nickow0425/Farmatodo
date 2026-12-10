export interface Keyword {
  readonly word: string;
  readonly count: number;
  readonly percentage: number;
}

export interface ScenarioData {
  readonly name: string;
  readonly text: string;
  readonly expectedWords: number;
  readonly expectedCharacters: number;
  readonly expectedTopKeywords?: readonly Keyword[];
}
