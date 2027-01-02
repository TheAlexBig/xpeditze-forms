import Box from '@mui/material/Box';
import { outlinedSurface } from './surfaces';

export default function SurfaceRow({ children }) {
  return (
    <Box sx={{ ...outlinedSurface, px: { xs: 1.5, sm: 2 }, py: 1.5 }}>
      {children}
    </Box>
  );
}
