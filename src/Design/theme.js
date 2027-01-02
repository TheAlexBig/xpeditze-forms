import { esES } from '@mui/material/locale';
import { createTheme } from '@mui/material/styles';
import { borderRadius, colors, fonts } from './tokens';

const options = {
  palette: {
    primary: colors.primary,
    secondary: colors.secondary,
    background: colors.background,
    text: colors.text,
    accent: colors.accent,
    common: colors.common,
    divider: colors.divider,
  },
  shape: { borderRadius },
  typography: {
    fontFamily: fonts.body,
    h1: {
      fontWeight: 700,
      fontFamily: fonts.heading,
      letterSpacing: '-0.04em',
    },
    h2: {
      fontWeight: 700,
      fontFamily: fonts.heading,
      letterSpacing: '-0.035em',
    },
    h3: {
      fontWeight: 700,
      fontFamily: fonts.heading,
      letterSpacing: '-0.03em',
    },
    h4: {
      fontWeight: 700,
      fontFamily: fonts.heading,
      letterSpacing: '-0.03em',
    },
    h5: {
      fontWeight: 650,
      fontFamily: fonts.heading,
      letterSpacing: '-0.025em',
    },
    h6: {
      fontFamily: fonts.heading,
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    overline: {
      fontWeight: 700,
      letterSpacing: '0.12em',
    },
    button: {
      fontWeight: 600,
      textTransform: 'none',
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          minWidth: 320,
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
        },
        a: { color: 'inherit', textDecoration: 'none' },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 7,
          padding: '10px 16px',
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: 3,
          borderRadius: '3px 3px 0 0',
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 44,
          paddingLeft: 18,
          paddingRight: 18,
          textTransform: 'none',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          borderRadius,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          backgroundColor: colors.common.white,
          '&.Mui-focused': {
            backgroundColor: colors.common.white,
          },
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderColor: colors.chipBorder,
          fontWeight: 600,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: colors.background.paper,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          border: `1px solid ${colors.divider}`,
          borderRadius: 12,
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: colors.tableHeader.background,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          color: colors.tableHeader.text,
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
        },
      },
    },
  },
};

export default createTheme(options, esES, {
  components: {
    MuiAutocomplete: {
      defaultProps: {
        noOptionsText: 'No hay opciones',
        openText: 'Abrir opciones',
      },
    },
  },
});
