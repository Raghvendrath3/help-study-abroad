"use client";
import { InputAdornment } from "@mui/material";
import { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Container,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  Box,
  TablePagination,
  Avatar,
  Chip,
  CircularProgress,
  Alert,
  IconButton,
  useMediaQuery,
  Card,
  CardContent,
  Grid,
} from "@mui/material";
import {
  Visibility as ViewIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import { useUsersStore } from "@/store/usersStore";
import { useTheme } from "@mui/material/styles";

/**
 * Users List Page with Performance Optimizations:
 * - useCallback for event handlers to prevent re-creation
 * - useMemo for derived values
 * - Debounced search to reduce API calls
 * - Responsive design with table/card views
 */
export default function UsersPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'), { noSsr: true });
  const isTablet = useMediaQuery(theme.breakpoints.down('md'), { noSsr: true });


  const { users, total, isLoading, error, fetchUsers } = useUsersStore();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce search input to reduce API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(0); // Reset to first page on search
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch users when pagination or search changes
  useEffect(() => {
    fetchUsers(rowsPerPage, page * rowsPerPage, debouncedSearch || undefined);
  }, [page, rowsPerPage, debouncedSearch, fetchUsers]);

  // Memoized handler for page change
  const handleChangePage = useCallback((_: unknown, newPage: number) => {
    setPage(newPage);
  }, []);

  // Memoized handler for rows per page change
  const handleChangeRowsPerPage = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setRowsPerPage(parseInt(event.target.value, 10));
      setPage(0);
    },
    [],
  );

  // Memoized handler for viewing user details
  const handleViewUser = useCallback(
    (id: number) => {
      router.push(`/users/${id}`);
    },
    [router],
  );

  // Memoized empty state
  const emptyState = useMemo(
    () => (
      <TableRow>
        <TableCell colSpan={6} align="center">
          <Typography color="text.secondary">
            {search
              ? "No users found matching your search"
              : "No users available"}
          </Typography>
        </TableCell>
      </TableRow>
    ),
    [search],
  );

  if (error) {
    return (
      <Container>
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      </Container>
    );
  }

  if (!mounted) return null;
  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Users Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Search and view user information
        </Typography>
      </Box>

      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Search by name, email, or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: "text.secondary" }} />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {isLoading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : isMobile ? (
        // Mobile Card View
        <Grid container spacing={2}>
          {users.map((user) => (
            <Grid item xs={12} sm={6} md={4} key={user.id}>
              <Card
                sx={{
                  height: "100%",
                  cursor: "pointer",
                  transition: "0.2s",
                  "&:hover": { boxShadow: 4, transform: "translateY(-2px)" },
                }}
                onClick={() => handleViewUser(user.id)}
              >
                <CardContent>
                  {/* Header */}
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: { xs: "flex-start", sm: "center" },
                      flexDirection: { xs: "column", sm: "row" },
                      textAlign: { xs: "center", sm: "left" },
                      gap: 2,
                      mb: 2,
                    }}
                  >
                    <Avatar
                      src={user.image}
                      sx={{
                        width: { xs: 72, sm: 48 },
                        height: { xs: 72, sm: 48 },
                        mx: { xs: "auto", sm: 0 },
                      }}
                    />

                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" noWrap>
                        {user.firstName} {user.lastName}
                      </Typography>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          wordBreak: "break-word",
                          fontSize: { xs: "0.85rem", sm: "0.9rem" },
                        }}
                      >
                        {user.email}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Meta Info */}
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: { xs: "center", sm: "flex-start" },
                      gap: 1,
                      flexWrap: "wrap",
                      mb: 1.5,
                    }}
                  >
                    <Chip label={user.gender} size="small" />
                    <Chip label={user.phone} size="small" variant="outlined" />
                  </Box>

                  {/* Company */}
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      textAlign: { xs: "center", sm: "left" },
                      fontSize: { xs: "0.85rem", sm: "0.9rem" },
                    }}
                  >
                    {user.company.name}
                  </Typography>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      display: "block",
                      textAlign: { xs: "center", sm: "left" },
                    }}
                  >
                    {user.company.title}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : (
        // Tablet + Desktop Table View
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>User</TableCell>

                {/* Hide some columns on tablet */}
                {!isTablet && <TableCell>Email</TableCell>}
                {!isTablet && <TableCell>Gender</TableCell>}
                {!isTablet && <TableCell>Phone</TableCell>}

                <TableCell>Company</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {users.length === 0
                ? emptyState
                : users.map((user) => (
                    <TableRow key={user.id} hover>
                      {/* USER COLUMN */}
                      <TableCell>
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 2 }}
                        >
                          <Avatar src={user.image} />

                          <Box>
                            <Typography fontWeight={500}>
                              {user.firstName} {user.lastName}
                            </Typography>

                            {/* Tablet stacks email under name */}
                            {isTablet && (
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {user.email}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      </TableCell>

                      {/* Desktop only */}
                      {!isTablet && <TableCell>{user.email}</TableCell>}
                      {!isTablet && (
                        <TableCell>
                          <Chip label={user.gender} size="small" />
                        </TableCell>
                      )}
                      {!isTablet && <TableCell>{user.phone}</TableCell>}

                      {/* Company column becomes info stack on tablet */}
                      <TableCell>
                        <Typography variant="body2">
                          {user.company.name}
                        </Typography>

                        <Typography variant="caption" color="text.secondary">
                          {user.company.title}
                        </Typography>

                        {isTablet && (
                          <Box sx={{ mt: 0.5 }}>
                            <Typography variant="caption" display="block">
                              {user.phone}
                            </Typography>
                            <Chip
                              label={user.gender}
                              size="small"
                              sx={{ mt: 0.5 }}
                            />
                          </Box>
                        )}
                      </TableCell>

                      <TableCell align="right">
                        <IconButton
                          onClick={() => handleViewUser(user.id)}
                          color="primary"
                          size="small"
                        >
                          <ViewIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <TablePagination
        component="div"
        count={total}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[5, 10, 25, 50]}
      />
    </Container>
  );
}
