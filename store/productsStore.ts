import { create } from 'zustand';

/**
 * Products Store with Client-Side Caching
 * 
 * Caching Implementation:
 * - Two-layer cache: list cache and detail cache
 * - List cache stores results by search/filter/pagination parameters
 * - Detail cache stores individual product data by ID
 * - 5-minute TTL (Time To Live) for cached data
 * - Automatic cache invalidation on expiry
 * 
 * Benefits of this caching strategy:
 * - Dramatically reduces API calls for repeat visits
 * - Improves perceived performance with instant data display
 * - Reduces bandwidth usage
 * - Better UX when navigating back/forth between pages
 */

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
  thumbnail: string;
  images: string[];
}

interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

interface ProductsState {
  products: Product[];
  total: number;
  currentProduct: Product | null;
  categories: string[];
  isLoading: boolean;
  error: string | null;
  // Cache for list queries (search, category, pagination)
  cache: Record<string, { data: ProductsResponse; timestamp: number }>;
  // Cache for individual products
  productCache: Record<number, { data: Product; timestamp: number }>;
  
  fetchProducts: (limit: number, skip: number, search?: string, category?: string) => Promise<void>;
  fetchProductById: (id: number) => Promise<void>;
  fetchCategories: () => Promise<void>;
  clearCache: () => void;
}

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const useProductsStore = create<ProductsState>((set, get) => ({
  products: [],
  total: 0,
  currentProduct: null,
  categories: [],
  isLoading: false,
  error: null,
  cache: {},
  productCache: {},

  fetchProducts: async (limit: number, skip: number, search?: string, category?: string) => {
    const cacheKey = `${limit}-${skip}-${search || 'all'}-${category || 'all'}`;
    const cached = get().cache[cacheKey];
    
    // Return cached data if it's still fresh
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      set({
        products: cached.data.products,
        total: cached.data.total,
        isLoading: false,
      });
      return;
    }

    set({ isLoading: true, error: null });
    
    try {
      let url: string;
      
      if (category && category !== 'all') {
        url = `https://dummyjson.com/products/category/${category}?limit=${limit}&skip=${skip}`;
      } else if (search) {
        url = `https://dummyjson.com/products/search?q=${encodeURIComponent(search)}&limit=${limit}&skip=${skip}`;
      } else {
        url = `https://dummyjson.com/products?limit=${limit}&skip=${skip}`;
      }

      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch products');
      
      const data: ProductsResponse = await response.json();
      
      // Update cache with fresh data
      set((state) => ({
        products: data.products,
        total: data.total,
        isLoading: false,
        cache: {
          ...state.cache,
          [cacheKey]: { data, timestamp: Date.now() },
        },
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch products',
        isLoading: false,
      });
    }
  },

  fetchProductById: async (id: number) => {
    const cached = get().productCache[id];
    
    // Return cached product if available and fresh
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      set({ currentProduct: cached.data, isLoading: false });
      return;
    }

    set({ isLoading: true, error: null });
    
    try {
      const response = await fetch(`https://dummyjson.com/products/${id}`);
      if (!response.ok) throw new Error('Failed to fetch product');
      
      const data: Product = await response.json();
      
      // Update product cache
      set((state) => ({
        currentProduct: data,
        isLoading: false,
        productCache: {
          ...state.productCache,
          [id]: { data, timestamp: Date.now() },
        },
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch product',
        isLoading: false,
      });
    }
  },

  fetchCategories: async () => {
    try {
      const response = await fetch('https://dummyjson.com/products/categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      
      const data = await response.json();
      set({ categories: data });
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  },

  clearCache: () => set({ cache: {}, productCache: {} }),
}));
