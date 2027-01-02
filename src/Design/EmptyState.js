import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { subtleSurface } from './surfaces';

export default function EmptyState({ children }) {
  return (
    <Box sx={{ ...subtleSurface, borderStyle: 'dashed', px: 2, py: 2.25 }}>
      <Typography color="text.secondary" variant="body2">
        {children}
      </Typography>
    </Box>
  );
}
