import { getOne, getMany, insertOne, updateOne, deleteOne } from '../config/database';

export interface MenuItem {
  id: number;
  restaurant_id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url?: string;
  is_available: boolean;
  created_at: Date;
}

export interface CreateMenuItemData {
  restaurant_id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url?: string;
}

export interface UpdateMenuItemData {
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  image_url?: string;
  is_available?: boolean;
}

export class MenuItemModel {
  // Get all menu items for a restaurant
  static async findByRestaurantId(restaurantId: number): Promise<MenuItem[]> {
    const query = `
      SELECT * FROM menu_items 
      WHERE restaurant_id = ? AND is_available = true
      ORDER BY category ASC, name ASC
    `;
    return await getMany(query, [restaurantId]);
  }

  // Get menu items grouped by category
  static async findByRestaurantIdGrouped(restaurantId: number): Promise<{
    [category: string]: MenuItem[]
  }> {
    const menuItems = await this.findByRestaurantId(restaurantId);
    
    const grouped: { [category: string]: MenuItem[] } = {};
    
    menuItems.forEach(item => {
      if (!grouped[item.category]) {
        grouped[item.category] = [];
      }
      grouped[item.category]?.push(item);
    });
    
    return grouped;
  }

  // Find menu item by ID
  static async findById(id: number): Promise<MenuItem | null> {
    const query = 'SELECT * FROM menu_items WHERE id = ?';
    return await getOne(query, [id]);
  }

  // Find available menu item by ID
  static async findAvailableById(id: number): Promise<MenuItem | null> {
    const query = 'SELECT * FROM menu_items WHERE id = ? AND is_available = true';
    return await getOne(query, [id]);
  }

  // Get menu items by category
  static async findByCategory(restaurantId: number, category: string): Promise<MenuItem[]> {
    const query = `
      SELECT * FROM menu_items 
      WHERE restaurant_id = ? AND category = ? AND is_available = true
      ORDER BY name ASC
    `;
    return await getMany(query, [restaurantId, category]);
  }

  // Search menu items within a restaurant
  static async search(restaurantId: number, searchTerm: string): Promise<MenuItem[]> {
    const query = `
      SELECT * FROM menu_items 
      WHERE restaurant_id = ? AND is_available = true
      AND (name LIKE ? OR description LIKE ?)
      ORDER BY name ASC
    `;
    const searchPattern = `%${searchTerm}%`;
    return await getMany(query, [restaurantId, searchPattern, searchPattern]);
  }

  // Get all categories for a restaurant
  static async getCategoriesByRestaurant(restaurantId: number): Promise<string[]> {
    const query = `
      SELECT DISTINCT category 
      FROM menu_items 
      WHERE restaurant_id = ? AND is_available = true
      ORDER BY category ASC
    `;
    const results = await getMany(query, [restaurantId]);
    return results.map((row: any) => row.category);
  }

  // Create new menu item (admin/restaurant function)
  static async create(menuItemData: CreateMenuItemData): Promise<MenuItem> {
    const {
      restaurant_id,
      name,
      description,
      price,
      category,
      image_url
    } = menuItemData;

    const query = `
      INSERT INTO menu_items (
        restaurant_id, name, description, price, category, image_url
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    
    const menuItemId = await insertOne(query, [
      restaurant_id,
      name,
      description,
      price,
      category,
      image_url || null
    ]);

    const menuItem = await this.findById(menuItemId);
    if (!menuItem) {
      throw new Error('Failed to create menu item');
    }
    
    return menuItem;
  }

  // Update menu item (admin/restaurant function)
  static async update(id: number, menuItemData: UpdateMenuItemData): Promise<MenuItem | null> {
    const fields: string[] = [];
    const values: any[] = [];

    Object.entries(menuItemData).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    });

    if (fields.length === 0) {
      return await this.findById(id);
    }

    const query = `UPDATE menu_items SET ${fields.join(', ')} WHERE id = ?`;
    values.push(id);

    await updateOne(query, values);
    return await this.findById(id);
  }

  // Toggle availability
  static async toggleAvailability(id: number): Promise<MenuItem | null> {
    const query = 'UPDATE menu_items SET is_available = NOT is_available WHERE id = ?';
    await updateOne(query, [id]);
    return await this.findById(id);
  }

  // Get menu items with restaurant info (for order processing)
  static async findWithRestaurantInfo(menuItemIds: number[]): Promise<(MenuItem & { restaurant_name: string })[]> {
    if (menuItemIds.length === 0) return [];
    
    const placeholders = menuItemIds.map(() => '?').join(',');
    const query = `
      SELECT mi.*, r.name as restaurant_name
      FROM menu_items mi
      JOIN restaurants r ON mi.restaurant_id = r.id
      WHERE mi.id IN (${placeholders}) AND mi.is_available = true
    `;
    
    return await getMany(query, menuItemIds);
  }

  // Delete menu item
  static async delete(id: number): Promise<boolean> {
    const query = 'DELETE FROM menu_items WHERE id = ?';
    const affectedRows = await deleteOne(query, [id]);
    return affectedRows > 0;
  }
}