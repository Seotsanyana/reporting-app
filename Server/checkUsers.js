const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function checkUsers() {
    const dbConfig = {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: process.env.DB_PORT
    };

    try {
        const connection = await mysql.createConnection(dbConfig);
        const [rows] = await connection.execute(
            "SELECT email, user_type FROM users WHERE email IN ('lecturer@luct.com', 'student@luct.com', 'programleader@luct.com', 'principallecturer@luct.com')"
        );
        console.log('User types for test users:');
        rows.forEach(row => {
            console.log(`Email: ${row.email}, User Type: ${row.user_type}`);
        });
        await connection.end();
    } catch (error) {
        console.error('Error checking users:', error);
    }
}

checkUsers();
