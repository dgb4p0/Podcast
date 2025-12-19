const bcrypt = require('bcrypt');
const { run } = require('../database/db');

async function createUser(username, password) {
  try {
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const result = await run(
      'INSERT INTO users (username, password) VALUES (?, ?)',
      [username, hashedPassword]
    );

    console.log('✅ User created successfully!');
    console.log(`   Username: ${username}`);
    console.log(`   User ID: ${result.id}`);

    process.exit(0);
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      console.error('❌ Error: Username already exists');
    } else {
      console.error('❌ Error creating user:', error.message);
    }
    process.exit(1);
  }
}

// Get command line arguments
const args = process.argv.slice(2);

if (args.length < 2) {
  console.log('Usage: node createUser.js <username> <password>');
  console.log('Example: node createUser.js admin SecurePassword123!');
  process.exit(1);
}

const [username, password] = args;

// Validate password strength
if (password.length < 8) {
  console.error('❌ Error: Password must be at least 8 characters long');
  process.exit(1);
}

createUser(username, password);
