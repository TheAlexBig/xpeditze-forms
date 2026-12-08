import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { DataPerson } from '../Data/DataPerson';
import { DataCar } from '../Data/DataCar';
import { DataDetails } from '../Data/DataDetails';
import GetAge from '../Functions/GetAge';
import {
  clearCarSaleDraft,
  readCarSaleDraft,
  writeCarSaleDraft,
} from '../Forms/CarSaleDraftStorage';

export const initialCarSaleState = {
  detailStates: {
    ...DataDetails,
    identifica_vendedor: '',
    identifica_comprador: '',
  },
  vendorStates: { ...DataPerson, actua_por_sociedad: null },
  personStates: { ...DataPerson, actua_por_sociedad: null },
  carStates: JSON.parse(JSON.stringify(DataCar)),
  agentStates: '',
  preparedByStates: '',
};

const hasFormData = (state) =>
  JSON.stringify(state) !== JSON.stringify(initialCarSaleState);

export function useCarSaleFormState() {
  const [initialAutosave] = useState(() =>
    readCarSaleDraft(window.localStorage)
  );
  const [state, setState] = useState(
    initialAutosave?.state || initialCarSaleState
  );
  const [edits, setEdits] = useState(initialAutosave?.edits || {});
  const [progress, setProgress] = useState(initialAutosave?.progress || null);
  const [revision, setRevision] = useState(0);
  const [activeDraft, setActiveDraft] = useState(null);
  const [autosave, setAutosave] = useState({
    savedAt: initialAutosave?.savedAt || null,
    recovered: Boolean(initialAutosave),
    saving: false,
  });
  const latest = useRef(null);
  const timer = useRef(null);
  const hasDraft = hasFormData(state) || Object.keys(edits).length > 0;

  useLayoutEffect(() => {
    latest.current = hasDraft ? { state, edits, progress } : null;
  }, [state, edits, progress, hasDraft]);

  const flushDraft = useCallback(() => {
    window.clearTimeout(timer.current);
    if (!latest.current) {
      clearCarSaleDraft(window.localStorage);
      return null;
    }
    const savedAt = new Date().toISOString();
    const { state, edits, progress } = latest.current;
    writeCarSaleDraft(window.localStorage, state, savedAt, edits, progress);
    return savedAt;
  }, []);

  useEffect(() => {
    window.addEventListener('pagehide', flushDraft);
    return () => window.removeEventListener('pagehide', flushDraft);
  }, [flushDraft]);

  const skipRecoveredInitialSave = useRef(Boolean(initialAutosave));
  useEffect(() => {
    if (skipRecoveredInitialSave.current) {
      skipRecoveredInitialSave.current = false;
      return undefined;
    }
    if (!hasDraft) {
      flushDraft();
      setAutosave({ savedAt: null, recovered: false, saving: false });
      return undefined;
    }
    setAutosave((current) => ({ ...current, saving: true }));
    timer.current = window.setTimeout(() => {
      const savedAt = flushDraft();
      setAutosave({ savedAt, recovered: false, saving: false });
    }, 750);
    return () => window.clearTimeout(timer.current);
  }, [state, edits, progress, hasDraft, flushDraft]);

  const updateEdits = useCallback((field, values) => {
    setEdits((current) => {
      if (values) {
        return current[field] === values
          ? current
          : { ...current, [field]: values };
      }
      if (!(field in current)) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }, []);

  const resetCapture = () => {
    setEdits({});
    setProgress(null);
    setRevision((current) => current + 1);
  };

  const selectAgent = (agent) => {
    setState((currentState) => ({
      ...currentState,
      agentStates: agent,
    }));
  };

  const selectPreparer = (agent) => {
    setState((currentState) => ({
      ...currentState,
      preparedByStates: agent || '',
    }));
  };

  const clearSelectedAgent = (agentId) => {
    setState((currentState) => ({
      ...currentState,
      agentStates:
        currentState.agentStates?.id === agentId
          ? ''
          : currentState.agentStates,
      preparedByStates:
        currentState.preparedByStates?.id === agentId
          ? ''
          : currentState.preparedByStates,
    }));
  };

  const updateSelectedAgent = (agent) => {
    setState((currentState) => ({
      ...currentState,
      agentStates:
        currentState.agentStates?.id === agent.id
          ? agent
          : currentState.agentStates,
      preparedByStates:
        currentState.preparedByStates?.id === agent.id
          ? agent
          : currentState.preparedByStates,
    }));
  };

  const saveBuyer = (values) => {
    updateEdits('personStates');
    setState((currentState) => ({
      ...currentState,
      personStates: {
        ...values,
        edad: GetAge(values.fecha_nacimiento),
      },
    }));
  };

  const saveSeller = (values) => {
    updateEdits('vendorStates');
    setState((currentState) => ({
      ...currentState,
      vendorStates: {
        ...values,
        edad: GetAge(values.fecha_nacimiento),
      },
    }));
  };

  const saveVehicle = (values) => {
    updateEdits('carStates');
    setState((currentState) => ({
      ...currentState,
      carStates: values,
    }));
  };

  const saveDetails = (values) => {
    updateEdits('detailStates');
    setState((currentState) => ({
      ...currentState,
      detailStates: values,
    }));
  };

  const loadHistoryDraft = (historyItem) => {
    setState({
      ...initialCarSaleState,
      ...historyItem.draft,
      carStates: {
        ...initialCarSaleState.carStates,
        ...historyItem.draft.carStates,
      },
    });
    resetCapture();
    setActiveDraft(historyItem);
  };

  const clearHistoryDraft = () => {
    resetCapture();
    setState(initialCarSaleState);
    setActiveDraft(null);
  };

  const discardAutosavedDraft = () => {
    clearCarSaleDraft(window.localStorage);
    resetCapture();
    setState(initialCarSaleState);
    setActiveDraft(null);
    setAutosave({ savedAt: null, recovered: false, saving: false });
  };

  return {
    state,
    edits,
    updateEdits,
    progress,
    setProgress,
    revision,
    activeDraft,
    selectAgent,
    selectPreparer,
    clearSelectedAgent,
    updateSelectedAgent,
    saveBuyer,
    saveSeller,
    saveVehicle,
    saveDetails,
    loadHistoryDraft,
    clearHistoryDraft,
    autosave,
    discardAutosavedDraft,
  };
}
