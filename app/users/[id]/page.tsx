"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Container,
  Typography,
  Paper,
  Box,
  Avatar,
  Grid,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Divider,
} from "@mui/material";
import {
  ArrowBack as BackIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Business as BusinessIcon,
  Home as HomeIcon,
  Cake as BirthdayIcon,
  School as SchoolIcon,
} from "@mui/icons-material";
import { useUsersStore } from "@/store/usersStore";

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const userId = parseInt(params.id as string);

  const { currentUser, isLoading, error, fetchUserById } = useUsersStore();

  useEffect(() => {
    if (userId) {
      fetchUserById(userId);
    }
  }, [userId, fetchUserById]);

  if (error) {
    return (
      <Container>
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
        <Button
          startIcon={<BackIcon />}
          onClick={() => router.push("/users")}
          sx={{ mb: { xs: 2, sm: 3 } }}
        >
          Back to Users
        </Button>
      </Container>
    );
  }

  const InfoItem = ({ icon, label, value }: any) => (
    <Box
      sx={{
        display: "flex",
        alignItems: "flex-start",
        gap: 1.5,
        p: 1.5,
        borderRadius: 2,
        bgcolor: { xs: "grey.50", sm: "transparent" },
      }}
    >
      <Box sx={{ mt: "2px", color: "text.secondary" }}>{icon}</Box>

      <Box>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="body1" sx={{ wordBreak: "break-word" }}>
          {value}
        </Typography>
      </Box>
    </Box>
  );

  if (isLoading || !currentUser) {
    return (
      <Container>
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="md">
      <Button
        startIcon={<BackIcon />}
        onClick={() => router.push("/users")}
        sx={{ mb: 3 }}
      >
        Back to Users
      </Button>

      <Paper sx={{ p: { xs: 1.5, sm: 3, md: 4 } }}>
        {/* Header Section */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "center", sm: "center" },
            textAlign: { xs: "center", sm: "left" },
            gap: { xs: 2, sm: 3 },
            mb: 4,
          }}
        >
          <Avatar
            src={currentUser.image}
            sx={{
              width: { xs: 120, sm: 100 },
              height: { xs: 120, sm: 100 },
            }}
          />

          <Box>
            <Typography variant="h4" gutterBottom>
              {currentUser.firstName} {currentUser.lastName}
            </Typography>

            <Box
              sx={{
                display: "flex",
                justifyContent: { xs: "center", sm: "flex-start" },
                gap: 1,
                flexWrap: "wrap",
              }}
            >
              <Chip label={currentUser.gender} color="primary" size="small" />
              {currentUser.age && (
                <Chip label={`${currentUser.age} years old`} size="small" />
              )}
            </Box>
          </Box>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* Contact Information */}
        <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
          Contact Information
        </Typography>
        <Grid container spacing={2} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <InfoItem
              icon={<EmailIcon fontSize="small" />}
              label="Email"
              value={currentUser.email}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <InfoItem
              icon={<PhoneIcon fontSize="small" />}
              label="Phone"
              value={currentUser.phone}
            />
          </Grid>
        </Grid>

        {/* Company Information */}
        <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
          Employment
        </Typography>
        <Grid container spacing={2} sx={{ mb: 4 }}>
          <Grid item xs={12}>
            <InfoItem
              icon={<BusinessIcon fontSize="small" />}
              label="Company & Position"
              value={`${currentUser.company.title} at ${currentUser.company.name}`}
            />
          </Grid>
        </Grid>

        {/* Address */}
        {currentUser.address && (
          <>
            <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
              Address
            </Typography>
            <Grid container spacing={2} sx={{ mb: 4 }}>
              <Grid item xs={12}>
                <InfoItem
                  icon={<HomeIcon fontSize="small" />}
                  label="Location"
                  value={`${currentUser.address.address}, ${currentUser.address.city}, ${currentUser.address.state}, ${currentUser.address.country}`}
                />
              </Grid>
            </Grid>
          </>
        )}

        {/* Additional Information */}
        <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
          Additional Information
        </Typography>
        <Grid container spacing={2}>
          {currentUser.birthDate && (
            <Grid item xs={12} md={6}>
              <InfoItem
                icon={<BirthdayIcon fontSize="small" />}
                label="Birth Date"
                value={new Date(currentUser.birthDate).toLocaleDateString()}
              />
            </Grid>
          )}

          {currentUser.university && (
            <Grid item xs={12} md={6}>
              <InfoItem
                icon={<SchoolIcon fontSize="small" />}
                label="University"
                value={currentUser.university}
              />
            </Grid>
          )}
        </Grid>
      </Paper>
    </Container>
  );
}
