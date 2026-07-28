import { api } from '../../../services/api';
import { Product } from '../../catalog/types/Product';

export const createProduct = async (productData: Partial<Product>): Promise<Product> => {
  const response = await api.post<Product>('/produtos', productData);
  return response.data;
};

export const updateProduct = async (id: string, productData: Partial<Product>): Promise<Product> => {
  const response = await api.put<Product>(`/produtos/${id}`, productData);
  return response.data;
};

export const deleteProduct = async (id: string): Promise<void> => {
  await api.delete(`/produtos/${id}`);
};

export const getAllOrders = async (): Promise<any[]> => {
  const response = await api.get<any[]>('/pedidos/admin/lista');
  return response.data;
};
