import { describe, expect, it } from 'vitest';
import {
  CAR_SALE_AUTOSAVE_KEY,
  clearCarSaleDraft,
  readCarSaleDraft,
  writeCarSaleDraft,
} from './CarSaleDraftStorage';

const memoryStorage = () => {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
    values,
  };
};

describe('car sale draft storage', () => {
  it('writes, reads and clears a draft', () => {
    const storage = memoryStorage();
    const edits = {
      vendorStates: { nombre: 'Rosa', fecha_nacimiento: '12/01/19' },
    };
    const progress = { activeStep: 1, lastStep: 1, returnToReview: false };
    writeCarSaleDraft(
      storage,
      { carStates: { placa: 'P123' } },
      '2026-08-24T03:00:00Z',
      edits,
      progress
    );
    expect(readCarSaleDraft(storage)).toEqual({
      schemaVersion: 5,
      edits,
      progress,
      state: { carStates: { placa: 'P123' } },
      savedAt: '2026-08-24T03:00:00Z',
    });
    clearCarSaleDraft(storage);
    expect(storage.values.has(CAR_SALE_AUTOSAVE_KEY)).toBe(false);
  });

  it('recovers a v4 draft and removes it after the next v5 save', () => {
    const storage = memoryStorage();
    const oldKey = 'xpeditze.car-sale-draft.v4';
    const olderDraft = {
      schemaVersion: 4,
      state: { carStates: { placa: 'P123' } },
      savedAt: '2026-08-24T03:00:00Z',
    };
    storage.setItem(oldKey, JSON.stringify(olderDraft));

    expect(readCarSaleDraft(storage)).toEqual(olderDraft);
    writeCarSaleDraft(storage, olderDraft.state, olderDraft.savedAt);
    expect(storage.values.has(oldKey)).toBe(false);
    expect(readCarSaleDraft(storage).state).toEqual(olderDraft.state);
  });

  it('discards malformed saved data', () => {
    const storage = memoryStorage();
    storage.setItem(CAR_SALE_AUTOSAVE_KEY, '{broken');
    expect(readCarSaleDraft(storage)).toBeNull();
    expect(storage.values.has(CAR_SALE_AUTOSAVE_KEY)).toBe(false);
  });

  it('discards drafts from unsupported schema versions', () => {
    const storage = memoryStorage();
    storage.setItem(
      CAR_SALE_AUTOSAVE_KEY,
      JSON.stringify({
        schemaVersion: 2,
        state: { carStates: { placa: 'P123' } },
        savedAt: '2026-08-24T03:00:00Z',
      })
    );

    expect(readCarSaleDraft(storage)).toBeNull();
    expect(storage.values.has(CAR_SALE_AUTOSAVE_KEY)).toBe(false);
  });
});
