import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

const licenseEmail = 'alex.valladares.dev@gmail.com';

export default function LicenseActivation({
  activate,
  error,
  loading,
  status,
}) {
  const [fileError, setFileError] = useState('');
  const [copyMessage, setCopyMessage] = useState('');
  const machineCode = status?.machineCode;
  const subject = encodeURIComponent('Solicitud de licencia de Xpeditze');
  const body = encodeURIComponent(
    `Hola, quiero solicitar una licencia de Xpeditze.\r\n\r\nCódigo del equipo: ${machineCode}\r\n\r\nGracias.`
  );

  const copyMachineCode = async () => {
    try {
      await navigator.clipboard.writeText(machineCode);
      setCopyMessage('Código copiado.');
    } catch {
      setCopyMessage('Seleccione el código para copiarlo manualmente.');
    }
  };

  const importLicense = async (event) => {
    const [file] = event.target.files;
    if (!file) return;
    setFileError('');
    try {
      await activate(JSON.parse(await file.text()));
    } catch {
      setFileError('El archivo seleccionado no contiene una licencia válida.');
    } finally {
      event.target.value = '';
    }
  };

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: 6 }}>
      <Container maxWidth="sm">
        <Paper variant="outlined" sx={{ p: { xs: 3, sm: 5 } }}>
          <Stack spacing={3}>
            <Box>
              <Typography
                color="primary.main"
                fontWeight={700}
                variant="overline"
              >
                Activación requerida
              </Typography>
              <Typography component="h1" variant="h4">
                Activar Xpeditze
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                Solicite una licencia con el código de este equipo. Cuando
                reciba el archivo, impórtelo aquí.
              </Typography>
            </Box>
            <Box
              sx={{
                bgcolor: 'background.subtle',
                border: '1px solid',
                borderColor: 'divider',
                p: 2,
              }}
            >
              <Typography color="text.secondary" variant="caption">
                Código del equipo
              </Typography>
              <Typography
                fontFamily="monospace"
                fontWeight={700}
                sx={{ overflowWrap: 'anywhere' }}
              >
                {machineCode || 'Código no disponible'}
              </Typography>
              {machineCode && (
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={1}
                  sx={{ mt: 1 }}
                >
                  <Button
                    href={`mailto:${licenseEmail}?subject=${subject}&body=${body}`}
                    variant="outlined"
                  >
                    Solicitar licencia por correo
                  </Button>
                  <Button onClick={copyMachineCode}>Copiar código</Button>
                </Stack>
              )}
              {copyMessage && (
                <Typography role="status" variant="body2" sx={{ mt: 1 }}>
                  {copyMessage}
                </Typography>
              )}
              <Typography color="text.secondary" variant="body2" sx={{ mt: 1 }}>
                Revise el correo antes de enviarlo. También puede escribir a{' '}
                {licenseEmail}.
              </Typography>
            </Box>
            {(error || fileError) && (
              <Alert severity="error">{fileError || error}</Alert>
            )}
            <Button
              component="label"
              disabled={loading}
              size="large"
              variant="contained"
            >
              {loading && (
                <CircularProgress color="inherit" size={18} sx={{ mr: 1 }} />
              )}
              Importar archivo de licencia
              <input
                accept=".license,.json,application/json"
                hidden
                onChange={importLicense}
                type="file"
              />
            </Button>
            <Typography color="text.secondary" variant="body2">
              La licencia es permanente para este equipo y se conservará al
              actualizar Xpeditze.
            </Typography>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}
