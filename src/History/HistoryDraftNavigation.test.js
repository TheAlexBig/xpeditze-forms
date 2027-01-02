import { describe, expect, it, vi } from 'vitest';
import { churchWorkflows } from '../Forms/ChurchDraftStorage';
import { readMarriageDraft } from '../Forms/MarriageDraftStorage';
import { readMutualDraft } from '../Forms/MutualDraftStorage';
import { prepareHistoryDraft } from './HistoryDraftNavigation';

const memoryStorage = () => {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    removeItem: (key) => values.delete(key),
    setItem: (key, value) => values.set(key, value),
  };
};

describe('history draft navigation', () => {
  it.each([
    ['mutual', '/mutuo', readMutualDraft],
    ['marriage', '/matrimonio', readMarriageDraft],
  ])('prepares a %s draft in local storage', (type, route, readDraft) => {
    const storage = memoryStorage();
    const draft = { value: type };

    expect(
      prepareHistoryDraft(
        { type, draft },
        storage,
        vi.fn(),
        '2026-11-23T12:00:00.000Z'
      )
    ).toBe(route);
    expect(readDraft(storage)).toEqual({
      schemaVersion: 4,
      state: draft,
      savedAt: '2026-11-23T12:00:00.000Z',
    });
  });

  it('reopens each church workflow without overwriting the other draft', () => {
    const storage = memoryStorage();
    const { FOUNDATION, ELECTION } = churchWorkflows;
    const foundationDraft = {
      mode: 'FOUNDATION',
      church: { name: 'Iglesia Nueva' },
    };
    const electionDraft = {
      mode: 'ELECTION',
      church: { name: 'Iglesia Constituida' },
    };
    const loadCarSale = vi.fn();
    expect(
      prepareHistoryDraft(
        { type: 'church', draft: foundationDraft },
        storage,
        loadCarSale
      )
    ).toBe(FOUNDATION.to);
    expect(
      prepareHistoryDraft(
        { type: 'church', draft: electionDraft },
        storage,
        loadCarSale
      )
    ).toBe(ELECTION.to);
    expect(FOUNDATION.storage.read(storage)).toMatchObject({
      schemaVersion: 2,
      state: foundationDraft,
    });
    expect(ELECTION.storage.read(storage)).toMatchObject({
      schemaVersion: 1,
      state: electionDraft,
    });
    ELECTION.storage.clear(storage);
    expect(ELECTION.storage.read(storage)).toBeNull();
    expect(FOUNDATION.storage.read(storage).state).toEqual(foundationDraft);
    expect(loadCarSale).not.toHaveBeenCalled();
  });

  it('preserves a version 1 foundation draft while moving it to version 2', () => {
    const storage = memoryStorage();
    const { FOUNDATION } = churchWorkflows;
    const oldKey = 'central-docs.church-foundation-draft.v1';
    const savedAt = '2026-11-23T12:00:00.000Z';
    const state = {
      mode: 'FOUNDATION',
      members: [{ id: 'founder', name: 'María López', age: 51 }],
    };
    storage.setItem(
      oldKey,
      JSON.stringify({ schemaVersion: 1, savedAt, state })
    );
    expect(FOUNDATION.storage.read(storage).state).toEqual(state);
    expect(storage.getItem(oldKey)).not.toBeNull();
    FOUNDATION.storage.write(storage, state, savedAt);
    expect(FOUNDATION.storage.read(storage)).toEqual({
      schemaVersion: 2,
      savedAt,
      state,
    });
    expect(storage.getItem(oldKey)).toBeNull();
  });

  it('loads a vehicle sale draft through application state', () => {
    const loadDraft = vi.fn();
    const historyItem = { type: 'car-sale', draft: { vehicle: 'P123' } };

    expect(prepareHistoryDraft(historyItem, memoryStorage(), loadDraft)).toBe(
      '/compra-venta'
    );
    expect(loadDraft).toHaveBeenCalledWith(historyItem);
  });
});
