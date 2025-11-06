import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
import { OrderModel } from '../models/Order';
import { ApiResponseUtil } from '../utils/apiResponse';
import { ValidationUtil } from '../utils/validation';

export class OrderController {
  // Create new order
  static async createOrder(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponseUtil.unauthorized(res, 'User not authenticated');
        return;
      }

      console.log('🛒 Creating order for user:', req.user.id);
      console.log('📦 Order data:', req.body);
      console.log('🔑 Auth token present:', !!req.headers.authorization);

      // Validate order data
      const validation = ValidationUtil.validateOrder(req.body);
      if (!validation.isValid) {
        console.log('❌ Validation failed:', validation.errors);
        ApiResponseUtil.validationError(res, validation.errors);
        return;
      }

      const { restaurantId, deliveryAddress, phone, specialInstructions, items } = req.body;

      const orderData = {
        user_id: req.user.id,
        restaurant_id: restaurantId,
        delivery_address: deliveryAddress,
        phone,
        special_instructions: specialInstructions,
        items: items.map((item: any) => ({
          menu_item_id: item.menuItemId,
          quantity: item.quantity,
        })),
      };

      console.log('📦 Processed order data:', orderData);

      const order = await OrderModel.create(orderData);
      
      console.log('✅ Order created successfully:', order.id);
      ApiResponseUtil.created(res, order, 'Order created successfully');
    } catch (error) {
      console.error('❌ Create order error:', error);
      if (error instanceof Error && error.message.includes('not available')) {
        console.log('❌ Menu items not available');
        ApiResponseUtil.badRequest(res, error.message);
      } else {
        console.log('❌ Internal server error');
        ApiResponseUtil.internalError(res, 'Failed to create order');
      }
    }
  }

  // Get user's orders
  static async getUserOrders(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponseUtil.unauthorized(res, 'User not authenticated');
        return;
      }

      const limit = parseInt((req.query.limit as string) || '20') || 20;
      const orders = await OrderModel.findByUserId(req.user.id, limit);
      
      ApiResponseUtil.success(res, orders);
    } catch (error) {
      console.error('Get user orders error:', error);
      ApiResponseUtil.internalError(res, 'Failed to fetch orders');
    }
  }

  // Get order by ID
  static async getOrderById(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponseUtil.unauthorized(res, 'User not authenticated');
        return;
      }

      const orderId = parseInt(req.params.id || '0');
      
      if (!orderId || orderId <= 0) {
        ApiResponseUtil.badRequest(res, 'Invalid order ID');
        return;
      }

      const order = await OrderModel.findByIdWithDetails(orderId);
      
      if (!order) {
        ApiResponseUtil.notFound(res, 'Order not found');
        return;
      }

      // Check if order belongs to user
      if (order.user_id !== req.user.id) {
        ApiResponseUtil.forbidden(res, 'Access denied');
        return;
      }

      ApiResponseUtil.success(res, order);
    } catch (error) {
      console.error('Get order error:', error);
      ApiResponseUtil.internalError(res, 'Failed to fetch order');
    }
  }

  // Update order status (for restaurant/admin use)
  static async updateOrderStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponseUtil.unauthorized(res, 'User not authenticated');
        return;
      }

      const orderId = parseInt(req.params.id || '0');
      const { status, estimatedDeliveryTime } = req.body;

      if (!orderId || orderId <= 0) {
        ApiResponseUtil.badRequest(res, 'Invalid order ID');
        return;
      }

      if (!status) {
        ApiResponseUtil.badRequest(res, 'Status is required');
        return;
      }

      const validStatuses = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];
      if (!validStatuses.includes(status)) {
        ApiResponseUtil.badRequest(res, 'Invalid status');
        return;
      }

      // Update status
      const order = await OrderModel.updateStatus(orderId, status);
      
      if (!order) {
        ApiResponseUtil.notFound(res, 'Order not found');
        return;
      }

      // Update estimated delivery time if provided
      if (estimatedDeliveryTime) {
        await OrderModel.updateEstimatedDeliveryTime(orderId, new Date(estimatedDeliveryTime));
      }

      const updatedOrder = await OrderModel.findByIdWithDetails(orderId);
      
      ApiResponseUtil.success(res, updatedOrder, 'Order status updated successfully');
    } catch (error) {
      console.error('Update order status error:', error);
      ApiResponseUtil.internalError(res, 'Failed to update order status');
    }
  }

  // Get user order statistics
  static async getUserOrderStats(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponseUtil.unauthorized(res, 'User not authenticated');
        return;
      }

      const stats = await OrderModel.getUserOrderStats(req.user.id);
      
      ApiResponseUtil.success(res, stats);
    } catch (error) {
      console.error('Get user order stats error:', error);
      ApiResponseUtil.internalError(res, 'Failed to fetch order statistics');
    }
  }
}