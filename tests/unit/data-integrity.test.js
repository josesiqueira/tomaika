import { QUOTES } from '../../js/quotes.js';
import { VOCABULARY } from '../../js/vocabulary.js';

// UT-037: QUOTES -- valid structure and unique IDs
describe('UT-037: QUOTES valid structure and unique IDs', () => {
  it('every quote has id, tier, text, author, category', () => {
    for (const quote of QUOTES) {
      expect(quote).toHaveProperty('id');
      expect(quote).toHaveProperty('tier');
      expect(quote).toHaveProperty('text');
      expect(quote).toHaveProperty('author');
      expect(quote).toHaveProperty('category');
      expect(typeof quote.id).toBe('string');
      expect(typeof quote.text).toBe('string');
      expect(typeof quote.author).toBe('string');
      expect(typeof quote.category).toBe('string');
    }
  });

  it('all IDs are unique', () => {
    const ids = QUOTES.map(q => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('all tiers are 1, 2, 3, or 4', () => {
    for (const quote of QUOTES) {
      expect([1, 2, 3, 4]).toContain(quote.tier);
    }
  });

  it('at least 1 quote exists per tier', () => {
    for (const tier of [1, 2, 3, 4]) {
      const count = QUOTES.filter(q => q.tier === tier).length;
      expect(count).toBeGreaterThanOrEqual(1);
    }
  });
});

// UT-038: VOCABULARY -- valid structure and unique IDs
describe('UT-038: VOCABULARY valid structure and unique IDs', () => {
  it('every entry has id, word, partOfSpeech, definition, examples, tier, category', () => {
    for (const entry of VOCABULARY) {
      expect(entry).toHaveProperty('id');
      expect(entry).toHaveProperty('word');
      expect(entry).toHaveProperty('partOfSpeech');
      expect(entry).toHaveProperty('definition');
      expect(entry).toHaveProperty('examples');
      expect(entry).toHaveProperty('tier');
      expect(entry).toHaveProperty('category');
      expect(typeof entry.id).toBe('string');
      expect(typeof entry.word).toBe('string');
      expect(typeof entry.definition).toBe('string');
    }
  });

  it('examples is a non-empty array for every entry', () => {
    for (const entry of VOCABULARY) {
      expect(Array.isArray(entry.examples)).toBe(true);
      expect(entry.examples.length).toBeGreaterThan(0);
    }
  });

  it('all IDs are unique', () => {
    const ids = VOCABULARY.map(v => v.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('all tiers are 1, 2, 3, or 4', () => {
    for (const entry of VOCABULARY) {
      expect([1, 2, 3, 4]).toContain(entry.tier);
    }
  });

  it('at least 1 entry exists per tier', () => {
    for (const tier of [1, 2, 3, 4]) {
      const count = VOCABULARY.filter(v => v.tier === tier).length;
      expect(count).toBeGreaterThanOrEqual(1);
    }
  });
});
