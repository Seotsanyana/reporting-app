const mysql = require('mysql2/promise');
require('dotenv').config();

let connection;

beforeAll(async () => {
    // Create test database connection
    connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'reporting_db',
        port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
        multipleStatements: true
    });
});

afterAll(async () => {
    if (connection) {
        await connection.end();
    }
});
