import { create } from 'zustand';

/**
 * Caching Strategy:
 * - Store fetched users in memory to avoid redundant API calls
 * - Cache list results based on search query and pagination params
 * - Individual user details are cached separately
 * - Cache is cleared on logout or manual refresh
 * 
 * Why caching is useful:
 * - Reduces API calls and improves performance
 * - Better user experience with instant data display
 * - Reduces server load
 * - Allows offline-like experience for previously loaded data
 */

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: string;
  image: string;
  company: {
    name: string;
    title: string;
  };
  address?: {
    address: string;
    city: string;
    state: string;
    country: string;
  };
  birthDate?: string;
  age?: number;
  university?: string;
}

interface UsersResponse {
  users: User[];
  total: number;
  skip: number;
  limit: number;
}

interface UsersState {
  users: User[];
  total: number;
  currentUser: User | null;
  isLoading: boolean;
  error: string | null;
  // Cache for list queries
  cache: Record<string, { data: UsersResponse; timestamp: number }>;
  // Cache for individual users
  userCache: Record<number, { data: User; timestamp: number }>;
  
  fetchUsers: (limit: number, skip: number, search?: string) => Promise<void>;
  fetchUserById: (id: number) => Promise<void>;
  clearCache: () => void;
}

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const useUsersStore = create<UsersState>((set, get) => ({
  users: [],
  total: 0,
  currentUser: null,
  isLoading: false,
  error: null,
  cache: {},
  userCache: {},

  fetchUsers: async (limit: number, skip: number, search?: string) => {
    const cacheKey = `${limit}-${skip}-${search || 'all'}`;
    const cached = get().cache[cacheKey];
    
    // Return cached data if it's still fresh
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      set({
        users: cached.data.users,
        total: cached.data.total,
        isLoading: false,
      });
      return;
    }

    set({ isLoading: true, error: null });
    
    try {
      let url = search
        ? `https://dummyjson.com/users/search?q=${encodeURIComponent(search)}&limit=${limit}&skip=${skip}`
        : `https://dummyjson.com/users?limit=${limit}&skip=${skip}`;

      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch users');
      
      const data: UsersResponse = await response.json();
      
      // Update cache
      set((state) => ({
        users: data.users,
        total: data.total,
        isLoading: false,
        cache: {
          ...state.cache,
          [cacheKey]: { data, timestamp: Date.now() },
        },
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch users',
        isLoading: false,
      });
    }
  },

  fetchUserById: async (id: number) => {
    const cached = get().userCache[id];
    
    // Return cached user if available and fresh
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      set({ currentUser: cached.data, isLoading: false });
      return;
    }

    set({ isLoading: true, error: null });
    
    try {
      const response = await fetch(`https://dummyjson.com/users/${id}`);
      if (!response.ok) throw new Error('Failed to fetch user');
      
      const data: User = await response.json();
      
      // Update user cache
      set((state) => ({
        currentUser: data,
        isLoading: false,
        userCache: {
          ...state.userCache,
          [id]: { data, timestamp: Date.now() },
        },
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch user',
        isLoading: false,
      });
    }
  },

  clearCache: () => set({ cache: {}, userCache: {} }),
}));
