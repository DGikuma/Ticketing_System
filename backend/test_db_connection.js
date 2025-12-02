/**
 * Test PostgreSQL Connection
 * Run: node test_db_connection.js
 * 
 * This will help you find the correct password
 */

const { Pool } = require('pg');
require('dotenv').config();

const testConnection = async (password) => {
  const pool = new Pool({
    host: process.env.POSTGRES_HOST || 'localhost',
    port: process.env.POSTGRES_PORT || 5432,
    user: process.env.POSTGRES_USER || 'postgres',
    password: password || undefined,
    database: process.env.POSTGRES_DATABASE || 'ticketing_system',
  });

  try {
    const client = await pool.connect();
    const result = await client.query('SELECT version()');
    console.log('✅ Connection successful!');
    console.log('PostgreSQL version:', result.rows[0].version);
    await client.release();
    await pool.end();
    return true;
  } catch (err) {
    console.log(`❌ Connection failed: ${err.message}`);
    await pool.end();
    return false;
  }
};

async function findPassword() {
  console.log('🔍 Testing PostgreSQL connection...\n');
  console.log('Configuration:');
  console.log(`  Host: ${process.env.POSTGRES_HOST || 'localhost'}`);
  console.log(`  Port: ${process.env.POSTGRES_PORT || 5432}`);
  console.log(`  User: ${process.env.POSTGRES_USER || 'postgres'}`);
  console.log(`  Database: ${process.env.POSTGRES_DATABASE || 'ticketing_system'}\n`);

  const currentPassword = process.env.POSTGRES_PASSWORD;
  
  // Test current password from .env
  if (currentPassword) {
    console.log(`Testing password from .env file...`);
    if (await testConnection(currentPassword)) {
      console.log('\n✅ Your current password works!');
      return;
    }
  }

  // Test empty password
  console.log('\nTesting empty password...');
  if (await testConnection('')) {
    console.log('\n✅ Empty password works!');
    console.log('Update your .env file: POSTGRES_PASSWORD=');
    return;
  }

  // Test common passwords
  const commonPasswords = ['postgres', 'admin', 'root', 'password', '123456'];
  
  console.log('\nTesting common passwords...');
  for (const pwd of commonPasswords) {
    console.log(`\nTesting: "${pwd}"`);
    if (await testConnection(pwd)) {
      console.log(`\n✅ Password found: "${pwd}"`);
      console.log(`\nUpdate your .env file: POSTGRES_PASSWORD=${pwd}`);
      return;
    }
  }

  console.log('\n❌ Could not find working password.');
  console.log('\nNext steps:');
  console.log('1. Check if PostgreSQL is running');
  console.log('2. Try resetting PostgreSQL password:');
  console.log('   psql -U postgres');
  console.log('   ALTER USER postgres WITH PASSWORD \'your_password\';');
  console.log('3. Or check your PostgreSQL installation documentation');
}

findPassword().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});

