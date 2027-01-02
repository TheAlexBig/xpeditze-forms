import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

const formats = [
  { format: 'docx', label: 'Word' },
  { format: 'pdf', label: 'PDF' },
];

export default function DocumentReviewPanel({
  title = 'Confirme el contenido antes de descargar',
  description = 'Revise los datos clave y corrija cualquier sección antes de generar Word o PDF.',
  storageMessage = 'El archivo generado también se guarda en la carpeta local de documentos.',
  generating,
  generatingFormat,
  message,
  onBack,
  onCreateAnother,
  onGenerate,
  children,
}) {
  return (
    <>
      <Box sx={{ mb: 2.5 }}>
        <Typography color="primary.main" fontWeight={700} variant="overline">
          Revisión final
        </Typography>
        <Typography component="h2" variant="h5">
          {title}
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 0.75 }} variant="body2">
          {description}
        </Typography>
      </Box>
      {children}
      {generating && (
        <Box
          sx={{
            borderLeft: '3px solid',
            borderColor: 'primary.main',
            bgcolor: 'background.subtle',
            mt: 3,
            p: 2,
          }}
        >
          <Typography fontWeight={650} sx={{ mb: 1 }}>
            Generando documento {generatingFormat === 'pdf' ? 'PDF' : 'Word'}...
          </Typography>
          <Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>
            La primera generación puede tardar unos segundos. Mantenga esta
            ventana abierta.
          </Typography>
          <LinearProgress />
        </Box>
      )}
      {message?.text && (
        <Alert severity={message.type || 'info'} sx={{ mt: 3 }}>
          {message.text}
        </Alert>
      )}
      <Divider sx={{ mt: 3, mb: 2 }} />
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={1.5}
        sx={{
          alignItems: { xs: 'stretch', md: 'center' },
          justifyContent: 'space-between',
        }}
      >
        <Typography color="text.secondary" variant="body2">
          {storageMessage}
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
          <Button disabled={generating} onClick={onBack}>
            Volver
          </Button>
          {formats.map(({ format, label }) => (
            <Button
              key={format}
              disabled={generating}
              onClick={() => onGenerate(format)}
              variant="contained"
              startIcon={
                generating && generatingFormat === format ? (
                  <CircularProgress color="inherit" size={18} />
                ) : null
              }
            >
              Descargar {label}
            </Button>
          ))}
          {message?.type === 'success' && onCreateAnother && (
            <Button onClick={onCreateAnother} variant="outlined">
              Crear otro
            </Button>
          )}
        </Stack>
      </Stack>
    </>
  );
}
