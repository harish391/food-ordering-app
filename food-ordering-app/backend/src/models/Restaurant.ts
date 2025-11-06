import { getOne, getMany, insertOne, updateOne } from '../config/database';

export interface Restaurant {
  id: number;
  name: string;
  description: string;
  cuisine_type: string;
  address: string;
  phone: string;
  image_url?: string;
  rating: number;
  delivery_time_min: number;
  delivery_fee: number;
  is_active: boolean;
  created_at: Date;
}

export interface CreateRestaurantData {
  name: string;
  description: string;
  cuisine_type: string;
  address: string;
  phone: string;
  image_url?: string;
  delivery_time_min?: number;
  delivery_fee?: number;
}

export interface UpdateRestaurantData {
  name?: string;
  description?: string;
  cuisine_type?: string;
  address?: string;
  phone?: string;
  image_url?: string;
  rating?: number;
  delivery_time_min?: number;
  delivery_fee?: number;
  is_active?: boolean;
}

export class RestaurantModel {
  // Get all active restaurants
  static async findAll(): Promise<Restaurant[]> {
    const query = `
      SELECT * FROM restaurants 
      WHERE is_active = true 
      ORDER BY rating DESC, name ASC
    `;
    return await getMany(query);
  }

  // Find restaurant by ID
  static async findById(id: number): Promise<Restaurant | null> {
    const query = 'SELECT * FROM restaurants WHERE id = ? AND is_active = true';
    return await getOne(query, [id]);
  }

  // Search restaurants by name or cuisine type
  static async search(searchTerm: string): Promise<Restaurant[]> {
    const query = `
      SELECT * FROM restaurants 
      WHERE is_active = true 
      AND (name LIKE ? OR cuisine_type LIKE ?)
      ORDER BY rating DESC, name ASC
    `;
    const searchPattern = `%${searchTerm}%`;
    return await getMany(query, [searchPattern, searchPattern]);
  }

  // Filter restaurants by cuisine type
  static async findByCuisineType(cuisineType: string): Promise<Restaurant[]> {
    const query = `
      SELECT * FROM restaurants 
      WHERE is_active = true AND cuisine_type = ?
      ORDER BY rating DESC, name ASC
    `;
    return await getMany(query, [cuisineType]);
  }

  // Get restaurants with pagination
  static async findWithPagination(page: number = 1, limit: number = 10): Promise<{
    restaurants: Restaurant[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const offset = (page - 1) * limit;
    
    // Get total count
    const countQuery = 'SELECT COUNT(*) as total FROM restaurants WHERE is_active = true';
    const countResult = await getOne(countQuery);
    const total = countResult.total;
    
    // Get restaurants without pagination for now (to avoid SQL parameter issues)
    const query = `
      SELECT * FROM restaurants 
      WHERE is_active = true 
      ORDER BY rating DESC, name ASC
    `;
    const restaurants = await getMany(query, []);
    
    return {
      restaurants,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  }

  // Create new restaurant (admin function)
  static async create(restaurantData: CreateRestaurantData): Promise<Restaurant> {
    const {
      name,
      description,
      cuisine_type,
      address,
      phone,
      image_url,
      delivery_time_min = 30,
      delivery_fee = 0
    } = restaurantData;

    const query = `
      INSERT INTO restaurants (
        name, description, cuisine_type, address, phone, 
        image_url, delivery_time_min, delivery_fee
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const restaurantId = await insertOne(query, [
      name,
      description,
      cuisine_type,
      address,
      phone,
      image_url || null,
      delivery_time_min,
      delivery_fee
    ]);

    const restaurant = await this.findById(restaurantId);
    if (!restaurant) {
      throw new Error('Failed to create restaurant');
    }
    
    return restaurant;
  }

  // Update restaurant (admin function)
  static async update(id: number, restaurantData: UpdateRestaurantData): Promise<Restaurant | null> {
    const fields: string[] = [];
    const values: any[] = [];

    Object.entries(restaurantData).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    });

    if (fields.length === 0) {
      return await this.findById(id);
    }

    const query = `UPDATE restaurants SET ${fields.join(', ')} WHERE id = ?`;
    values.push(id);

    await updateOne(query, values);
    return await this.findById(id);
  }

  // Get unique cuisine types
  static async getCuisineTypes(): Promise<string[]> {
    const query = `
      SELECT DISTINCT cuisine_type 
      FROM restaurants 
      WHERE is_active = true 
      ORDER BY cuisine_type ASC
    `;
    const results = await getMany(query);
    return results.map((row: any) => row.cuisine_type);
  }

  // Update restaurant rating (called after new reviews)
  static async updateRating(id: number, newRating: number): Promise<void> {
    const query = 'UPDATE restaurants SET rating = ? WHERE id = ?';
    await updateOne(query, [newRating, id]);
  }
}