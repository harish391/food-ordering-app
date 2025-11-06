import { getOne, getMany, insertOne, updateOne, transaction } from '../config/database';
import { MenuItem } from './MenuItem';

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';

export interface Order {
  id: number;
  user_id: number;
  restaurant_id: number;
  status: OrderStatus;
  total_amount: number;
  delivery_fee: number;
  delivery_address: string;
  phone: string;
  special_instructions?: string;
  estimated_delivery_time?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface OrderItem {
  id: number;
  order_id: number;
  menu_item_id: number;
  quantity: number;
  unit_price: number;
  total_price: number;
  menu_item?: MenuItem;
}

export interface OrderWithDetails extends Order {
  items: OrderItem[];
  restaurant_name: string;
  restaurant_phone: string;
}

export interface CreateOrderData {
  user_id: number;
  restaurant_id: number;
  delivery_address: string;
  phone: string;
  special_instructions?: string;
  items: {
    menu_item_id: number;
    quantity: number;
  }[];
}

export class OrderModel {
  // Create new order with items
  static async create(orderData: CreateOrderData): Promise<OrderWithDetails> {
    return await transaction(async (connection) => {
      const {
        user_id,
        restaurant_id,
        delivery_address,
        phone,
        special_instructions,
        items
      } = orderData;

      // Get menu items to calculate total
      const menuItemIds = items.map(item => item.menu_item_id);
      const placeholders = menuItemIds.map(() => '?').join(',');
      
      const menuItemsQuery = `
        SELECT mi.*, r.delivery_fee 
        FROM menu_items mi
        JOIN restaurants r ON mi.restaurant_id = r.id
        WHERE mi.id IN (${placeholders}) AND mi.is_available = true
      `;
      
      const [menuItemsResult] = await connection.execute(menuItemsQuery, menuItemIds);
      const menuItems = menuItemsResult as (MenuItem & { delivery_fee: number })[];
      
      if (menuItems.length !== items.length) {
        throw new Error('Some menu items are not available');
      }

      // Calculate total amount
      let totalAmount = 0;
      const delivery_fee = menuItems[0]?.delivery_fee || 0;
      
      const orderItems = items.map(item => {
        const menuItem = menuItems.find(mi => mi.id === item.menu_item_id);
        if (!menuItem) {
          throw new Error(`Menu item ${item.menu_item_id} not found`);
        }
        
        const itemTotal = menuItem.price * item.quantity;
        totalAmount += itemTotal;
        
        return {
          menu_item_id: item.menu_item_id,
          quantity: item.quantity,
          unit_price: menuItem.price,
          total_price: itemTotal
        };
      });

      totalAmount += delivery_fee;

      // Create order
      const orderQuery = `
        INSERT INTO orders (
          user_id, restaurant_id, total_amount, delivery_fee, 
          delivery_address, phone, special_instructions
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `;
      
      const [orderResult] = await connection.execute(orderQuery, [
        user_id,
        restaurant_id,
        totalAmount,
        delivery_fee,
        delivery_address,
        phone,
        special_instructions || null
      ]);
      
      const orderId = (orderResult as any).insertId;

      // Create order items
      for (const item of orderItems) {
        const itemQuery = `
          INSERT INTO order_items (
            order_id, menu_item_id, quantity, unit_price, total_price
          )
          VALUES (?, ?, ?, ?, ?)
        `;
        
        await connection.execute(itemQuery, [
          orderId,
          item.menu_item_id,
          item.quantity,
          item.unit_price,
          item.total_price
        ]);
      }

      // Get the complete order with details
      const order = await this.findByIdWithDetails(orderId);
      if (!order) {
        throw new Error('Failed to create order');
      }
      
      return order;
    });
  }

  // Find order by ID
  static async findById(id: number): Promise<Order | null> {
    const query = 'SELECT * FROM orders WHERE id = ?';
    return await getOne(query, [id]);
  }

