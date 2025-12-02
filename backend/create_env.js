/**
 * Create .env file with required configuration
 * Run: node create_env.js
 */

const fs = require('fs');
const crypto = require('crypto');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function createEnvFile() {
  console.log('🔧 Creating .env file for backend...\n');

  // Generate JWT secrets
  const jwtSecret = crypto.randomBytes(32).toString('hex');
  const refreshSecret = crypto.randomBytes(32).toString('hex');

  // Get database configuration
  const dbHost = await question('PostgreSQL Host [localhost]: ') || 'localhost';
  const dbPort = await question('PostgreSQL Port [5432]: ') || '5432';
  const dbUser = await question('PostgreSQL User [postgres]: ') || 'postgres';
  const dbPassword = await question('PostgreSQL Password: ');
  const dbName = await question('Database Name [ticketing_system]: ') || 'ticketing_system';

  // Get server port
  const serverPort = await question('Backend Server Port [4000]: ') || '4000';

  // Get email configuration (optional)
  const emailUser = await question('Email User (for password reset, optional): ') || '';
  const emailPass = await question('Email Password (optional): ') || '';

  // Get frontend URL
  const frontendUrl = await question('Frontend URL [http://localhost:5173]: ') || 'http://localhost:5173';

  const envContent = `# Database Configuration
POSTGRES_HOST=${dbHost}
POSTGRES_PORT=${dbPort}
POSTGRES_USER=${dbUser}
POSTGRES_PASSWORD=${dbPassword}
POSTGRES_DATABASE=${dbName}

# JWT Secrets (Auto-generated - DO NOT SHARE)
JWT_SECRET=${jwtSecret}
REFRESH_SECRET=${refreshSecret}

# Server Configuration
PORT=${serverPort}
NODE_ENV=development

# Email Configuration (for password reset)
EMAIL_USER=${emailUser}
EMAIL_PASS=${emailPass}

# Frontend URL (for password reset links)
FRONTEND_URL=${frontendUrl}
`;

  const envPath = path.join(__dirname, '.env');
  
  // Check if .env already exists
  if (fs.existsSync(envPath)) {
    const overwrite = await question('\n⚠️  .env file already exists. Overwrite? (y/N): ');
    if (overwrite.toLowerCase() !== 'y') {
      console.log('❌ Cancelled. .env file not created.');
      rl.close();
      return;
    }
  }

  // Write .env file
  fs.writeFileSync(envPath, envContent);
  console.log('\n✅ .env file created successfully!');
  console.log('\n📝 Next steps:');
  console.log('   1. Review the .env file and update any values if needed');
  console.log('   2. Restart your backend server');
  console.log('   3. Try logging in again\n');

  rl.close();
}

createEnvFile().catch(err => {
  console.error('❌ Error creating .env file:', err);
  rl.close();
  process.exit(1);
});

