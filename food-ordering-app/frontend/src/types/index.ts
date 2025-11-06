// Shared types between frontend and backend

// User types
export interface User {
  id: number;
  email: string;
  name: string;
  phone?: string;
  profilePicture?: string;
  googleId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserData {
  email: string;
  password?: string;
  name: string;
  phone?: string;
  googleId?: string;
  profilePicture?: string;
}

export interface UpdateUserData {
  name?: string;
  phone?: string;
  profilePicture?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

// Restaurant types
export interface Restaurant {
  id: number;
  name: string;
  description: string;
  cuisineType: string;
  address: string;
  phone: string;
  imageUrl?: string;
  rating: number;
  deliveryTimeMin: number;
  deliveryFee: number;
  isActive: boolean;
  createdAt: Date;
}

// Menu Item types
export interface MenuItem {
  id: number;
  restaurantId: number;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  isAvailable: boolean;
  createdAt: Date;
}

export interface MenuItemWithRestaurant extends MenuItem {
  restaurantName: string;
}

// Cart types
export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  restaurantId?: number;
  restaurantName?: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
}

// Order types
export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';

export interface OrderItem {
  id: number;
  orderId: number;
  menuItemId: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  menuItemName?: string;
  menuItemDescription?: string;
}

export interface Order {
  id: number;
  userId: number;
  restaurantId: number;
  status: OrderStatus;
  totalAmount: number;
  deliveryFee: number;
  deliveryAddress: string;
  phone: string;
  specialInstructions?: string;
  estimatedDeliveryTime?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderWithDetails extends Order {
  items: OrderItem[];
  restaurantName: string;
  restaurantPhone: string;
}

export interface CreateOrderData {
  restaurantId: number;
  deliveryAddress: string;
  phone: string;
  specialInstructions?: string;
  items: {
    menuItemId: number;
    quantity: number;
  }[];
}

// User Address types
export interface UserAddress {
  id: number;
  userId: number;
  label: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
  createdAt: Date;
}

export interface CreateAddressData {
  label: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault?: boolean;
}

export interface UpdateAddressData {
  label?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  isDefault?: boolean;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code: string;
    details?: any;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Authentication types
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface GoogleCredentialResponse {
  credential: string;
  select_by: string;
  clientId: string;
}

// Form validation types
export interface ValidationError {
  field: string;
  message: string;
}

export interface FormErrors {
  [key: string]: string;
}

// Search and filter types
export interface RestaurantFilters {
  cuisineType?: string;
  minRating?: number;
  maxDeliveryTime?: number;
  maxDeliveryFee?: number;
  searchTerm?: string;
}

export interface MenuItemFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  searchTerm?: string;
}

// Order statistics
export interface OrderStats {
  totalOrders: number;
  totalSpent: number;
  favoriteRestaurant: string | null;
}

// Loading states
export interface LoadingState {
  isLoading: boolean;
  error: string | null;
}

// Component props types
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

// Route types
export interface RouteParams {
  [key: string]: string | undefined;
}

// Event handler types
export type EventHandler<T = any> = (event: T) => void;
export type AsyncEventHandler<T = any> = (event: T) => Promise<void>;

// Utility types
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

// Status types
export interface StatusUpdate {
  status: OrderStatus;
  timestamp: Date;
  message?: string;
}