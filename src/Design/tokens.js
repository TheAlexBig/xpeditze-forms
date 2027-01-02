const white = '#ffffff';
const deepGreen = '#132f2b';

export const colors = {
  primary: {
    main: '#17695d',
    dark: deepGreen,
    light: '#dff2ea',
    contrastText: white,
  },
  secondary: {
    main: '#d9a441',
    dark: '#a8751f',
    light: '#f4dfb3',
    contrastText: deepGreen,
  },
  background: {
    default: '#f3f6f2',
    paper: '#fbfcf9',
    subtle: '#f4f8f5',
    inset: '#f8faf7',
    selection: '#e7f3ed',
  },
  text: {
    primary: '#172321',
    secondary: '#60706c',
  },
  accent: {
    teal: '#2f7c70',
    sage: '#52766e',
    bronze: '#8a6540',
    ochre: '#b37d24',
    violet: '#735c91',
  },
  common: { white },
  divider: '#dce4df',
  chipBorder: '#cbd9d3',
  tableHeader: { background: '#edf4f0', text: '#34504a' },
};

export const fonts = {
  body: '"DM Sans", "Segoe UI", Arial, sans-serif',
  heading: '"Libre Franklin", "Segoe UI", sans-serif',
};

export const borderRadius = 8;
