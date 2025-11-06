import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from parent directory
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

// Database configuration
console.log('🔍 Database config - DB_PASSWORD:', process.env.DB_PASSWORD ? 'LOADED' : 'NOT LOADED');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'food_ordering_app',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

// Create connection pool
export const pool = mysql.createPool(dbConfig);

// Test database connection
export const testConnection = async (): Promise<boolean> => {
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    console.log('✅ Database connection successful');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
};

// Execute query with error handling
export const executeQuery = async (
  query: string,
  params: any[] = []
): Promise<any> => {
  try {
    const [results] = await pool.execute(query, params);
    return results;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

// Get a single row
export const getOne = async (
  query: string,
  params: any[] = []
): Promise<any> => {
  const results = await executeQuery(query, params);
  return Array.isArray(results) && results.length > 0 ? results[0] : null;
};

// Get multiple rows
export const getMany = async (
  query: string,
  params: any[] = []
): Promise<any[]> => {
  const results = await executeQuery(query, params);
  return Array.isArray(results) ? results : [];
};

// Insert and return the inserted ID
export const insertOne = async (
  query: string,
  params: any[] = []
): Promise<number> => {
  const result: any = await executeQuery(query, params);
  return result.insertId;
};

// Update and return affected rows
export const updateOne = async (
  query: string,
  params: any[] = []
): Promise<number> => {
  const result: any = await executeQuery(query, params);
  return result.affectedRows;
};

// Delete and return affected rows
export const deleteOne = async (
  query: string,
  params: any[] = []
): Promise<number> => {
  const result: any = await executeQuery(query, params);
  return result.affectedRows;
};

// Transaction helper
export const transaction = async (
  callback: (connection: mysql.PoolConnection) => Promise<any>
): Promise<any> => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};