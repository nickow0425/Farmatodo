import { expect, test } from './fixtures';
import { EMPTY_KEYWORDS_MESSAGE, TOP_KEYWORDS_LIMIT, scenarios } from './data/scenarios';

const softExpect = expect.configure({ soft: true });

const withKeywords = scenarios.filter(({ expectedTopKeywords }) => expectedTopKeywords);
const emptyKeywordScenarios = withKeywords.filter(
  ({ expectedTopKeywords }) => expectedTopKeywords?.length === 0,
);
const rankedKeywordScenarios = withKeywords.filter(
  ({ expectedTopKeywords }) => (expectedTopKeywords?.length ?? 0) > 0,
);

test.describe('Palabras y caracteres', () => {
  for (const scenario of scenarios) {
    test(scenario.name, async ({ wordCounter }) => {
      await wordCounter.typeText(scenario.text);

      await softExpect
        .poll(() => wordCounter.getWordCount(), { message: 'numero de palabras' })
        .toBe(scenario.expectedWords);
      await softExpect
        .poll(() => wordCounter.getCharacterCount(), { message: 'numero de caracteres' })
        .toBe(scenario.expectedCharacters);
    });
  }
});

test.describe('Keyword Density - lista vacia', () => {
  for (const scenario of emptyKeywordScenarios) {
    test(scenario.name, async ({ wordCounter }) => {
      await wordCounter.typeText(scenario.text);

      await softExpect
        .poll(() => wordCounter.isEmptyKeywordsMessageVisible(), {
          message: 'mensaje de lista vacia visible',
        })
        .toBe(true);
      await softExpect
        .poll(() => wordCounter.getEmptyKeywordsMessage(), { message: 'texto del mensaje' })
        .toBe(EMPTY_KEYWORDS_MESSAGE);
      await softExpect
        .poll(() => wordCounter.getTopKeywords(TOP_KEYWORDS_LIMIT), { message: 'keywords' })
        .toEqual([]);
    });
  }
});

test.describe('Keyword Density - palabras mas repetidas', () => {
  for (const scenario of rankedKeywordScenarios) {
    test(scenario.name, async ({ wordCounter }) => {
      await wordCounter.typeText(scenario.text);

      await expect
        .poll(() => wordCounter.getTopKeywords(TOP_KEYWORDS_LIMIT), {
          message: 'top de palabras mas repetidas con su conteo y porcentaje',
        })
        .toEqual(scenario.expectedTopKeywords);
    });
  }
});
