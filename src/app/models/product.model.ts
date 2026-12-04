export interface Product {
  id: number;
  name: string;
  sku: string;
  pricePerKg: number;
  unit: 'KG';
  active: boolean;
  createdAt?: string;
}

export interface CartItem {
  product: Product;
  weightKg: number;
}

export type PaymentMethod = 'CASH' | 'UPI' | 'CARD';

export interface CreateBillRequest {
  items: Array<{
    productId: number;
    weightKg: number;
  }>;
  paymentMethod: PaymentMethod;
  discountAmount: number;
}

export interface BillResponse {
  id: number;
  invoiceNumber: string;
  totalAmount: number;
  createdAt: string;
}
