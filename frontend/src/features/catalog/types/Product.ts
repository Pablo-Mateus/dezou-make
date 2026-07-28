export interface ProductVariant {
  id?: string;
  colorName: string;
  colorHex: string;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  imageUrl?: string;
  active?: boolean;
  variants?: ProductVariant[];
  originalPrice?: number;
  isNew?: boolean;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  category?: string;
}