  // Find order by ID with full details
  static async findByIdWithDetails(id: number): Promise<OrderWithDetails | null> {
    const orderQuery = `
      SELECT o.*, r.name as restaurant_name, r.phone as restaurant_phone
      FROM orders o
      JOIN restaurants r ON o.restaurant_id = r.id
      WHERE o.id = ?
    `;
    
    const order = await getOne(orderQuery, [id]);
    if (!order) return null;

    // Get order items with menu item details
    const itemsQuery = `
      SELECT oi.*, mi.name as menu_item_name, mi.description as menu_item_description
      FROM order_items oi
      JOIN menu_items mi ON oi.menu_item_id = mi.id
      WHERE oi.order_id = ?
      ORDER BY oi.id ASC
    `;
    
    const items = await getMany(itemsQuery, [id]);
    
    return {
      ...order,
      items
    };
  }

  // Get user's orders
  static async findByUserId(userId: number, limit: number = 20): Promise<OrderWithDetails[]> {
    const orderQuery = `
      SELECT o.*, r.name as restaurant_name, r.phone as restaurant_phone
      FROM orders o
      JOIN restaurants r ON o.restaurant_id = r.id
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC
      LIMIT ?
    `;
    
    const orders = await getMany(orderQuery, [userId, limit]);
    
    // Get items for each order
    for (const order of orders) {
      const itemsQuery = `
        SELECT oi.*, mi.name as menu_item_name, mi.description as menu_item_description
        FROM order_items oi
        JOIN menu_items mi ON oi.menu_item_id = mi.id
        WHERE oi.order_id = ?
        ORDER BY oi.id ASC
      `;
      
      order.items = await getMany(itemsQuery, [order.id]);
    }
    
    return orders;
  }

  // Get restaurant's orders
  static async findByRestaurantId(restaurantId: number, status?: OrderStatus): Promise<OrderWithDetails[]> {
    let query = `
      SELECT o.*, r.name as restaurant_name, r.phone as restaurant_phone,
             u.name as customer_name, u.phone as customer_phone
      FROM orders o
      JOIN restaurants r ON o.restaurant_id = r.id
      JOIN users u ON o.user_id = u.id
      WHERE o.restaurant_id = ?
    `;
    
    const params: any[] = [restaurantId];
    
    if (status) {
      query += ' AND o.status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY o.created_at DESC';
    
    const orders = await getMany(query, params);
    
    // Get items for each order
    for (const order of orders) {
      const itemsQuery = `
        SELECT oi.*, mi.name as menu_item_name, mi.description as menu_item_description
        FROM order_items oi
        JOIN menu_items mi ON oi.menu_item_id = mi.id
        WHERE oi.order_id = ?
        ORDER BY oi.id ASC
      `;
      
      order.items = await getMany(itemsQuery, [order.id]);
    }
    
    return orders;
  }

  // Update order status
  static async updateStatus(id: number, status: OrderStatus): Promise<Order | null> {
    const query = 'UPDATE orders SET status = ? WHERE id = ?';
    await updateOne(query, [status, id]);
    return await this.findById(id);
  }

  // Update estimated delivery time
  static async updateEstimatedDeliveryTime(id: number, estimatedTime: Date): Promise<Order | null> {
    const query = 'UPDATE orders SET estimated_delivery_time = ? WHERE id = ?';
    await updateOne(query, [estimatedTime, id]);
    return await this.findById(id);
  }

  // Get order statistics for a user
  static async getUserOrderStats(userId: number): Promise<{
    total_orders: number;
    total_spent: number;
    favorite_restaurant: string | null;
  }> {
    const statsQuery = `
      SELECT 
        COUNT(*) as total_orders,
        SUM(total_amount) as total_spent
      FROM orders 
      WHERE user_id = ? AND status != 'cancelled'
    `;
    
    const stats = await getOne(statsQuery, [userId]);
    
    // Get favorite restaurant
    const favoriteQuery = `
      SELECT r.name, COUNT(*) as order_count
      FROM orders o
      JOIN restaurants r ON o.restaurant_id = r.id
      WHERE o.user_id = ? AND o.status != 'cancelled'
      GROUP BY r.id, r.name
      ORDER BY order_count DESC
      LIMIT 1
    `;
    
    const favorite = await getOne(favoriteQuery, [userId]);
    
    return {
      total_orders: stats.total_orders || 0,
      total_spent: parseFloat(stats.total_spent) || 0,
      favorite_restaurant: favorite?.name || null
    };
  }
}