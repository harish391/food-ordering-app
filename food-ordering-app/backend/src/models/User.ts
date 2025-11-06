import { executeQuery, getOne, getMany, insertOne, updateOne } from '../config/database';
import bcrypt from 'bcrypt';

export interface User {
  id: number;
  email: string;
  password_hash?: string;
  name: string;
  phone?: string;
  google_id?: string;
  profile_picture?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserData {
  email: string;
  password?: string;
  name: string;
  phone?: string | undefined;
  googleId?: string | undefined;
  profilePicture?: string | undefined;
}

export interface UpdateUserData {
  name?: string | undefined;
  phone?: string | undefined;
  profile_picture?: string | undefined;
}

export class UserModel {
  // Create a new user
  static async create(userData: CreateUserData): Promise<User> {
    const { email, password, name, phone, googleId, profilePicture } = userData;
    
    // Hash password if provided
    let password_hash: string | undefined;
    if (password) {
      password_hash = await bcrypt.hash(password, 12);
    }

    const query = `
      INSERT INTO users (email, password_hash, name, phone, google_id, profile_picture)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    
    const userId = await insertOne(query, [
      email,
      password_hash || null,
      name,
      phone || null,
      googleId || null,
      profilePicture || null
    ]);

    const user = await this.findById(userId);
    if (!user) {
      throw new Error('Failed to create user');
    }
    
    return user;
  }

  // Find user by ID
  static async findById(id: number): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE id = ?';
    return await getOne(query, [id]);
  }

  // Find user by email
  static async findByEmail(email: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE email = ?';
    return await getOne(query, [email]);
  }

  // Find user by Google ID
  static async findByGoogleId(googleId: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE google_id = ?';
    return await getOne(query, [googleId]);
  }

  // Update user
  static async update(id: number, userData: UpdateUserData): Promise<User | null> {
    const fields: string[] = [];
    const values: any[] = [];

    if (userData.name !== undefined) {
      fields.push('name = ?');
      values.push(userData.name);
    }
    if (userData.phone !== undefined) {
      fields.push('phone = ?');
      values.push(userData.phone);
    }
    if (userData.profile_picture !== undefined) {
      fields.push('profile_picture = ?');
      values.push(userData.profile_picture);
    }

    if (fields.length === 0) {
      return await this.findById(id);
    }

    const query = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    values.push(id);

    await updateOne(query, values);
    return await this.findById(id);
  }

  // Verify password
  static async verifyPassword(user: User, password: string): Promise<boolean> {
    if (!user.password_hash) {
      return false;
    }
    return await bcrypt.compare(password, user.password_hash);
  }

  // Check if email exists
  static async emailExists(email: string): Promise<boolean> {
    const user = await this.findByEmail(email);
    return user !== null;
  }

  // Get all users (admin function)
  static async findAll(): Promise<User[]> {
    const query = 'SELECT * FROM users ORDER BY created_at DESC';
    return await getMany(query);
  }
}