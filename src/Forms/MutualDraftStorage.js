import { createDraftStorage } from './DraftStorage';

const previous = createDraftStorage('central-docs.mutual-draft.v3', 3);
export const MUTUAL_AUTOSAVE_KEY = 'central-docs.mutual-draft.v4';
const storage = createDraftStorage(MUTUAL_AUTOSAVE_KEY, 4);

export const readMutualDraft = (localStorage) =>
  storage.read(localStorage) || previous.read(localStorage);

export function writeMutualDraft(localStorage, state, savedAt) {
  storage.write(localStorage, state, savedAt);
  previous.clear(localStorage);
}

export function clearMutualDraft(localStorage) {
  storage.clear(localStorage);
  previous.clear(localStorage);
}
