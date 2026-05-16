export interface MenuItem {
  id: number;
  name: string;
  amharic_name: string;
  price: number;
  category: string;
  image: string;
}

export type OrderStatus = 'placed' | 'read' | 'preparing' | 'finished';

export interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: number;
  student_id: string;
  items: string; // JSON string in DB
  total: number;
  status: OrderStatus;
  created_at: string;
}

export const STATUS_MAP: Record<OrderStatus, { en: string; am: string; color: string }> = {
  placed: { en: 'Placing...', am: 'በትዕዛዝ ላይ', color: 'bg-blue-500' },
  read: { en: 'Read', am: 'ተነቧል', color: 'bg-yellow-500' },
  preparing: { en: 'Preparing', am: 'እየተሰራ ነው', color: 'bg-orange-500' },
  finished: { en: 'Finished', am: 'ደርሷል', color: 'bg-green-500' },
};
