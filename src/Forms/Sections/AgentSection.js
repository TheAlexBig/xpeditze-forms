import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import AgentStructure from '../Structure/AgentStructure';
import { FormHeading } from '../Structure/FormScaffold';
import { isNotary } from '../CarSaleRules';

const agentName = (agent) =>
  [agent.nombres, agent.apellidos].filter(Boolean).join(' ');

const AgentSection = ({
  agentProps = {
    data: [],
    loading: false,
    error: '',
    selected: '',
    preparer: '',
    save: () => {},
    savePreparer: () => {},
    create: () => {},
    update: () => {},
    remove: () => {},
  },
  click = () => {},
  title = '',
  nextLabel = 'Continuar',
}) => {
  const [adding, setAdding] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [editing, setEditing] = useState(null);
  const notaries = agentProps.data.filter(isNotary);
  const selectedNotary = isNotary(agentProps.selected)
    ? agentProps.selected
    : null;
  const preparer = agentProps.preparer
    ? agentProps.data.find((agent) => agent.id === agentProps.preparer.id) ||
      agentProps.preparer
    : null;

  const saveAgent = async (values) => {
    const saved = editing
      ? await agentProps.update({ ...values, id: editing.id })
      : await agentProps.create(values);
    if (saved) {
      setSavedNotice(
        editing
          ? 'Se guardaron los cambios del notario.'
          : 'Notario registrado. Ahora puede seleccionarlo para autorizar el documento.'
      );
      setAdding(false);
      window.scrollTo(0, 0);
      setEditing(null);
    }
  };

  if (adding) {
    return (
      <>
        {agentProps.error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {agentProps.error}
          </Alert>
        )}
        <AgentStructure
          roleLabel="notario"
          allowedRoles={['Notario']}
          agent={editing}
          submitAction={saveAgent}
          buttons={[
            {
              color: 'primary',
              variant: 'outlined',
              type: 'button',
              text: 'Cancelar',
              action: () => {
                setAdding(false);
                setEditing(null);
              },
            },
            {
              color: 'primary',
              variant: 'contained',
              type: 'submit',
              text: editing ? 'Guardar cambios' : 'Guardar notario',
            },
          ]}
        />
      </>
    );
  }

  return (
    <>
      <FormHeading
        title={title}
        description="Elija al notario que autorizará el documento."
      />
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{
          alignItems: { xs: 'stretch', sm: 'center' },
          justifyContent: 'space-between',
          mb: 2,
        }}
      >
        <Typography color="text.secondary" fontWeight={650} variant="body2">
          Notario que autoriza (obligatorio)
        </Typography>
        <Button variant="outlined" onClick={() => setAdding(true)}>
          Agregar notario
        </Button>
      </Stack>
      {agentProps.error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {agentProps.error}
        </Alert>
      )}
      {savedNotice && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {savedNotice}
        </Alert>
      )}
      {agentProps.loading && (
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <CircularProgress size={20} />
          <Typography color="text.secondary">Cargando notarios…</Typography>
        </Stack>
      )}
      {!agentProps.loading &&
        !agentProps.error &&
        !selectedNotary &&
        notaries.length === 0 && (
          <Alert severity="info">
            No hay notarios registrados. Agregue un notario para continuar.
          </Alert>
        )}
      {selectedNotary &&
        !notaries.some((agent) => agent.id === selectedNotary.id) && (
          <Alert severity="success" sx={{ mb: 2 }}>
            Notario seleccionado: {agentName(selectedNotary)}
          </Alert>
        )}
      <Stack spacing={1.5}>
        {notaries.map((agent) => (
          <Box
            key={agent.id}
            sx={{
              bgcolor:
                selectedNotary?.id === agent.id
                  ? 'background.selection'
                  : 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              display: 'flex',
              alignItems: { xs: 'stretch', sm: 'center' },
              flexDirection: { xs: 'column', sm: 'row' },
              overflow: 'hidden',
            }}
          >
            <ButtonBase
              aria-pressed={selectedNotary?.id === agent.id}
              onClick={() => {
                agentProps.save(agent);
                setSavedNotice('');
              }}
              sx={{
                display: 'flex',
                alignItems: { xs: 'flex-start', sm: 'center' },
                flexDirection: { xs: 'column', sm: 'row' },
                flex: 1,
                gap: 1.5,
                justifyContent: 'space-between',
                px: 2,
                py: 2,
                textAlign: 'left',
                '&:hover': { bgcolor: 'background.selection' },
                '&.Mui-focusVisible': {
                  outline: '2px solid',
                  outlineColor: 'primary.main',
                  outlineOffset: -2,
                },
              }}
            >
              <Box>
                <Typography fontWeight={700}>{agentName(agent)}</Typography>
                <Typography color="text.secondary" variant="body2">
                  Distrito de {agent.distrito || 'No especificado'},{' '}
                  {agent.municipio || 'No especificado'}
                </Typography>
                {agent.carnet && (
                  <Chip
                    label={`Carnet ${agent.carnet}`}
                    size="small"
                    sx={{ mt: 0.5 }}
                  />
                )}
              </Box>
              <Box
                component="span"
                sx={{
                  border: '1px solid',
                  borderColor: 'primary.main',
                  borderRadius: 1,
                  color: 'primary.main',
                  typography: 'body2',
                  fontWeight: 700,
                  px: 1.5,
                  py: 0.75,
                }}
              >
                {selectedNotary?.id === agent.id
                  ? 'Notario seleccionado'
                  : 'Seleccionar notario'}
              </Box>
            </ButtonBase>
            <Button
              onClick={() => {
                setEditing(agent);
                setAdding(true);
              }}
              sx={{ ml: { sm: 1 } }}
            >
              Editar
            </Button>
            <Button
              color="error"
              onClick={() => agentProps.remove(agent)}
              sx={{ mx: 1 }}
            >
              Eliminar
            </Button>
          </Box>
        ))}
      </Stack>
      {selectedNotary && (
        <Box sx={{ mt: 3 }}>
          <Typography component="h2" fontWeight={700} sx={{ mb: 1 }}>
            Preparado por (opcional)
          </Typography>
          <Autocomplete
            autoHighlight
            clearOnBlur={false}
            clearText="Quitar preparador"
            openOnFocus
            loading={agentProps.loading}
            loadingText="Cargando personas registradas…"
            noOptionsText={
              agentProps.error
                ? 'No se pudo cargar la lista.'
                : 'No se encontraron personas con ese nombre.'
            }
            options={agentProps.data}
            value={preparer}
            getOptionKey={(agent) => agent.id}
            getOptionLabel={(agent) => `${agentName(agent)} — ${agent.rol}`}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            onChange={(_, value) => agentProps.savePreparer(value)}
            renderValue={(agent, getItemProps) => (
              <Chip
                {...getItemProps()}
                color="primary"
                label={agentName(agent)}
                size="small"
              />
            )}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Buscar a quien preparó el documento"
                helperText="Escriba el nombre y elija una persona de la lista. Puede continuar sin llenar este campo."
                size="small"
              />
            )}
          />
        </Box>
      )}
      <Stack alignItems="flex-end" spacing={1} sx={{ mt: 3 }}>
        {!selectedNotary && (
          <Typography color="text.secondary" variant="body2">
            Seleccione un notario para continuar.
          </Typography>
        )}
        <Button disabled={!selectedNotary} onClick={click} variant="contained">
          {nextLabel}
        </Button>
      </Stack>
    </>
  );
};

export default AgentSection;
