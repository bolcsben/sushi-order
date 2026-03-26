export type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  image_url: string | null;
  available: boolean;
  sort_order: number;
};

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "in_preparation"
  | "ready_for_pickup"
  | "completed"
  | "cancelled";

export type Order = {
  id: string;
  customer_name: string;
  customer_phone: string;
  pickup_time: string;
  status: OrderStatus;
  total_price: number;
  notes: string | null;
  created_at: string;
  order_items?: OrderItem[];
};

export type OrderItem = {
  id: string;
  order_id: string;
  menu_item_id: string;
  name: string;
  quantity: number;
  unit_price: number;
};

export type CartItem = {
  menuItem: MenuItem;
  quantity: number;
};

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  "pending",
  "confirmed",
  "in_preparation",
  "ready_for_pickup",
  "completed",
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  in_preparation: "In Preparation",
  ready_for_pickup: "Ready for Pickup",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed: "bg-blue-100 text-blue-800 border-blue-200",
  in_preparation: "bg-orange-100 text-orange-800 border-orange-200",
  ready_for_pickup: "bg-green-100 text-green-800 border-green-200",
  completed: "bg-gray-100 text-gray-800 border-gray-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
};
