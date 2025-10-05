// create-users.js
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: __dirname + '/.env' });

async function createUsers() {
    const dbConfig = {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: process.env.DB_PORT
    };

    try {
        const connection = await mysql.createConnection(dbConfig);

        const users = [
            { name: 'Lecturer User', email: 'lecturer@luct.com', password: 'Lecturer123', type: 'lecturer' },
            { name: 'Student User', email: 'student@luct.com', password: 'Student123', type: 'student' },
            { name: 'Program Leader User', email: 'programleader@luct.com', password: 'Programleader123', type: 'program_leader' },
            { name: 'Principal Lecturer User', email: 'principallecturer@luct.com', password: 'Principallecturer123', type: 'principal_lecturer' }
        ];

        for (const user of users) {
            const hashedPassword = await bcrypt.hash(user.password, 10);

            await connection.execute(`
                INSERT INTO users (name, email, password, user_type) 
                VALUES (?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE password = ?, name = ?
            `, [user.name, user.email, hashedPassword, user.type, hashedPassword, user.name]);

            console.log(`✅ User created/updated: ${user.email} / ${user.password}`);
        }

        await connection.end();

    } catch (error) {
        console.error('Error:', error.message);
    }
}

createUsers();
