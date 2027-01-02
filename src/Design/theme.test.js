import Box from '@mui/material/Box';
import { ThemeProvider } from '@mui/material/styles';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import SummaryBanner from './SummaryBanner';
import theme from './theme';
import { colors } from './tokens';

describe('Xpeditze design line', () => {
  it('resolves section accents and banner surfaces through the MUI theme', () => {
    const markup = renderToStaticMarkup(
      <ThemeProvider theme={theme}>
        <SummaryBanner chips={['Estado: Pendiente']}>
          <Box sx={{ bgcolor: 'accent.sage' }}>Resumen</Box>
        </SummaryBanner>
      </ThemeProvider>
    );
    expect(markup).toContain(`background-color:${colors.background.subtle}`);
    expect(markup).toContain(`background-color:${colors.accent.sage}`);
    expect(markup).toContain('Estado: Pendiente');
  });
});
