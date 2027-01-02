import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import { subtleSurface } from './surfaces';

export default function SummaryBanner({ children, chips = [], sx = [] }) {
  return (
    <Box
      sx={[
        { ...subtleSurface, px: { xs: 2, md: 2.5 }, py: 2 },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        sx={{
          alignItems: { xs: 'flex-start', md: 'center' },
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ minWidth: 0 }}>{children}</Box>
        {chips.length > 0 && (
          <Stack
            direction="row"
            sx={{
              flexWrap: 'wrap',
              gap: 1,
              justifyContent: { md: 'flex-end' },
              maxWidth: { md: 420 },
            }}
          >
            {chips.map((chip) => (
              <Chip
                key={chip}
                label={chip}
                size="small"
                sx={{ bgcolor: 'background.paper' }}
              />
            ))}
          </Stack>
        )}
      </Stack>
    </Box>
  );
}
