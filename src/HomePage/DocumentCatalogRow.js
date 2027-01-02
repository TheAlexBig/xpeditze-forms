import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router-dom';

export default function DocumentCatalogRow({ document, hasDraft, onStartNew }) {
  const action = hasDraft ? 'Continuar borrador' : 'Crear';
  return (
    <Stack
      component="li"
      direction={{ xs: 'column', sm: 'row' }}
      spacing={1}
      sx={{
        px: { xs: 2, sm: 3 },
        py: 1.25,
        alignItems: { xs: 'stretch', sm: 'center' },
        justifyContent: 'space-between',
        '& + &': { borderTop: '1px solid', borderColor: 'divider' },
      }}
    >
      <Typography
        component="h3"
        variant="body1"
        fontWeight={700}
        sx={{ overflowWrap: 'anywhere' }}
      >
        {document.title}
      </Typography>
      <Stack
        direction="row"
        useFlexGap
        spacing={1}
        sx={{ flexWrap: 'wrap', alignItems: 'center', flexShrink: 0 }}
      >
        <Button
          component={RouterLink}
          to={document.to}
          variant={hasDraft ? 'contained' : 'outlined'}
          aria-label={`${action}: ${document.title}`}
          sx={{ minHeight: 44, flexGrow: { xs: 1, sm: 0 } }}
        >
          {action}
        </Button>
        {hasDraft && (
          <Button
            onClick={onStartNew}
            variant="text"
            sx={{ minHeight: 44, flexGrow: { xs: 1, sm: 0 } }}
            aria-label={`Empezar de nuevo: ${document.title}`}
          >
            Empezar de nuevo
          </Button>
        )}
      </Stack>
    </Stack>
  );
}
