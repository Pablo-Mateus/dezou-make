import { api } from '../../../services/api';

interface OrderItemDTO {
  productId: string;
  variantId?: string;
  quantity: number;
}

export interface OrderCreateDTO {
  customerEmail: string;
  customerName: string;
  payerEmail: string;
  paymentMethod: 'PIX' | 'CARD';
  items: OrderItemDTO[];
  zip: string;
  address: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
}

export interface OrderResponseDTO {
  id: string;
  customerEmail: string;
  customerName: string;
  status: string;
  totalAmount: number;
  clientSecret: string;
  // PIX Transparent Checkout fields
  pixQrCode: string;
  pixQrCodeBase64: string;
  pixCopyPaste: string;
  zip: string;
  address: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
}

export const createOrder = async (payload: OrderCreateDTO): Promise<OrderResponseDTO> => {
  const response = await api.post<OrderResponseDTO>('/pedidos', payload);
  return response.data;
};

export const getOrderStatus = async (orderId: string): Promise<string> => {
  const response = await api.get<{ status: string }>(`/pedidos/${orderId}/status`);
  return response.data.status;
};
