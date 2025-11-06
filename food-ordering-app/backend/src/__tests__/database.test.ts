import { testConnection, executeQuery, getOne, getMany, insertOne, updateOne, deleteOne } from '../config/database';

describe('Database Connection and Utilities', () => {
  beforeAll(async () => {
    // Ensure database connection is established
    const isConnected = await testConnection();
    if (!isConnected) {
      throw new Error('Database connection failed');
    }
  });

  describe('Connection Tests', () => {
    test('should connect to database successfully', async () => {
      const result = await testConnection();
      expect(result).toBe(true);
    });
  });

  describe('Query Utilities', () => {
    let testUserId: number;

    test('should insert a test user', async () => {
      const query = `
        INSERT INTO users (email, name, password_hash) 
        VALUES (?, ?, ?)
      `;
      testUserId = await insertOne(query, [
        'test@example.com',
        'Test User',
        'hashed_password'
      ]);
      
      expect(testUserId).toBeGreaterThan(0);
    });

    test('should get one record', async () => {
      const query = 'SELECT * FROM users WHERE id = ?';
      const user = await getOne(query, [testUserId]);
      
      expect(user).toBeTruthy();
      expect(user.email).toBe('test@example.com');
      expect(user.name).toBe('Test User');
    });

    test('should get many records', async () => {
      const query = 'SELECT * FROM users WHERE email LIKE ?';
      const users = await getMany(query, ['%test%']);
      
      expect(Array.isArray(users)).toBe(true);
      expect(users.length).toBeGreaterThan(0);
    });

    test('should update a record', async () => {
      const query = 'UPDATE users SET name = ? WHERE id = ?';
      const affectedRows = await updateOne(query, ['Updated Test User', testUserId]);
      
      expect(affectedRows).toBe(1);
      
      // Verify update
      const updatedUser = await getOne('SELECT * FROM users WHERE id = ?', [testUserId]);
      expect(updatedUser.name).toBe('Updated Test User');
    });

    test('should delete a record', async () => {
      const query = 'DELETE FROM users WHERE id = ?';
      const affectedRows = await deleteOne(query, [testUserId]);
      
      expect(affectedRows).toBe(1);
      
      // Verify deletion
      const deletedUser = await getOne('SELECT * FROM users WHERE id = ?', [testUserId]);
      expect(deletedUser).toBeNull();
    });

    test('should handle query errors gracefully', async () => {
      const invalidQuery = 'SELECT * FROM non_existent_table';
      
      await expect(executeQuery(invalidQuery)).rejects.toThrow();
    });
  });

  describe('Restaurant Data Tests', () => {
    test('should retrieve restaurants', async () => {
      const restaurants = await getMany('SELECT * FROM restaurants WHERE is_active = true');
      expect(Array.isArray(restaurants)).toBe(true);
    });

    test('should retrieve menu items', async () => {
      const menuItems = await getMany('SELECT * FROM menu_items WHERE is_available = true LIMIT 5');
      expect(Array.isArray(menuItems)).toBe(true);
    });
  });
});