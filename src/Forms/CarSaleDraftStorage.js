import { createDraftStorage } from './DraftStorage';

const previousKey = 'xpeditze.car-sale-draft.v4';
const previous = createDraftStorage(previousKey, 4);
export const CAR_SALE_AUTOSAVE_KEY = 'xpeditze.car-sale-draft.v5';
const storage = createDraftStorage(CAR_SALE_AUTOSAVE_KEY, 5);

export function readCarSaleDraft(localStorage) {
  const draft = storage.read(localStorage);
  if (draft) {
    return {
      ...draft.state,
      schemaVersion: draft.schemaVersion,
      savedAt: draft.savedAt,
    };
  }
  return previous.read(localStorage);
}

export function writeCarSaleDraft(
  localStorage,
  state,
  savedAt,
  edits = {},
  progress = null
) {
  storage.write(localStorage, { state, edits, progress }, savedAt);
  previous.clear(localStorage);
}

export function clearCarSaleDraft(localStorage) {
  storage.clear(localStorage);
  previous.clear(localStorage);
}
