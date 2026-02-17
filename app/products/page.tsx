"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  TextField,
  Box,
  Pagination,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Rating,
  Chip,
  CircularProgress,
  Alert,
  Stack,
  InputAdornment,
} from "@mui/material";
import {
  Search as SearchIcon,
  Visibility as ViewIcon,
} from "@mui/icons-material";
import Image from "next/image";
import React from "react";
import { useProductsStore } from "@/store/productsStore";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";

type Product = {
  id: number;
  title: string;
  price: number;
  rating: number;
  category: string;
  thumbnail: string;
  discountPercentage: number;
};

const ProductCard = React.memo(function ProductCard({
  product,
  onView,
}: {
  product: Product;
  onView: (id: number) => void;
}) {
  return (
    <Card
      onClick={() => onView(product.id)}
      sx={{
        display: 'flex',
        flexDirection: { xs: 'row', sm: 'column' },
        cursor: 'pointer',
        overflow: 'hidden',
        transition: '0.2s',
        '&:hover': { boxShadow: 4, transform: { sm: 'translateY(-4px)' } },
      }}
    >
      {/* Image */}
      <Box
        sx={{
          position: 'relative',
          width: { xs: 96, sm: '100%' },
          minWidth: { xs: 96, sm: 'auto' },
          height: { xs: 96, sm: 'auto' },
          paddingTop: { sm: '100%' },
          bgcolor: 'grey.100',
        }}
      >
        <Image
          src={product.thumbnail || '/placeholder.png'}
          alt={product.title}
          fill
          style={{ objectFit: 'cover' }}
          sizes="(max-width:768px) 100px, (max-width:1200px) 50vw, 25vw"
        />
      </Box>

      {/* Content */}
      <CardContent
        sx={{
          flex: 1,
          p: { xs: 1.5, sm: 2 },
          '&:last-child': { pb: { xs: 1.5, sm: 2 } },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <Box>
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 600,
              lineHeight: 1.3,
              mb: 0.5,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {product.title}
          </Typography>

          <Chip
            label={product.category}
            size="small"
            sx={{ mb: 0.5 }}
          />

          <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
            <Rating value={product.rating} readOnly size="small" precision={0.1} />
            <Typography variant="caption" sx={{ ml: 0.5 }}>
              {product.rating}
            </Typography>
          </Box>
        </Box>

        {/* Price row */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mt: 1,
          }}
        >
          <Typography variant="h6" color="primary.main" fontWeight={700}>
            ${product.price}
          </Typography>

          {product.discountPercentage > 0 && (
            <Chip
              label={`-${product.discountPercentage}%`}
              size="small"
              color="error"
            />
          )}
        </Box>
      </CardContent>
    </Card>
  );
});


export default function ProductsPage() {
  const router = useRouter();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const {
    products,
    total,
    categories,
    isLoading,
    error,
    fetchProducts,
    fetchCategories,
  } = useProductsStore();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("all");

  const itemsPerPage = 12;

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"), { noSsr: true });


  /* Fetch categories once */
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  /* Debounce search */
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  /* Fetch products when filters change */
  useEffect(() => {
    const skip = (page - 1) * itemsPerPage;

    fetchProducts(
      itemsPerPage,
      skip,
      debouncedSearch || undefined,
      category !== "all" ? category : undefined,
    );
  }, [page, debouncedSearch, category, fetchProducts]);

  const handlePageChange = useCallback((_: any, value: number) => {
    setPage(value);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleCategoryChange = useCallback((event: any) => {
    setCategory(event.target.value);
    setPage(1);
  }, []);

  const handleViewProduct = useCallback(
    (id: number) => {
      router.push(`/products/${id}`);
    },
    [router],
  );

  const totalPages = Math.ceil(total / itemsPerPage);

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
        <Typography variant="h4">Products Catalog</Typography>
        <Typography variant="body1" color="text.secondary">
          Browse and search through our product collection
        </Typography>
      </Box>

      {/* Filters */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{
          mb: 3,
          position: { xs: "sticky", sm: "static" },
          top: { xs: 64, sm: "auto" },
          zIndex: 2,
          bgcolor: { xs: "background.default", sm: "transparent" },
          pb: { xs: 1, sm: 0 },
        }}
      >
        <TextField
          fullWidth
          placeholder="Search products..."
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

        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Category</InputLabel>
          <Select
            value={category}
            label="Category"
            onChange={handleCategoryChange}
          >
            <MenuItem value="all">All Categories</MenuItem>
            {categories.map((cat: any) => (
              <MenuItem key={cat.slug} value={cat.slug}>
                {cat.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>

      {/* Count */}
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Showing {products.length} of {total} products
      </Typography>

      {/* Grid */}
      {isLoading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : products.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <Typography color="text.secondary">
            {search
              ? "No products found matching your search"
              : "No products available"}
          </Typography>
        </Box>
      ) : (
        <>
          <Grid container spacing={{ xs: 1.5, sm: 2, md: 3 }}>
            {products.map((product: Product) => (
              <Grid item key={product.id} xs={12} sm={6} md={4} lg={3}>
                <ProductCard product={product} onView={handleViewProduct} />
              </Grid>
            ))}
          </Grid>

          {totalPages > 1 && (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                mt: 4,
                mb: { xs: 8, sm: 0 }, // thumb breathing space
              }}
            >
              <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                color="primary"
                size={isMobile ? "medium" : "large"}
                showFirstButton={!isMobile}
                showLastButton={!isMobile}
              />
            </Box>
          )}
        </>
      )}
    </Container>
  );
}
