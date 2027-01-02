import { createDraftStorage } from './DraftStorage';

const previousFoundationDraft = createDraftStorage(
  'central-docs.church-foundation-draft.v1',
  1
);
const currentFoundationDraft = createDraftStorage(
  'central-docs.church-foundation-draft.v2',
  2
);
const foundationStorage = {
  read(storage) {
    return (
      currentFoundationDraft.read(storage) ||
      previousFoundationDraft.read(storage)
    );
  },
  write(storage, state, savedAt) {
    currentFoundationDraft.write(storage, state, savedAt);
    previousFoundationDraft.clear(storage);
  },
  clear(storage) {
    currentFoundationDraft.clear(storage);
    previousFoundationDraft.clear(storage);
  },
};

export const churchWorkflows = {
  FOUNDATION: {
    mode: 'FOUNDATION',
    title: 'Constitución de iglesia',
    description:
      'Prepare la solicitud, el acta, los estatutos y la nómina de una iglesia nueva.',
    to: '/constitucion-de-iglesia',
    storage: foundationStorage,
  },
  ELECTION: {
    mode: 'ELECTION',
    title: 'Certificación de junta directiva',
    description:
      'Prepare la solicitud, la credencial de elección y la nómina de una iglesia constituida.',
    to: '/certificacion-de-junta-directiva',
    storage: createDraftStorage('central-docs.church-election-draft.v1', 1),
  },
};
