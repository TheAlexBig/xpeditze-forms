import { churchWorkflows } from '../Forms/ChurchDraftStorage';
import { writeMarriageDraft } from '../Forms/MarriageDraftStorage';
import { writeMutualDraft } from '../Forms/MutualDraftStorage';

export const prepareHistoryDraft = (
  historyItem,
  storage,
  loadCarSaleDraft,
  savedAt = new Date().toISOString()
) => {
  if (historyItem.type === 'church') {
    const workflow =
      churchWorkflows[
        historyItem.draft?.mode || historyItem.churchArtifact?.request?.mode
      ];
    if (!workflow) return '/historial';
    workflow.storage.write(storage, historyItem.draft, savedAt);
    return workflow.to;
  }
  if (historyItem.type === 'marriage') {
    writeMarriageDraft(storage, historyItem.draft, savedAt);
    return '/matrimonio';
  }
  if (historyItem.type === 'mutual') {
    writeMutualDraft(storage, historyItem.draft, savedAt);
    return '/mutuo';
  }
  loadCarSaleDraft(historyItem);
  return '/compra-venta';
};
