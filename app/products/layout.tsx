'use client';

import { Box, useTheme, useMediaQuery } from '@mui/material';
import Navigation from '@/components/layout/Navigation';

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        bgcolor: 'background.default',
      }}
    >
      <Navigation />

      <Box
        component="main"
        sx={{
          flexGrow: 1,

          /* Responsive breathing space */
          px: { xs: 1.5, sm: 2, md: 3, lg: 4 },
          py: { xs: 2, sm: 3, md: 4 },

          /* Prevent content sticking to edges on huge monitors */
          maxWidth: { lg: 1400 },
          width: '100%',
          mx: 'auto',

          /* mobile visual comfort */
          pb: { xs: 6, sm: 4 },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
