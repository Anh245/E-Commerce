export interface OrderItem {
  productId: string;
  quantity: number;
  price?: number;
}

export interface CreateOrderRequest {
  items: OrderItem[];
  shippingAddress: string;
  paymentMethod?: "COD" | "STRIPE";
  confirmationKey?: string;
}

export interface Order {
  id: string;
  userId: string;
  cartItems: OrderItem[];
  shippingAddress: string;
  totalAmount?: number;
  total: number;
  currency: string;
  paymentMethod?: string;
  paymentStatus?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderResponse {
  succes: boolean;
  data: Order;
  message?: string;
}
