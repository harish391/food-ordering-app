import { pool } from '../config/database';
import fs from 'fs';
import path from 'path';

async function initializeDatabase() {
  try {
    console.log('🔄 Initializing database...');
    
    // Read the schema file
    const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Split the schema into individual statements
    const statements = schema
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    // Execute each statement
    for (const statement of statements) {
      if (statement.trim()) {
        try {
          await pool.execute(statement);
          console.log('✅ Executed:', statement.substring(0, 50) + '...');
        } catch (error: any) {
          // Ignore "already exists" errors
          if (!error.message.includes('already exists')) {
            console.error('❌ Error executing statement:', error.message);
          }
        }
      }
    }
    
    console.log('✅ Database initialization completed!');
    
    // Check if we have restaurants
    const [restaurants] = await pool.execute('SELECT COUNT(*) as count FROM restaurants');
    console.log(`📊 Found ${(restaurants as any)[0].count} restaurants in database`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
}

initializeDatabase();