import { useLayoutEffect, useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import { CAR_SALE_STEPS as steps, getStepContent } from './Steps/CarSaleSteps';
import CarSaleReviewPanel from './Panels/CarSaleReviewPanel';
import DocumentWorkflowFrame from './Structure/DocumentWorkflowFrame';
import useDocumentWorkflow from '../Hooks/useDocumentWorkflow';

export default function CarSale({
  agentProps,
  personProps,
  carProps,
  vendorProps,
  detailProps,
  reviewData,
  progress,
  onProgress,
  hasPendingEdits,
  autosave = { savedAt: null, recovered: false, saving: false },
  discardAutosavedDraft = () => {},
  generateDocument,
  validateDocument = () => '',
  historyProps = { activeDraft: null, clearDraft: () => {} },
}) {
  const [generating, setGenerating] = useState(false);
  const [generatingFormat, setGeneratingFormat] = useState('');
  const [generationError, setGenerationError] = useState('');
  const [generated, setGenerated] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const workflow = useDocumentWorkflow({
    reviewStep: steps.length,
    initialStep:
      progress?.activeStep ?? (historyProps.activeDraft ? steps.length : 0),
    initialLastStep:
      progress?.lastStep ?? (historyProps.activeDraft ? steps.length : 0),
    initialReturnToReview: progress?.returnToReview,
    generating,
  });

  const { activeStep, lastStep, returnToReview } = workflow;
  useLayoutEffect(() => {
    onProgress?.({ activeStep, lastStep, returnToReview });
  }, [activeStep, lastStep, returnToReview, onProgress]);

  const next = () => {
    setGenerationError('');
    workflow.next();
  };
  const back = () => {
    setGenerationError('');
    setGenerated(false);
    workflow.back({ scroll: true });
  };
  const edit = (step) => {
    setGenerationError('');
    setGenerated(false);
    workflow.editStep(step);
  };
  const generate = async (format) => {
    const validationError = hasPendingEdits
      ? 'Guarde los cambios pendientes de las secciones editadas antes de descargar.'
      : validateDocument();
    if (validationError) {
      setGenerationError(validationError);
      return;
    }
    setGenerating(true);
    setGeneratingFormat(format);
    setGenerationError('');
    try {
      await generateDocument(format);
      setGenerated(true);
    } catch (error) {
      setGenerationError(error.message);
    } finally {
      setGenerating(false);
      setGeneratingFormat('');
    }
  };
  const createAnother = () => {
    discardAutosavedDraft();
    setGenerationError('');
    setGenerated(false);
    workflow.resetWorkflow();
  };

  return (
    <DocumentWorkflowFrame
      title="Compra venta de vehículos"
      draftLabel="compraventa"
      keepsDraftOnExit
      steps={steps}
      activeStep={workflow.activeStep}
      lastStep={workflow.lastStep}
      generating={generating}
      autosave={autosave}
      exitOpen={exitOpen}
      setExitOpen={setExitOpen}
      onDiscard={discardAutosavedDraft}
      onSelect={workflow.selectStep}
      headerActions={
        historyProps.activeDraft ? (
          <Button
            variant="outlined"
            onClick={() => {
              historyProps.clearDraft();
              setGenerated(false);
              setGenerationError('');
              workflow.resetWorkflow();
            }}
          >
            Cerrar borrador
          </Button>
        ) : null
      }
      notice={
        historyProps.activeDraft ? (
          <Alert severity="info" sx={{ mb: 2 }}>
            Borrador abierto: {historyProps.activeDraft.title}
          </Alert>
        ) : null
      }
    >
      {workflow.activeStep === steps.length ? (
        <CarSaleReviewPanel
          documentData={reviewData}
          generating={generating}
          generatingFormat={generatingFormat}
          generationError={generationError}
          generated={generated}
          onBack={back}
          onCreateAnother={createAnother}
          onEdit={edit}
          onGenerate={generate}
        />
      ) : (
        getStepContent(
          workflow.activeStep,
          { agentProps, personProps, carProps, vendorProps, detailProps },
          next,
          back,
          workflow.returnToReview
        )
      )}
    </DocumentWorkflowFrame>
  );
}
