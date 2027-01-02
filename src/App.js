import { churchWorkflows } from './Forms/ChurchDraftStorage';
import { lazy, Suspense, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import CssBaseline from '@mui/material/CssBaseline';
import Typography from '@mui/material/Typography';
import { ThemeProvider } from '@mui/material/styles';
import { createCarSalePayload } from './Forms/CarSalePayload';
import { createCarSaleReviewData } from './Forms/CarSaleReviewData';
import { validateCarSaleState } from './Forms/CarSaleRules';
import {
  downloadCarSaleDocument,
  downloadMutualDocument,
  downloadMarriageDocument,
  downloadChurchDocument,
} from './Api/DocumentsApi';
import { useAgents } from './Hooks/useAgents';
import { useCarSaleFormState } from './Hooks/useCarSaleFormState';
import { useDesktopDiagnostics } from './Hooks/useDesktopDiagnostics';
import { useDocumentHistory } from './Hooks/useDocumentHistory';
import { usePeopleMemory } from './Hooks/usePeopleMemory';
import { useVehicleMemory } from './Hooks/useVehicleMemory';
import { useLicense } from './Hooks/useLicense';
import { useMaintenanceTools } from './Hooks/useMaintenanceTools';
import LicenseActivation from './License/LicenseActivation';
import ScrollToTop from './View/ScrollToTop';
import theme from './Design/theme';

const Blog = lazy(() => import('./HomePage/Blog'));
const CarSale = lazy(() => import('./Forms/CarSale'));
const Mutual = lazy(() => import('./Forms/Mutual'));
const Marriage = lazy(() => import('./Forms/Marriage'));
const Church = lazy(() => import('./Forms/Church'));
const HistoryPage = lazy(() => import('./View/HistoryPage'));
const SettingsPage = lazy(() => import('./View/SettingsPage'));

const App = () => {
  const form = useCarSaleFormState();
  const peopleMemory = usePeopleMemory();
  const vehicleMemory = useVehicleMemory();
  const history = useDocumentHistory();
  const desktopDiagnostics = useDesktopDiagnostics();
  const license = useLicense();
  const maintenanceTools = useMaintenanceTools();
  const agentsMemory = useAgents({
    clearSelectedAgent: form.clearSelectedAgent,
    updateSelectedAgent: form.updateSelectedAgent,
  });
  const { state } = form;
  const capture = (field) => ({
    data: form.edits[field] || state[field],
    hasEdits: Boolean(form.edits[field]),
    draftField: field,
    onDraftChange: form.updateEdits,
  });
  const documentData = useMemo(() => createCarSalePayload(state), [state]);
  const reviewData = useMemo(() => createCarSaleReviewData(state), [state]);

  const personSubmit = async (values) => {
    const saved = await peopleMemory.savePersonMemory(
      Object.fromEntries(
        Object.entries(values).filter(
          ([key]) =>
            key !== 'actua_por_sociedad' && !key.startsWith('sociedad_')
        )
      )
    );
    if (!saved) {
      return false;
    }
    form.saveBuyer(values);
    return true;
  };

  const vendorSubmit = async (values) => {
    const saved = await peopleMemory.savePersonMemory(
      Object.fromEntries(
        Object.entries(values).filter(
          ([key]) =>
            key !== 'actua_por_sociedad' && !key.startsWith('sociedad_')
        )
      )
    );
    if (!saved) {
      return false;
    }
    form.saveSeller(values);
    return true;
  };

  const carSubmit = async (values) => {
    const saved = await vehicleMemory.saveVehicleMemory(values);
    if (!saved) {
      return false;
    }
    form.saveVehicle(values);
    return true;
  };

  const detailSubmit = (values) => {
    form.saveDetails(values);
  };

  const historyProps = {
    data: history.documentHistory,
    error: history.historyError,
    download: history.downloadHistoricalDocument,
  };
  const settingsProps = {
    error:
      vehicleMemory.vehicleError ||
      peopleMemory.peopleError ||
      agentsMemory.agentError ||
      desktopDiagnostics.diagnosticsError ||
      maintenanceTools.maintenanceError,
    people: peopleMemory.savedPeople,
    agents: agentsMemory.agents,
    agentsLoading: agentsMemory.agentsLoading,
    vehicleOptions: vehicleMemory.vehicleOptions,
    removePerson: peopleMemory.removeSavedPerson,
    updatePerson: peopleMemory.updateSavedPerson,
    createAgent: agentsMemory.saveAgent,
    updateAgent: agentsMemory.editAgent,
    removeAgent: agentsMemory.removeAgent,
    removeVehicleOption: vehicleMemory.removeVehicleCatalogOption,
    diagnostics: desktopDiagnostics.diagnostics,
    openLogsFolder: desktopDiagnostics.openDiagnosticsLogs,
    downloadSupportPackage: desktopDiagnostics.downloadDiagnosticsPackage,
    supportPackageLoading: desktopDiagnostics.supportPackageLoading,
    ...maintenanceTools,
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {license.loading && !license.status ? (
        <Box
          sx={{
            alignItems: 'center',
            display: 'flex',
            minHeight: '100vh',
            justifyContent: 'center',
          }}
        >
          <CircularProgress size={32} />
        </Box>
      ) : !license.status?.active ? (
        <LicenseActivation {...license} />
      ) : (
        <Router>
          <ScrollToTop />
          <Suspense
            fallback={
              <Box
                sx={{
                  alignItems: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                  minHeight: '60vh',
                  justifyContent: 'center',
                }}
              >
                <CircularProgress size={32} />
                <Typography color="text.secondary">
                  Preparando Xpeditze...
                </Typography>
              </Box>
            }
          >
            <Routes>
              {Object.values(churchWorkflows).map((workflow) => (
                <Route
                  key={workflow.mode}
                  path={workflow.to}
                  element={
                    <Church
                      key={workflow.mode}
                      workflow={workflow}
                      agents={{
                        data: agentsMemory.agents,
                        loading: agentsMemory.agentsLoading,
                        error: agentsMemory.agentError,
                        create: agentsMemory.saveAgent,
                        update: agentsMemory.editAgent,
                        remove: agentsMemory.removeAgent,
                      }}
                      people={peopleMemory.savedPeople}
                      generateDocument={async (
                        payload,
                        draft,
                        output,
                        format
                      ) => {
                        await downloadChurchDocument(
                          payload,
                          draft,
                          output,
                          format
                        );
                        await history.refreshDocumentHistory();
                      }}
                    />
                  }
                />
              ))}
              <Route
                exact
                path="/matrimonio"
                element={
                  <Marriage
                    agents={{
                      data: agentsMemory.agents,
                      loading: agentsMemory.agentsLoading,
                      error: agentsMemory.agentError,
                      create: agentsMemory.saveAgent,
                      update: agentsMemory.editAgent,
                      remove: agentsMemory.removeAgent,
                    }}
                    people={peopleMemory.savedPeople}
                    savePerson={peopleMemory.savePersonMemory}
                    generateDocument={async (payload, draft, format) => {
                      await downloadMarriageDocument(payload, draft, format);
                      await history.refreshDocumentHistory();
                    }}
                  />
                }
              />
              <Route
                exact
                path="/mutuo"
                element={
                  <Mutual
                    agents={{
                      data: agentsMemory.agents,
                      loading: agentsMemory.agentsLoading,
                      error: agentsMemory.agentError,
                      create: agentsMemory.saveAgent,
                      update: agentsMemory.editAgent,
                      remove: agentsMemory.removeAgent,
                    }}
                    people={peopleMemory.savedPeople}
                    vehicleProps={{
                      error: vehicleMemory.vehicleError,
                      options: vehicleMemory.vehicleOptions,
                      save: vehicleMemory.saveVehicleMemory,
                    }}
                    savePerson={peopleMemory.savePersonMemory}
                    generateDocument={async (payload, draft, format) => {
                      await downloadMutualDocument(payload, draft, format);
                      await history.refreshDocumentHistory();
                    }}
                  />
                }
              />
              <Route
                exact
                path="/compra-venta"
                element={
                  <CarSale
                    key={form.revision}
                    progress={form.progress}
                    onProgress={form.setProgress}
                    hasPendingEdits={Object.keys(form.edits).length > 0}
                    agentProps={{
                      data: agentsMemory.agents,
                      loading: agentsMemory.agentsLoading,
                      error: agentsMemory.agentError,
                      selected: state.agentStates,
                      preparer: state.preparedByStates,
                      save: form.selectAgent,
                      savePreparer: form.selectPreparer,
                      create: agentsMemory.saveAgent,
                      update: agentsMemory.editAgent,
                      remove: agentsMemory.removeAgent,
                    }}
                    personProps={{
                      ...capture('personStates'),
                      error: peopleMemory.peopleError,
                      people: peopleMemory.savedPeople,
                      occupations: peopleMemory.occupationOptions,
                      excludedDui: state.vendorStates.documento,
                      save: personSubmit,
                    }}
                    carProps={{
                      ...capture('carStates'),
                      error: vehicleMemory.vehicleError,
                      options: vehicleMemory.vehicleOptions,
                      save: carSubmit,
                    }}
                    vendorProps={{
                      ...capture('vendorStates'),
                      error: peopleMemory.peopleError,
                      people: peopleMemory.savedPeople,
                      occupations: peopleMemory.occupationOptions,
                      excludedDui: state.personStates.documento,
                      save: vendorSubmit,
                    }}
                    detailProps={{
                      ...capture('detailStates'),
                      save: detailSubmit,
                    }}
                    reviewData={reviewData}
                    autosave={form.autosave}
                    discardAutosavedDraft={form.discardAutosavedDraft}
                    generateDocument={async (format) => {
                      await downloadCarSaleDocument(
                        documentData,
                        state,
                        format
                      );
                      await history.refreshDocumentHistory();
                    }}
                    validateDocument={() => validateCarSaleState(state)}
                    historyProps={{
                      activeDraft: form.activeDraft,
                    }}
                  />
                }
              />
              <Route
                exact
                path="/historial"
                element={
                  <HistoryPage
                    historyProps={historyProps}
                    loadDraft={form.loadHistoryDraft}
                  />
                }
              />
              <Route
                exact
                path="/configuracion"
                element={<SettingsPage settingsProps={settingsProps} />}
              />
              <Route
                exact
                path="/"
                element={
                  <Blog
                    historyProps={historyProps}
                    lastBackupAt={maintenanceTools.lastBackupAt}
                    loadDraft={form.loadHistoryDraft}
                    hasCarSaleDraft={form.hasDraft}
                    discardCarSaleDraft={form.discardAutosavedDraft}
                  />
                }
              />
            </Routes>
          </Suspense>
        </Router>
      )}
    </ThemeProvider>
  );
};

export default App;
