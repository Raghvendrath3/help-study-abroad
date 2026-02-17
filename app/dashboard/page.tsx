'use client';

import { useSession } from 'next-auth/react';
import {
  Container,
  Typography,
  Grid,
  Paper,
  Box,
} from '@mui/material';
import {
  People as PeopleIcon,
  ShoppingCart as ProductsIcon,
  Dashboard as DashboardIcon,
} from '@mui/icons-material';
import Link from 'next/link';

export default function DashboardPage() {
  const { data: session } = useSession();

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Welcome back, {session?.user?.name}!
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your users and products from this dashboard
        </Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={4}>
          <Link href="/users" style={{ textDecoration: 'none' }}>
            <Paper
              sx={{
                p: 3,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                cursor: 'pointer',
                transition: 'all 0.3s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 6,
                },
              }}
            >
              <PeopleIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                Users
              </Typography>
              <Typography variant="body2" color="text.secondary" align="center">
                View and manage user accounts
              </Typography>
            </Paper>
          </Link>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Link href="/products" style={{ textDecoration: 'none' }}>
            <Paper
              sx={{
                p: 3,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                cursor: 'pointer',
                transition: 'all 0.3s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 6,
                },
              }}
            >
              <ProductsIcon sx={{ fontSize: 48, color: 'secondary.main', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                Products
              </Typography>
              <Typography variant="body2" color="text.secondary" align="center">
                Browse and search products
              </Typography>
            </Paper>
          </Link>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Paper
            sx={{
              p: 3,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <DashboardIcon sx={{ fontSize: 48, color: 'success.main', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Analytics
            </Typography>
            <Typography variant="body2" color="text.secondary" align="center">
              Coming soon...
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}
