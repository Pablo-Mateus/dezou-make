import { Product, ProductVariant } from '../../catalog/types/Product';

export interface CartItem {
  product: Product;
  variant?: ProductVariant; // Required if the product has variants
  quantity: number;
}
