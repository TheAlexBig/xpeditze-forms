import { useCallback, useEffect, useRef, useState } from 'react';

export default function useDraftAutosave({
  state,
  recoveredDraft,
  hasData,
  writeDraft,
  clearDraft,
  delay = 750,
}) {
  const [autosave, setAutosave] = useState({
    savedAt: recoveredDraft?.savedAt || null,
    recovered: Boolean(recoveredDraft),
    saving: false,
  });
  const skipInitialSave = useRef(Boolean(recoveredDraft));
  const serializedState = JSON.stringify(state);
  const persist = useCallback(
    (snapshot) => {
      const savedAt = new Date().toISOString();
      writeDraft(window.localStorage, snapshot, savedAt);
      return savedAt;
    },
    [writeDraft]
  );

  useEffect(() => {
    if (skipInitialSave.current) {
      skipInitialSave.current = false;
      return undefined;
    }
    const snapshot = JSON.parse(serializedState);
    if (!hasData(snapshot)) {
      clearDraft(window.localStorage);
      setAutosave({ savedAt: null, recovered: false, saving: false });
      return undefined;
    }
    setAutosave((current) => ({ ...current, saving: true }));
    const timeout = window.setTimeout(() => {
      const savedAt = persist(snapshot);
      setAutosave({ savedAt, recovered: false, saving: false });
    }, delay);
    return () => window.clearTimeout(timeout);
  }, [clearDraft, delay, hasData, persist, serializedState]);

  const resetAutosave = () =>
    setAutosave({ savedAt: null, recovered: false, saving: false });

  const flushAutosave = () => {
    if (autosave.saving && hasData(state)) persist(state);
  };

  return { autosave, resetAutosave, flushAutosave };
}
