import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { api } from '../../../services/api';
import { Product } from '../types/Product';

export interface PageResponse {
  content: Product[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

// Simple fetch for admin page (all products, no pagination)
export const getCatalogProducts = async (): Promise<Product[]> => {
  const response = await api.get<PageResponse>('/produtos', {
    params: { page: 0, size: 200, activeOnly: false }
  });
  return response.data.content;
};

// TanStack Query hook for simple catalog fetch
export const useCatalogProducts = () => {
  return useQuery<Product[]>({
    queryKey: ['catalog'],
    queryFn: getCatalogProducts,
  });
};

export const usePromotions = () => {
  return useQuery<PageResponse>({
    queryKey: ['catalog', 'promotions'],
    queryFn: async () => {
      const response = await api.get<PageResponse>('/produtos/public/products/promotions');
      return response.data;
    },
  });
};

export const useFeaturedProducts = () => {
  return useQuery<PageResponse>({
    queryKey: ['catalog', 'featured'],
    queryFn: async () => {
      const response = await api.get<PageResponse>('/produtos/public/products/featured');
      return response.data;
    },
  });
};

// Paginated fetch for infinite scroll
const fetchProductsPage = async ({ pageParam = 0, search = '', category = '' }): Promise<PageResponse> => {
  const response = await api.get<PageResponse>('/produtos', {
    params: {
      page: pageParam,
      size: 12,
      ...(search ? { search } : {}),
      ...(category ? { category } : {}),
    },
  });
  return response.data;
};

// TanStack Infinite Query hook for infinite scroll + search
export const useInfiniteProducts = (search: string, category: string = '') => {
  return useInfiniteQuery<PageResponse>({
    queryKey: ['catalog', 'infinite', search, category],
    queryFn: ({ pageParam }) => fetchProductsPage({ pageParam: pageParam as number, search, category }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (lastPage.last) return undefined;
      return lastPage.page + 1;
    },
  });
};

// Single product fetch by ID
const fetchProductById = async (id: string): Promise<Product> => {
  const response = await api.get<Product>(`/produtos/${id}`);
  return response.data;
};

// TanStack Query hook for single product details
export const useProduct = (id: string) => {
  return useQuery<Product>({
    queryKey: ['product', id],
    queryFn: () => fetchProductById(id),
    enabled: !!id,
  });
};
