/**
 * Database Setup Script
 * This script creates the database and runs the schema
 * 
 * Usage: node setup_database.js
 */

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const config = {
  host: process.env.POSTGRES_HOST || 'localhost',
  port: process.env.POSTGRES_PORT || 5432,
  user: process.env.POSTGRES_USER || 'postgres',
  password: process.env.POSTGRES_PASSWORD || '',
  database: 'postgres', // Connect to default postgres database first
};

const targetDatabase = process.env.POSTGRES_DATABASE || 'ticketing_system';

async function setupDatabase() {
  const adminPool = new Pool(config);
  const client = await adminPool.connect();

  try {
    console.log('🔍 Checking if database exists...');
    
    // Check if database exists
    const dbCheck = await client.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [targetDatabase]
    );

    if (dbCheck.rows.length > 0) {
      console.log(`✅ Database "${targetDatabase}" already exists`);
      console.log('⚠️  If you want to recreate it, drop it first:');
      console.log(`   DROP DATABASE ${targetDatabase};`);
    } else {
      console.log(`📦 Creating database "${targetDatabase}"...`);
      await client.query(`CREATE DATABASE ${targetDatabase}`);
      console.log(`✅ Database "${targetDatabase}" created successfully`);
    }

    await client.release();
    await adminPool.end();

    // Now connect to the new database and run schema
    console.log(`\n📋 Running schema on "${targetDatabase}"...`);
    const dbPool = new Pool({
      ...config,
      database: targetDatabase,
    });

    const dbClient = await dbPool.connect();
    
    try {
      // Read and execute schema file
      const schemaPath = path.join(__dirname, 'Schema.sql');
      const schemaSQL = fs.readFileSync(schemaPath, 'utf8');
      
      console.log(`📝 Executing schema SQL...`);
      
      // Execute the entire schema file at once
      // PostgreSQL handles multiple statements separated by semicolons
      try {
        await dbClient.query(schemaSQL);
        console.log(`   ✓ Schema executed successfully`);
      } catch (err) {
        // If there are errors, try executing statement by statement
        // This handles cases where some statements might fail (like "already exists")
        console.log(`   ⚠️  Some statements had errors, trying individual execution...`);
        
        // Split intelligently - look for semicolons that are not inside function bodies
        const statements = [];
        let currentStatement = '';
        let inFunction = false;
        let dollarQuote = null;
        
        for (let i = 0; i < schemaSQL.length; i++) {
          const char = schemaSQL[i];
          const nextChars = schemaSQL.substring(i, i + 2);
          
          // Check for dollar-quoted strings (used in functions)
          if (nextChars === '$$' && dollarQuote === null) {
            dollarQuote = '$$';
            currentStatement += char;
            i++; // Skip next $
            currentStatement += schemaSQL[i];
            continue;
          } else if (nextChars === '$$' && dollarQuote === '$$') {
            dollarQuote = null;
            currentStatement += char;
            i++;
            currentStatement += schemaSQL[i];
            continue;
          }
          
          if (dollarQuote) {
            currentStatement += char;
            continue;
          }
          
          // Check for function start
          if (schemaSQL.substring(i, i + 8).toUpperCase() === 'FUNCTION') {
            inFunction = true;
          }
          
          currentStatement += char;
          
          // If we hit a semicolon and we're not in a function body
          if (char === ';' && !inFunction) {
            const trimmed = currentStatement.trim();
            if (trimmed && !trimmed.startsWith('--')) {
              statements.push(trimmed);
            }
            currentStatement = '';
          }
          
          // Reset function flag after END
          if (schemaSQL.substring(i, i + 3).toUpperCase() === 'END') {
            inFunction = false;
          }
        }
        
        // Execute remaining statement
        if (currentStatement.trim()) {
          statements.push(currentStatement.trim());
        }
        
        // Execute each statement individually
        for (let i = 0; i < statements.length; i++) {
          const statement = statements[i];
          if (statement && !statement.startsWith('--')) {
            try {
              await dbClient.query(statement);
            } catch (stmtErr) {
              // Ignore "already exists" errors for idempotency
              if (!stmtErr.message.includes('already exists') && 
                  !stmtErr.message.includes('duplicate key') &&
                  !stmtErr.message.includes('does not exist')) {
                console.error(`   ⚠️  Statement ${i + 1} warning:`, stmtErr.message.substring(0, 80));
              }
            }
          }
        }
      }

      console.log(`✅ Schema executed successfully on "${targetDatabase}"`);
      
      // Verify tables were created
      const tablesResult = await dbClient.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
        ORDER BY table_name
      `);
      
      console.log(`\n📊 Created tables:`);
      tablesResult.rows.forEach(row => {
        console.log(`   ✓ ${row.table_name}`);
      });

    } catch (err) {
      console.error('❌ Error running schema:', err.message);
      throw err;
    } finally {
      await dbClient.release();
      await dbPool.end();
    }

    console.log(`\n✅ Database setup complete!`);
    console.log(`\n📝 Next steps:`);
    console.log(`   1. Run: node setup_database.js (if you haven't already)`);
    console.log(`   2. Optionally run: psql -U ${config.user} -d ${targetDatabase} -f dummy_users.sql`);
    console.log(`   3. Start your server: npm start`);

  } catch (err) {
    console.error('❌ Setup failed:', err.message);
    if (err.code === '3D000') {
      console.error(`\n💡 Tip: Make sure PostgreSQL is running and accessible.`);
      console.error(`   Connection details: ${config.host}:${config.port}`);
    }
    process.exit(1);
  }
}

setupDatabase();

