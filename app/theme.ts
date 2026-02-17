import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#6366f1', // indigo modern UI look
    },
    secondary: {
      main: '#14b8a6',
    },
    background: {
      default: '#f8fafc',
      paper: '#ffffff',
    },
  },

  shape: {
    borderRadius: 12,
  },

  typography: {
    fontFamily: 'var(--font-sans), system-ui, sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },

  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 14,
        },
      },
    },

    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          paddingLeft: 14,
          paddingRight: 14,
        },
      },
    },
  },
});

export default theme;
