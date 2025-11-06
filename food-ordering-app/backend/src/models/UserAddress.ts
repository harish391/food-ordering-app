import { getOne, getMany, insertOne, updateOne, deleteOne } from '../config/database';

export interface UserAddress {
  id: number;
  user_id: number;
  label: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  postal_code: string;
  is_default: boolean;
  created_at: Date;
}

export interface CreateAddressData {
  user_id: number;
  label: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  postal_code: string;
  is_default?: boolean;
}

export interface UpdateAddressData {
  label?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  is_default?: boolean;
}

export class UserAddressModel {
  // Get all addresses for a user
  static async findByUserId(userId: number): Promise<UserAddress[]> {
    const query = `
      SELECT * FROM user_addresses 
      WHERE user_id = ? 
      ORDER BY is_default DESC, created_at DESC
    `;
    return await getMany(query, [userId]);
  }

  // Find address by ID
  static async findById(id: number): Promise<UserAddress | null> {
    const query = 'SELECT * FROM user_addresses WHERE id = ?';
    return await getOne(query, [id]);
  }

  // Find user's default address
  static async findDefaultByUserId(userId: number): Promise<UserAddress | null> {
    const query = 'SELECT * FROM user_addresses WHERE user_id = ? AND is_default = true';
    return await getOne(query, [userId]);
  }

  // Create new address
  static async create(addressData: CreateAddressData): Promise<UserAddress> {
    const {
      user_id,
      label,
      address_line1,
      address_line2,
      city,
      state,
      postal_code,
      is_default = false
    } = addressData;

    // If this is set as default, unset other default addresses for this user
    if (is_default) {
      await this.unsetDefaultForUser(user_id);
    }

    const query = `
      INSERT INTO user_addresses (
        user_id, label, address_line1, address_line2, 
        city, state, postal_code, is_default
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const addressId = await insertOne(query, [
      user_id,
      label,
      address_line1,
      address_line2 || null,
      city,
      state,
      postal_code,
      is_default
    ]);

    const address = await this.findById(addressId);
    if (!address) {
      throw new Error('Failed to create address');
    }
    
    return address;
  }

  // Update address
  static async update(id: number, addressData: UpdateAddressData): Promise<UserAddress | null> {
    const address = await this.findById(id);
    if (!address) return null;

    // If setting as default, unset other default addresses for this user
    if (addressData.is_default === true) {
      await this.unsetDefaultForUser(address.user_id);
    }

    const fields: string[] = [];
    const values: any[] = [];

    Object.entries(addressData).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    });

    if (fields.length === 0) {
      return address;
    }

    const query = `UPDATE user_addresses SET ${fields.join(', ')} WHERE id = ?`;
    values.push(id);

    await updateOne(query, values);
    return await this.findById(id);
  }

  // Delete address
  static async delete(id: number): Promise<boolean> {
    const query = 'DELETE FROM user_addresses WHERE id = ?';
    const affectedRows = await deleteOne(query, [id]);
    return affectedRows > 0;
  }

  // Set address as default
  static async setAsDefault(id: number): Promise<UserAddress | null> {
    const address = await this.findById(id);
    if (!address) return null;

    // Unset other default addresses for this user
    await this.unsetDefaultForUser(address.user_id);

    // Set this address as default
    const query = 'UPDATE user_addresses SET is_default = true WHERE id = ?';
    await updateOne(query, [id]);

    return await this.findById(id);
  }

  // Unset default for all user addresses
  static async unsetDefaultForUser(userId: number): Promise<void> {
    const query = 'UPDATE user_addresses SET is_default = false WHERE user_id = ?';
    await updateOne(query, [userId]);
  }

  // Check if address belongs to user
  static async belongsToUser(addressId: number, userId: number): Promise<boolean> {
    const query = 'SELECT id FROM user_addresses WHERE id = ? AND user_id = ?';
    const result = await getOne(query, [addressId, userId]);
    return result !== null;
  }

  // Get formatted address string
  static formatAddress(address: UserAddress): string {
    let formatted = address.address_line1;
    
    if (address.address_line2) {
      formatted += `, ${address.address_line2}`;
    }
    
    formatted += `, ${address.city}, ${address.state} ${address.postal_code}`;
    
    return formatted;
  }

  // Validate postal code format (basic validation)
  static validatePostalCode(postalCode: string): boolean {
    // Basic US postal code validation (5 digits or 5+4 format)
    const postalRegex = /^\d{5}(-\d{4})?$/;
    return postalRegex.test(postalCode);
  }
}