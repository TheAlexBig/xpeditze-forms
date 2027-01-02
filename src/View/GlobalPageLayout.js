import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import { paperSurface } from '../Design/surfaces';
import Header from '../HomePage/Header';

const workspaceSurface = {
  ...paperSurface,
  border: { xs: 0, md: '1px solid' },
  borderRadius: { xs: 0, md: paperSurface.borderRadius },
  boxShadow: { md: '0 12px 36px rgba(19, 47, 43, 0.07)' },
  minHeight: 'calc(100vh - 104px)',
  px: { xs: 2, sm: 3, md: 4 },
  py: { xs: 2, md: 3 },
};

export default function GlobalPageLayout({ children, dashboard = false }) {
  return (
    <>
      <Header title="Xpeditze" />
      <Box
        component="main"
        sx={{
          bgcolor: 'background.default',
          minHeight: dashboard ? 'calc(100vh - 76px)' : 'calc(100vh - 64px)',
          py: dashboard ? { xs: 3, md: 5 } : { xs: 2, md: 3 },
        }}
      >
        <Container
          maxWidth={dashboard ? 'lg' : 'xl'}
          sx={dashboard ? undefined : workspaceSurface}
        >
          {children}
        </Container>
      </Box>
    </>
  );
}
