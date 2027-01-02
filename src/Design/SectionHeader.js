import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function SectionHeader({ title, description }) {
  return (
    <Box
      sx={{
        borderLeft: '3px solid',
        borderLeftColor: 'secondary.main',
        mb: 2.5,
        pl: 1.5,
      }}
    >
      <Typography component="h2" variant="h5">
        {title}
      </Typography>
      {description && (
        <Typography color="text.secondary" sx={{ mt: 0.5 }} variant="body2">
          {description}
        </Typography>
      )}
    </Box>
  );
}
