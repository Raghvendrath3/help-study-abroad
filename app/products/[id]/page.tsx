'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Container,
  Typography,
  Paper,
  Box,
  Grid,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Rating,
  Divider,
  Card,
  CardMedia,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  ShoppingCart as CartIcon,
  Inventory as StockIcon,
  LocalOffer as OfferIcon,
} from '@mui/icons-material';
import { useProductsStore } from '@/store/productsStore';
import Image from 'next/image';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = parseInt(params.id as string);

  const { currentProduct, isLoading, error, fetchProductById } = useProductsStore();
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    if (productId) {
      fetchProductById(productId);
    }
  }, [productId, fetchProductById]);

  useEffect(() => {
    if (currentProduct) {
      setSelectedImage(0);
    }
  }, [currentProduct]);

  if (error) {
    return (
      <Container>
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
        <Button
          startIcon={<BackIcon />}
          onClick={() => router.push('/products')}
          sx={{ mt: 2 }}
        >
          Back to Products
        </Button>
      </Container>
    );
  }

  if (isLoading || !currentProduct) {
    return (
      <Container>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  const images = currentProduct.images || [currentProduct.thumbnail];
  const discount = currentProduct.discountPercentage;
  const finalPrice = discount
    ? (currentProduct.price * (1 - discount / 100)).toFixed(2)
    : currentProduct.price;

  return (
    <Container maxWidth="lg">
      <Button
        startIcon={<BackIcon />}
        onClick={() => router.push('/products')}
        sx={{ mb: 3 }}
      >
        Back to Products
      </Button>

      <Grid container spacing={4}>
        {/* Image Gallery */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2}>
            <Box sx={{ position: 'relative', paddingTop: '100%', bgcolor: 'grey.100' }}>
              <Image
                src={images[selectedImage]}
                alt={currentProduct.title}
                fill
                style={{ objectFit: 'cover' }}
                priority
              />
            </Box>
          </Paper>

          {/* Thumbnail Gallery */}
          {images.length > 1 && (
            <Box sx={{ display: 'flex', gap: 1, mt: 2, overflowX: 'auto' }}>
              {images.map((img, index) => (
                <Card
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  sx={{
                    minWidth: 80,
                    height: 80,
                    cursor: 'pointer',
                    border: selectedImage === index ? 2 : 0,
                    borderColor: 'primary.main',
                    transition: 'all 0.2s',
                    '&:hover': {
                      opacity: 0.8,
                    },
                  }}
                >
                  <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
                    <Image
                      src={img}
                      alt={`${currentProduct.title} ${index + 1}`}
                      fill
                      style={{ objectFit: 'cover' }}
                    />
                  </Box>
                </Card>
              ))}
            </Box>
          )}
        </Grid>

        {/* Product Details */}
        <Grid item xs={12} md={6}>
          <Box>
            <Chip label={currentProduct.category} color="primary" sx={{ mb: 2 }} />
            
            <Typography variant="h4" gutterBottom>
              {currentProduct.title}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Rating value={currentProduct.rating} readOnly precision={0.1} />
              <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                ({currentProduct.rating} rating)
              </Typography>
            </Box>

            {currentProduct.brand && (
              <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                Brand: <strong>{currentProduct.brand}</strong>
              </Typography>
            )}

            <Divider sx={{ my: 2 }} />

            {/* Price Section */}
            <Box sx={{ mb: 3 }}>
              {discount > 0 ? (
                <>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                    <Typography
                      variant="h5"
                      color="text.secondary"
                      sx={{ textDecoration: 'line-through' }}
                    >
                      ${currentProduct.price}
                    </Typography>
                    <Chip label={`-${discount}%`} color="error" icon={<OfferIcon />} />
                  </Box>
                  <Typography variant="h3" color="primary.main">
                    ${finalPrice}
                  </Typography>
                </>
              ) : (
                <Typography variant="h3" color="primary.main">
                  ${currentProduct.price}
                </Typography>
              )}
            </Box>

            {/* Stock Status */}
            <Box sx={{ mb: 3 }}>
              <Chip
                icon={<StockIcon />}
                label={
                  currentProduct.stock > 0
                    ? `${currentProduct.stock} in stock`
                    : 'Out of stock'
                }
                color={currentProduct.stock > 0 ? 'success' : 'error'}
              />
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Description */}
            <Typography variant="h6" gutterBottom>
              Description
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              {currentProduct.description}
            </Typography>

            <Button
              variant="contained"
              size="large"
              startIcon={<CartIcon />}
              fullWidth
              disabled={currentProduct.stock === 0}
              sx={{ mt: 2 }}
            >
              {currentProduct.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
            </Button>
          </Box>
        </Grid>
      </Grid>

      {/* Additional Product Info */}
      <Paper sx={{ p: 3, mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          Product Specifications
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={6} sm={3}>
            <Typography variant="caption" color="text.secondary">
              SKU
            </Typography>
            <Typography variant="body1">
              {currentProduct.id.toString().padStart(6, '0')}
            </Typography>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Typography variant="caption" color="text.secondary">
              Category
            </Typography>
            <Typography variant="body1">{currentProduct.category}</Typography>
          </Grid>
          {currentProduct.brand && (
            <Grid item xs={6} sm={3}>
              <Typography variant="caption" color="text.secondary">
                Brand
              </Typography>
              <Typography variant="body1">{currentProduct.brand}</Typography>
            </Grid>
          )}
          <Grid item xs={6} sm={3}>
            <Typography variant="caption" color="text.secondary">
              Availability
            </Typography>
            <Typography variant="body1">
              {currentProduct.stock > 0 ? 'In Stock' : 'Out of Stock'}
            </Typography>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
}
