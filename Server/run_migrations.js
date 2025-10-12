const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

const migrationsDir = path.join(__dirname, 'migrations');

async function run() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'luct_reporting',
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    multipleStatements: true
  });

  try {
    const files = fs.readdirSync(migrationsDir)
      .filter(f => f.endsWith('.sql'))
      .sort();

    for (const file of files) {
      const fullPath = path.join(migrationsDir, file);
      console.log('Applying', file);
      const sql = fs.readFileSync(fullPath, 'utf8');
      await connection.query(sql);
    }

    console.log('Migrations applied successfully');
    await connection.end();
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    await connection.end();
    process.exit(1);
  }
}

run();
