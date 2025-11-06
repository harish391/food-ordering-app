// Backend-specific types and interfaces
import { Request, Response } from 'express';

// Extend Express Request to include user
export interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
    name: string;
    googleId?: string;
  };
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

// Error types
export interface ApiError extends Error {
  statusCode: number;
  code: string;
  details?: any;
}

export class CustomError extends Error implements ApiError {
  statusCode: number;
  code: string;
  details?: any;

  constructor(message: string, statusCode: number = 500, code: string = 'INTERNAL_ERROR', details?: any) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.name = 'CustomError';
  }
}

// Validation types
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

// Database types
export interface DatabaseConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  connectionLimit: number;
}

export interface QueryResult {
  affectedRows: number;
  insertId: number;
  changedRows: number;
}

// JWT types
export interface JwtPayload {
  userId: number;
  email: string;
  iat: number;
  exp: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken?: string;
}

// Google OAuth types
export interface GoogleProfile {
  id: string;
  email: string;
  name: string;
  picture?: string;
  email_verified: boolean;
}

// Controller types
export type ControllerFunction = (req: AuthenticatedRequest, res: Response) => Promise<void>;

export interface Controller {
  [key: string]: ControllerFunction;
}

// Middleware types
export type MiddlewareFunction = (req: AuthenticatedRequest, res: Response, next: Function) => void | Promise<void>;

// Service types
export interface EmailService {
  sendWelcomeEmail(email: string, name: string): Promise<void>;
  sendOrderConfirmation(email: string, orderDetails: any): Promise<void>;
  sendPasswordReset(email: string, resetToken: string): Promise<void>;
}

export interface NotificationService {
  sendOrderUpdate(userId: number, orderId: number, status: string): Promise<void>;
  sendPromotionalNotification(userId: number, message: string): Promise<void>;
}

// Rate limiting types
export interface RateLimitConfig {
  windowMs: number;
  max: number;
  message?: string;
  standardHeaders?: boolean;
  legacyHeaders?: boolean;
}

// File upload types
export interface UploadedFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  destination: string;
  filename: string;
  path: string;
}

// Search types
export interface SearchQuery {
  term?: string;
  filters?: Record<string, any>;
  sort?: {
    field: string;
    direction: 'asc' | 'desc';
  };
  pagination?: {
    page: number;
    limit: number;
  };
}

// Cache types
export interface CacheConfig {
  ttl: number; // Time to live in seconds
  maxSize?: number;
}

export interface CacheItem<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

// Logging types
export interface LogEntry {
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  timestamp: Date;
  userId?: number;
  requestId?: string;
  metadata?: Record<string, any>;
}

// Health check types
export interface HealthCheckResult {
  status: 'healthy' | 'unhealthy';
  timestamp: Date;
  services: {
    database: 'connected' | 'disconnected';
    redis?: 'connected' | 'disconnected';
    external_apis?: Record<string, 'available' | 'unavailable'>;
  };
  uptime: number;
  memory: {
    used: number;
    total: number;
  };
}

// Configuration types
export interface AppConfig {
  port: number;
  nodeEnv: 'development' | 'production' | 'test';
  database: DatabaseConfig;
  jwt: {
    secret: string;
    expiresIn: string;
  };
  google: {
    clientId: string;
    clientSecret: string;
  };
  cors: {
    origin: string | string[];
    credentials: boolean;
  };
  rateLimit: RateLimitConfig;
}

// Event types for real-time updates
export interface OrderStatusEvent {
  orderId: number;
  userId: number;
  restaurantId: number;
  status: string;
  timestamp: Date;
  estimatedDeliveryTime?: Date;
}

export interface RestaurantUpdateEvent {
  restaurantId: number;
  type: 'menu_update' | 'availability_change' | 'hours_change';
  data: any;
  timestamp: Date;
}

// Analytics types
export interface OrderAnalytics {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  topRestaurants: Array<{
    restaurantId: number;
    restaurantName: string;
    orderCount: number;
    revenue: number;
  }>;
  ordersByStatus: Record<string, number>;
  ordersByHour: Record<number, number>;
}

export interface UserAnalytics {
  totalUsers: number;
  newUsersToday: number;
  activeUsers: number;
  usersByRegistrationMethod: {
    email: number;
    google: number;
  };
}

// Webhook types
export interface WebhookPayload {
  event: string;
  data: any;
  timestamp: Date;
  signature?: string;
}

// Background job types
export interface JobData {
  type: string;
  payload: any;
  priority?: number;
  delay?: number;
  attempts?: number;
}

export interface JobResult {
  success: boolean;
  data?: any;
  error?: string;
  duration: number;
}