import { describe, expect, it } from 'vitest';
import {
  MUTUAL_AUTOSAVE_KEY,
  clearMutualDraft,
  readMutualDraft,
  writeMutualDraft,
} from './MutualDraftStorage';

const memoryStorage = () => {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
    values,
  };
};

describe('mutual draft storage', () => {
  it('writes, reads and clears an independent mutual draft', () => {
    const storage = memoryStorage();
    writeMutualDraft(
      storage,
      { terms: { amount: '750' } },
      '2026-09-04T17:30:00Z'
    );
    expect(readMutualDraft(storage)).toEqual({
      schemaVersion: 4,
      state: { terms: { amount: '750' } },
      savedAt: '2026-09-04T17:30:00Z',
    });
    clearMutualDraft(storage);
    expect(storage.values.has(MUTUAL_AUTOSAVE_KEY)).toBe(false);
  });

  it('opens a v3 deed and records the book in a v4 draft when saved', () => {
    const storage = memoryStorage();
    const previousKey = 'central-docs.mutual-draft.v3';
    const savedAt = '2026-12-26T12:00:00Z';
    const state = {
      terms: { instrumentType: 'PUBLIC_DEED', deedNumber: '15' },
    };
    storage.setItem(
      previousKey,
      JSON.stringify({ schemaVersion: 3, state, savedAt })
    );
    expect(readMutualDraft(storage).state).toEqual(state);

    const updated = { terms: { ...state.terms, protocolBookNumber: '2' } };
    writeMutualDraft(storage, updated, savedAt);
    expect(readMutualDraft(storage)).toEqual({
      schemaVersion: 4,
      state: updated,
      savedAt,
    });
    expect(storage.getItem(previousKey)).toBeNull();
  });

  it('discards malformed saved data', () => {
    const storage = memoryStorage();
    storage.setItem(MUTUAL_AUTOSAVE_KEY, '{broken');
    expect(readMutualDraft(storage)).toBeNull();
    expect(storage.values.has(MUTUAL_AUTOSAVE_KEY)).toBe(false);
  });
});
