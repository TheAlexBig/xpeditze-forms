import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import useDraftAutosave from '../Hooks/useDraftAutosave';
import useDocumentWorkflow from '../Hooks/useDocumentWorkflow';
import {
  ReviewSectionList,
  ReviewSummary,
} from '../View/DocumentReviewScaffold';
import { churchReviewSections } from '../View/ChurchReview';
import DocumentReviewPanel from './Panels/DocumentReviewPanel';
import AgentSection from './Sections/AgentSection';
import DocumentWorkflowFrame from './Structure/DocumentWorkflowFrame';
import { FormActions, FormHeading } from './Structure/FormScaffold';
import { workflowButtons } from './FormButtons';
import {
  ChurchBoardFields,
  ChurchField,
  ChurchFieldErrors,
  ChurchFilingFields,
  ChurchIdentityFields,
  ChurchMeetingFields,
  ChurchMemberFields,
} from './Structure/ChurchFields';
import {
  buildChurchRequest,
  churchInitialState,
  churchValidation,
  churchStepIssue,
} from './ChurchState';

const steps = [
  'Responsables',
  'Iglesia',
  'Integrantes',
  'Junta directiva',
  'Acta',
  'Solicitud y firmas',
];
const reviewStep = steps.length;
const hasDraft = ({ agent, church }) => Boolean(agent || church.name);
const editors = [
  null,
  ChurchIdentityFields,
  ChurchMemberFields,
  ChurchBoardFields,
  ChurchMeetingFields,
  ChurchFilingFields,
];

export default function Church({ workflow, agents, people, generateDocument }) {
  const { mode, title, storage } = workflow;
  const [recovered] = useState(() => storage.read(window.localStorage));
  const [state, setState] = useState(
    () => recovered?.state || churchInitialState(mode)
  );
  const [exitOpen, setExitOpen] = useState(false);
  const [generatingFormat, setGeneratingFormat] = useState('');
  const [message, setMessage] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [invalidSection, setInvalidSection] = useState(null);
  const [output, setOutput] = useState('DOSSIER');
  const generating = Boolean(generatingFormat);
  const navigation = useDocumentWorkflow({
    reviewStep,
    generating,
    initialLastStep: recovered ? reviewStep - 1 : 0,
  });
  const { activeStep } = navigation;
  const { autosave, resetAutosave, flushAutosave } = useDraftAutosave({
    state,
    recoveredDraft: recovered,
    hasData: hasDraft,
    writeDraft: storage.write,
    clearDraft: storage.clear,
  });
  const update = (key, value) =>
    setState((current) => ({ ...current, [key]: value }));
  const onDiscard = () => {
    storage.clear(window.localStorage);
    setState(churchInitialState(mode));
    setMessage(null);
    setAttempt(0);
    setOutput('DOSSIER');
    resetAutosave();
    navigation.resetWorkflow();
  };
  const go = (action) => {
    setMessage(null);
    setAttempt(0);
    action();
  };
  const showErrors = (issues) => {
    const sections = Object.keys(issues);
    setInvalidSection(sections.find((section) => section !== 'nomina') || null);
    setMessage({ type: 'error', text: issues[sections[0]] });
    setAttempt((current) => current + 1);
  };
  const next = () => {
    if (Object.keys(validation.issues).length) {
      showErrors(validation.issues);
      return;
    }
    go(navigation.next);
  };
  const generate = async (format) => {
    const invalid = steps.findIndex((_, index) =>
      churchStepIssue(state, index)
    );
    if (invalid !== -1) {
      navigation.editStep(invalid);
      showErrors(churchValidation(state, invalid).issues);
      return;
    }
    setMessage(null);
    setGeneratingFormat(format);
    try {
      await generateDocument(buildChurchRequest(state), state, output, format);
      setMessage({
        type: 'success',
        text: 'Documento generado correctamente.',
      });
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setGeneratingFormat('');
    }
  };
  const outputOptions = [
    { key: 'DOSSIER', label: 'Expediente completo' },
    { key: 'APPLICATION', label: 'Solicitud' },
    {
      key: 'CERTIFICATE',
      label:
        mode === 'FOUNDATION'
          ? 'Certificación del acta de constitución'
          : 'Credencial de elección',
    },
    { key: 'ROSTER', label: 'Constancia de nómina' },
    mode === 'FOUNDATION'
      ? { key: 'STATUTES', label: 'Estatutos por separado' }
      : {
          key: 'ROSTER_APPLICATION',
          label: 'Solicitud para certificar solo la nómina',
        },
  ];
  const editLabel = navigation.returnToReview
    ? 'Volver a la revisión'
    : 'Continuar';
  const Editor = editors[activeStep];
  const validation = churchValidation(state, activeStep);

  return (
    <DocumentWorkflowFrame
      title={title}
      draftLabel={title.toLocaleLowerCase('es-SV')}
      keepsDraftOnExit
      steps={steps}
      activeStep={activeStep}
      lastStep={navigation.lastStep}
      generating={generating}
      autosave={autosave}
      exitOpen={exitOpen}
      setExitOpen={setExitOpen}
      onDiscard={onDiscard}
      onExit={flushAutosave}
      onSelect={(step) => go(() => navigation.selectStep(step))}
    >
      {activeStep === 0 && (
        <AgentSection
          title="Preparación y autorización"
          agentProps={{
            ...agents,
            selected: state.agent,
            preparer: state.preparer,
            save: (agent) => update('agent', agent),
            savePreparer: (preparer) => update('preparer', preparer),
            update: async (agent) => {
              const saved = await agents.update(agent);
              if (saved && state.agent?.id === agent.id)
                update('agent', { ...state.agent, ...agent });
              return saved;
            },
            remove: async (agent) => {
              const removed = await agents.remove(agent);
              if (removed && state.agent?.id === agent.id)
                update('agent', null);
              return removed;
            },
          }}
          click={next}
          nextLabel={editLabel}
        />
      )}
      {Editor && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            next();
          }}
          noValidate
        >
          <FormHeading
            title={steps[activeStep]}
            summary={
              state.church.name
                ? [{ label: 'Iglesia', value: state.church.name }]
                : []
            }
          />
          {message && (
            <Alert severity={message.type} sx={{ mb: 2 }}>
              {message.text}
            </Alert>
          )}
          <ChurchFieldErrors.Provider value={attempt ? validation.fields : {}}>
            <Editor
              state={state}
              update={update}
              people={people}
              validation={{ ...validation, attempt, invalidSection }}
            />
          </ChurchFieldErrors.Provider>
          <FormActions
            buttons={workflowButtons(
              () => go(() => navigation.back({ scroll: true })),
              navigation.returnToReview
            )}
          />
        </form>
      )}
      {activeStep === reviewStep && (
        <DocumentReviewPanel
          generating={generating}
          generatingFormat={generatingFormat}
          message={message}
          onBack={() => go(() => navigation.back({ scroll: true }))}
          onGenerate={generate}
        >
          <ReviewSummary title={state.church.name || title} />
          <ReviewSectionList
            sections={churchReviewSections(state)}
            onEdit={(step) => go(() => navigation.editStep(step))}
          />
          <Stack sx={{ mt: 2 }}>
            <ChurchField
              label="Documento para descargar"
              options={outputOptions}
              value={output}
              disabled={generating}
              onChange={(value) => {
                setOutput(value);
                setMessage(null);
              }}
            />
          </Stack>
        </DocumentReviewPanel>
      )}
    </DocumentWorkflowFrame>
  );
}
