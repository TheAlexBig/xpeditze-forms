import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';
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
        description="Seleccione al notario que autorizará el documento. Puede registrar quién lo preparó para su control interno."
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
          Notario responsable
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
          <Typography color="text.secondary">
            Cargando responsables...
          </Typography>
        </Stack>
      )}
      {!agentProps.loading && !agentProps.error && notaries.length === 0 && (
        <Alert severity="info">
          No hay notarios registrados. Agregue un notario para continuar.
        </Alert>
      )}
      <Stack spacing={1.5}>
        {notaries.map((agent, index) => (
          <Box
            key={agent.id}
            sx={{
              bgcolor:
                agentProps.selected?.id === agent.id
                  ? '#e7f3ed'
                  : index % 2
                    ? '#f8faf7'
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
              aria-pressed={agentProps.selected?.id === agent.id}
              onClick={() => {
                agentProps.save(agent);
                setSavedNotice('');
              }}
              sx={{
                display: 'block',
                flex: 1,
                px: 2,
                py: 2,
                textAlign: 'left',
                '&:hover': { bgcolor: '#e7f3ed' },
              }}
            >
              <Grid container spacing={2} sx={{ alignItems: 'center' }}>
                <Grid
                  size={{
                    xs: 12,
                    sm: 'auto',
                  }}
                >
                  <Box
                    sx={{
                      alignItems: 'center',
                      bgcolor: '#17695d',
                      borderRadius: 1,
                      color: 'white',
                      display: 'flex',
                      fontWeight: 800,
                      height: 36,
                      justifyContent: 'center',
                      width: 36,
                    }}
                  >
                    {index + 1}
                  </Box>
                </Grid>
                <Grid
                  size={{
                    xs: 12,
                    sm: 'grow',
                  }}
                >
                  <Stack
                    direction="row"
                    sx={{ flexWrap: 'wrap', gap: 1, mb: 0.5 }}
                  >
                    <Chip label={agent.rol || 'Notario'} size="small" />
                    {agent.carnet && (
                      <Chip label={`Carnet ${agent.carnet}`} size="small" />
                    )}
                  </Stack>
                  <Typography fontWeight={700}>{agentName(agent)}</Typography>
                  <Typography color="text.secondary" variant="body2">
                    Distrito de {agent.distrito || 'No especificado'},{' '}
                    {agent.municipio || 'No especificado'}
                  </Typography>
                </Grid>
                <Grid
                  size={{
                    xs: 12,
                    sm: 'auto',
                  }}
                >
                  <Typography color="primary.main" fontWeight={650}>
                    {agentProps.selected?.id === agent.id
                      ? 'Notario seleccionado'
                      : 'Seleccionar como notario'}
                  </Typography>
                </Grid>
              </Grid>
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
      <Box sx={{ mt: 3 }}>
        <Typography component="h2" fontWeight={700} sx={{ mb: 1 }}>
          Preparado por (opcional)
        </Typography>
        <Autocomplete
          openOnFocus
          loading={agentProps.loading}
          loadingText="Buscando personas registradas…"
          noOptionsText={
            agentProps.error
              ? 'No se pudo cargar la lista.'
              : 'No se encontraron personas registradas.'
          }
          options={agentProps.data}
          value={
            agentProps.data.find(
              (agent) => agent.id === agentProps.preparer?.id
            ) || null
          }
          getOptionLabel={(agent) => `${agentName(agent)} — ${agent.rol}`}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          onChange={(_, value) => agentProps.savePreparer(value)}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Buscar a quien preparó el documento"
              helperText={
                !agentProps.loading &&
                !agentProps.error &&
                !agentProps.data.length
                  ? 'No hay personas registradas. Puede dejar este campo vacío.'
                  : 'Busque por nombre. Este dato es de control interno.'
              }
              size="small"
            />
          )}
        />
      </Box>
      <Stack alignItems="flex-end" sx={{ mt: 3 }}>
        <Button
          disabled={!isNotary(agentProps.selected)}
          onClick={click}
          variant="contained"
        >
          {nextLabel}
        </Button>
      </Stack>
    </>
  );
};

export default AgentSection;
