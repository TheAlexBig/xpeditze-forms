import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router-dom';
import { formatDateTime } from '../Functions/DateFormat';

export default function FeaturedPost({ post, hasDraft, savedAt, onStartNew }) {
  return (
    <Grid size={12}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{
          alignItems: { xs: 'stretch', sm: 'center' },
          bgcolor: '#f4f8f5',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
          justifyContent: 'space-between',
          p: { xs: 1.5, sm: 2 },
        }}
      >
        <Box>
          <Typography component="h3" variant="h6" sx={{ mb: 0.5 }}>
            {post.title}
          </Typography>
          <Typography color="text.secondary" variant="body2">
            {post.description}
          </Typography>
          {savedAt && (
            <Typography color="text.secondary" variant="caption">
              Borrador guardado el {formatDateTime(savedAt)}
            </Typography>
          )}
        </Box>
        <Stack spacing={0.5} sx={{ flexShrink: 0 }}>
          <Button component={RouterLink} to={post.to} variant="outlined">
            {hasDraft ? 'Continuar borrador' : 'Crear documento'}
          </Button>
          {hasDraft && <Button onClick={onStartNew}>Empezar de nuevo</Button>}
        </Stack>
      </Stack>
    </Grid>
  );
}

FeaturedPost.propTypes = {
  post: PropTypes.shape({
    description: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    to: PropTypes.string.isRequired,
  }).isRequired,
  hasDraft: PropTypes.bool.isRequired,
  savedAt: PropTypes.string,
  onStartNew: PropTypes.func.isRequired,
};
