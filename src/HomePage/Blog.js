import { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { paperSurface } from '../Design/surfaces';
import EmptyState from '../Design/EmptyState';
import StartNewDocumentDialog from '../Forms/Dialogs/StartNewDocumentDialog';
import { formatDateTime } from '../Functions/DateFormat';
import DocumentHistoryActions from '../History/DocumentHistoryActions';
import { prepareHistoryDraft } from '../History/HistoryDraftNavigation';
import { presentDocumentHistory } from '../History/DocumentHistoryPresentation';
import GlobalPageLayout from '../View/GlobalPageLayout';
import { documentGroups, filterDocumentGroups } from './DocumentCatalog';
import DocumentCatalogRow from './DocumentCatalogRow';

export const listSavedDrafts = (storage) =>
  new Map(
    documentGroups.flatMap(({ documents }) =>
      documents.flatMap(({ readDraft, to }) => {
        const draft = readDraft(storage);
        return draft ? [[to, draft]] : [];
      })
    )
  );

export const backupNeedsAttention = (lastBackupAt, now = Date.now()) => {
  const backupTime = new Date(lastBackupAt).getTime();
  return (
    !lastBackupAt ||
    Number.isNaN(backupTime) ||
    now - backupTime > 30 * 24 * 60 * 60 * 1000
  );
};

const accordionSurface = {
  ...paperSurface,
  borderRadius: '8px !important',
  boxShadow: 'none',
  overflow: 'hidden',
  '&::before': { display: 'none' },
};

const summaryStyle = {
  minHeight: 60,
  px: { xs: 2, sm: 3 },
  '&.Mui-expanded': { bgcolor: 'background.subtle' },
  '&.Mui-focusVisible': {
    outline: '2px solid',
    outlineColor: 'primary.main',
    outlineOffset: -3,
  },
};

const expandIcon = () => (
  <SvgIcon aria-hidden="true" sx={{ color: 'primary.dark' }}>
    <path d="M6.7 8.6 12 13.9l5.3-5.3 1.4 1.4-6.7 6.7L5.3 10z" />
  </SvgIcon>
);

function RecentDocuments({ historyProps, onLoad }) {
  const recent = historyProps.data.slice(0, 5);
  if (!recent.length && !historyProps.error) return null;
  return (
    <Accordion
      disableGutters
      sx={accordionSurface}
      slotProps={{ heading: { as: 'h2' }, transition: { unmountOnExit: true } }}
    >
      <AccordionSummary
        id="home-recent-heading"
        aria-controls="home-recent"
        expandIcon={expandIcon()}
        sx={summaryStyle}
      >
        <Typography component="span" fontWeight={700}>
          Documentos recientes
        </Typography>
      </AccordionSummary>
      <AccordionDetails sx={{ pt: 1, px: { xs: 2, sm: 3 } }}>
        {historyProps.error && (
          <Alert severity="error">{historyProps.error}</Alert>
        )}
        {recent.map((item) => (
          <Stack
            key={item.id}
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            sx={{
              alignItems: { sm: 'center' },
              borderBottom: '1px solid',
              borderColor: 'divider',
              justifyContent: 'space-between',
              py: 1.25,
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography fontWeight={650} sx={{ overflowWrap: 'anywhere' }}>
                {presentDocumentHistory(item).title}
              </Typography>
              <Typography color="text.secondary" variant="body2">
                {formatDateTime(item.createdAt)}
              </Typography>
            </Box>
            <DocumentHistoryActions
              item={item}
              onLoad={onLoad}
              onDownload={historyProps.download}
            />
          </Stack>
        ))}
        <Button component={RouterLink} to="/historial" sx={{ mt: 1 }}>
          Ver historial completo
        </Button>
      </AccordionDetails>
    </Accordion>
  );
}

export default function Blog({
  historyProps,
  lastBackupAt,
  loadDraft,
  discardCarSaleDraft,
  hasCarSaleDraft,
}) {
  const [startingNew, setStartingNew] = useState(null);
  const [openGroup, setOpenGroup] = useState(null);
  const [query, setQuery] = useState('');
  const [draftsOnly, setDraftsOnly] = useState(false);
  const navigate = useNavigate();
  const searchInput = useRef(null);
  const drafts = new Set(listSavedDrafts(window.localStorage).keys());
  if (hasCarSaleDraft) drafts.add('/compra-venta');
  const filtered = Boolean(query.trim() || draftsOnly);
  const groups = filterDocumentGroups(
    documentGroups,
    query,
    draftsOnly ? drafts : null
  );
  const resultCount = groups.reduce(
    (count, group) => count + group.documents.length,
    0
  );

  const startNew = () => {
    if (startingNew.clearDraft) startingNew.clearDraft(window.localStorage);
    else discardCarSaleDraft();
    navigate(startingNew.to);
  };

  const renderRows = ({ documents }) => (
    <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
      {documents.map((document) => (
        <DocumentCatalogRow
          document={document}
          key={document.to}
          hasDraft={drafts.has(document.to)}
          onStartNew={() => setStartingNew(document)}
        />
      ))}
    </Box>
  );

  return (
    <GlobalPageLayout dashboard>
      <StartNewDocumentDialog
        documentTitle={startingNew?.title}
        onCancel={() => setStartingNew(null)}
        onConfirm={startNew}
        open={Boolean(startingNew)}
      />
      <Stack spacing={2.5} sx={{ maxWidth: 800, mx: 'auto' }}>
        <Box sx={{ ...paperSurface, p: { xs: 2, sm: 3.5 } }}>
          <Typography
            component="h1"
            variant="h3"
            sx={{ fontSize: { xs: 30, sm: 38 }, mb: 2 }}
          >
            ¿Qué documento necesita?
          </Typography>
          <TextField
            id="document-search"
            fullWidth
            type="search"
            label="Buscar documento"
            placeholder="Ej. carro, préstamo o boda"
            inputRef={searchInput}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            slotProps={{
              inputLabel: { shrink: true },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SvgIcon aria-hidden="true" sx={{ color: 'primary.main' }}>
                      <path d="M10 3a7 7 0 1 0 4.9 12l4.8 4.7 1.4-1.4-4.7-4.8A7 7 0 0 0 10 3zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z" />
                    </SvgIcon>
                  </InputAdornment>
                ),
                endAdornment: query && (
                  <InputAdornment position="end">
                    <Button
                      size="small"
                      onClick={() => {
                        setQuery('');
                        searchInput.current?.focus();
                      }}
                      sx={{ minHeight: 44 }}
                    >
                      Limpiar
                    </Button>
                  </InputAdornment>
                ),
              },
              htmlInput: {
                sx: {
                  fontSize: '1.0625rem',
                  '&::placeholder': { color: 'text.secondary', opacity: 1 },
                  '&::-webkit-search-cancel-button': { display: 'none' },
                },
              },
            }}
          />
          {drafts.size > 0 && (
            <FormControlLabel
              sx={{ display: 'flex', mt: 0.75, ml: -0.5, mb: -0.75 }}
              control={
                <Checkbox
                  checked={draftsOnly}
                  onChange={(event) => setDraftsOnly(event.target.checked)}
                />
              }
              label="Solo borradores"
            />
          )}
        </Box>
        <Box
          component="section"
          aria-label={
            filtered ? 'Resultados de búsqueda' : 'Categorías de documentos'
          }
        >
          {filtered && (
            <Typography role="status" color="text.secondary" sx={{ mb: 1 }}>
              {resultCount === 0
                ? 'Sin resultados'
                : resultCount === 1
                  ? '1 documento'
                  : `${resultCount} documentos`}
            </Typography>
          )}
          {filtered && !resultCount && (
            <EmptyState>
              {draftsOnly
                ? 'Pruebe otras palabras o desactive «Solo borradores».'
                : 'Pruebe con otras palabras.'}
            </EmptyState>
          )}
          <Stack spacing={1.25}>
            {groups.map((group) =>
              filtered ? (
                <Box
                  component="section"
                  key={group.id}
                  aria-labelledby={`result-${group.id}`}
                  sx={accordionSurface}
                >
                  <Typography
                    component="h2"
                    id={`result-${group.id}`}
                    fontWeight={700}
                    sx={{
                      px: { xs: 2, sm: 3 },
                      py: 1.25,
                      bgcolor: 'background.subtle',
                    }}
                  >
                    {group.title}
                  </Typography>
                  {renderRows(group)}
                </Box>
              ) : (
                <Accordion
                  disableGutters
                  key={group.id}
                  sx={accordionSurface}
                  expanded={openGroup === group.id}
                  onChange={(_, expanded) =>
                    setOpenGroup(expanded ? group.id : null)
                  }
                  slotProps={{
                    heading: { as: 'h2' },
                    transition: { unmountOnExit: true },
                  }}
                >
                  <AccordionSummary
                    id={`category-${group.id}`}
                    aria-controls={`documents-${group.id}`}
                    expandIcon={expandIcon()}
                    sx={summaryStyle}
                  >
                    <Typography
                      component="span"
                      fontWeight={700}
                      sx={{ fontSize: '1.125rem' }}
                    >
                      {group.title}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ p: 0 }}>
                    {renderRows(group)}
                  </AccordionDetails>
                </Accordion>
              )
            )}
          </Stack>
        </Box>
        <RecentDocuments
          historyProps={historyProps}
          onLoad={(item) =>
            navigate(prepareHistoryDraft(item, window.localStorage, loadDraft))
          }
        />
        {backupNeedsAttention(lastBackupAt) && (
          <Alert
            severity="warning"
            action={
              <Button
                color="inherit"
                component={RouterLink}
                to="/configuracion"
                size="small"
              >
                Respaldar
              </Button>
            }
          >
            {lastBackupAt
              ? `Último respaldo: ${formatDateTime(lastBackupAt)}.`
              : 'Respaldo pendiente.'}
          </Alert>
        )}
      </Stack>
    </GlobalPageLayout>
  );
}

Blog.propTypes = {
  historyProps: PropTypes.shape({
    data: PropTypes.arrayOf(PropTypes.object).isRequired,
    download: PropTypes.func.isRequired,
    error: PropTypes.string,
  }).isRequired,
  lastBackupAt: PropTypes.string,
  loadDraft: PropTypes.func.isRequired,
  discardCarSaleDraft: PropTypes.func.isRequired,
  hasCarSaleDraft: PropTypes.bool.isRequired,
};
