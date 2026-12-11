export interface OrderItem {
  productId: string;
  quantity: number;
}

export interface CreateOrderRequest {
  items: OrderItem[];
  shippingAddress: string;
}

export interface Order {
  id: string;
  userId: string;
  cartItems: OrderItem[];
  shippingAddress: string;
  totalAmount?: number;
  total: number;
  currency: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderResponse {
  succes: boolean;
  data: Order;
  message?: string;
}
