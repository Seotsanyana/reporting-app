
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const XLSX = require('xlsx');
require('dotenv').config();

const app = express();

// Middleware
const corsOrigins = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : ['*'];
app.use(cors({
    origin: corsOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));
app.use(express.json());

// Database connection
const dbConfig = {
    host: process.env.DB_HOST || process.env.MYSQLHOST || 'localhost',
    user: process.env.DB_USER || process.env.MYSQLUSER || 'root',
    password: process.env.DB_PASSWORD || process.env.MYSQLPASSWORD || '',
    database: process.env.DB_NAME || process.env.MYSQLDATABASE || 'luct_reporting',
    port: process.env.DB_PORT || process.env.MYSQLPORT || 3306,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
};

// Create database if not exists
async function createDatabaseIfNotExists() {
    const tempConnection = await mysql.createConnection({
        host: dbConfig.host,
        user: dbConfig.user,
        password: dbConfig.password,
        port: dbConfig.port
    });
    try {
        await tempConnection.execute('CREATE DATABASE IF NOT EXISTS luct_reporting');
        console.log('Database ensured');
    } catch (error) {
        console.error('Error creating database:', error);
    } finally {
        await tempConnection.end();
    }
}

// Create connection pool
let pool;

// JWT authentication middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid token' });
        }
        req.user = user;
        next();
    });
};

// Helper function to execute database queries
const executeQuery = async (query, params = []) => {
    try {
        const [results] = await pool.execute(query, params);
        return results;
    } catch (error) {
        throw error;
    }
};

// Routes

// 1. Authentication Routes
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password, userType } = req.body;

        // Find user by email and user type
        const query = 'SELECT * FROM users WHERE email = ? AND user_type = ?';
        const users = await executeQuery(query, [email, userType]);


        console.log('🔐 Login attempt:', { email, userType }); // ADD THIS LINE
        console.log('📊 Users found:', users.length); // ADD THIS LINE



        if (users.length === 0) {
            console.log('❌ No user found with these credentials'); // ADD THIS LINE
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const user = users[0];
        console.log('👤 User found:', user.email); // ADD THIS LINE
        // In a real application, you should hash passwords and compare properly
        console.log('🔑 Password check - Input:', password, 'Stored:', user.password); // ADD THIS LINE
        // For demo purposes, we're using a simple check
        const isValidPassword = await bcrypt.compare(password, user.password);
        console.log('🔑 Password valid:', isValidPassword); // ADD THIS LINE

        if (!isValidPassword) {
            console.log('❌ Password invalid'); // ADD THIS LINE
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                type: user.user_type,
                name: user.name
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                type: user.user_type
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 2. Lecture Reports Routes

// Submit a new lecture report
app.post('/api/reports', authenticateToken, async (req, res) => {
    try {
        const {
            facultyName,
            className,
            weekOfReporting,
            dateOfLecture,
            courseName,
            courseCode,
            actualStudentsPresent,
            totalRegisteredStudents,
            venue,
            scheduledTime,
            topicTaught,
            learningOutcomes,
            recommendations
        } = req.body;

        const query = `
            INSERT INTO lecture_reports 
            (faculty_name, class_name, week_of_reporting, date_of_lecture, course_name, 
             course_code, lecturer_name, actual_students_present, total_registered_students,
             venue, scheduled_time, topic_taught, learning_outcomes, recommendations, lecturer_id)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const result = await executeQuery(query, [
            facultyName,
            className,
            weekOfReporting,
            dateOfLecture,
            courseName,
            courseCode,
            req.user.name,
            actualStudentsPresent,
            totalRegisteredStudents,
            venue,
            scheduledTime,
            topicTaught,
            learningOutcomes,
            recommendations,
            req.user.id
        ]);

        res.json({
            message: 'Report submitted successfully',
            reportId: result.insertId
        });

    } catch (error) {
        console.error('Report submission error:', error);
        res.status(500).json({ error: 'Failed to submit report' });
    }
});

// Get all reports for a lecturer
app.get('/api/reports/lecturer', authenticateToken, async (req, res) => {
    try {
        const query = 'SELECT * FROM lecture_reports WHERE lecturer_id = ? ORDER BY created_at DESC';
        const reports = await executeQuery(query, [req.user.id]);

        res.json(reports);
    } catch (error) {
        console.error('Error fetching reports:', error);
        res.status(500).json({ error: 'Failed to fetch reports' });
    }
});

// Get all reports for Principal Lecturer
app.get('/api/reports/principal', authenticateToken, async (req, res) => {
    try {
        const query = 'SELECT * FROM lecture_reports ORDER BY created_at DESC';
        const reports = await executeQuery(query);

        res.json(reports);
    } catch (error) {
        console.error('Error fetching reports:', error);
        res.status(500).json({ error: 'Failed to fetch reports' });
    }
});

// Get all reports for Program Leader
app.get('/api/reports', authenticateToken, async (req, res) => {
    try {
        const query = 'SELECT * FROM lecture_reports ORDER BY created_at DESC';
        const reports = await executeQuery(query);

        res.json(reports);
    } catch (error) {
        console.error('Error fetching reports:', error);
        res.status(500).json({ error: 'Failed to fetch reports' });
    }
});

// Add feedback to report (Principal Lecturer)
app.put('/api/reports/:id/feedback', authenticateToken, async (req, res) => {
    try {
        const { feedback } = req.body;
        const reportId = req.params.id;

        const query = 'UPDATE lecture_reports SET prl_feedback = ?, status = "reviewed" WHERE id = ?';
        await executeQuery(query, [feedback, reportId]);

        res.json({ message: 'Feedback added successfully' });
    } catch (error) {
        console.error('Error adding feedback:', error);
        res.status(500).json({ error: 'Failed to add feedback' });
    }
});

// 3. Courses Routes

// Get all courses
app.get('/api/courses', authenticateToken, async (req, res) => {
    try {
        let query = '';
        let params = [];

        if (req.user.type === 'principal_lecturer') {
            query = `
                SELECT c.*, u.name as lecturer_name 
                FROM courses c 
                LEFT JOIN users u ON c.assigned_lecturer_id = u.id 
                WHERE c.stream = 'Computer Science'
            `;
        } else {
            query = `
                SELECT c.*, u.name as lecturer_name 
                FROM courses c 
                LEFT JOIN users u ON c.assigned_lecturer_id = u.id
            `;
        }

        const courses = await executeQuery(query, params);
        res.json(courses);
    } catch (error) {
        console.error('Error fetching courses:', error);
        res.status(500).json({ error: 'Failed to fetch courses' });
    }
});

// Add new course (Program Leader)
app.post('/api/courses', authenticateToken, async (req, res) => {
    try {
        const { name, code, credits, stream, assignedLecturer } = req.body;

        const query = `
            INSERT INTO courses (name, code, credits, stream, assigned_lecturer_id, created_by)
            VALUES (?, ?, ?, ?, ?, ?)
        `;

        await executeQuery(query, [name, code, credits, stream, assignedLecturer, req.user.id]);

        res.json({ message: 'Course added successfully' });
    } catch (error) {
        console.error('Error adding course:', error);
        res.status(500).json({ error: 'Failed to add course' });
    }
});

// 4. Ratings Routes

// Submit rating
app.post('/api/ratings', authenticateToken, async (req, res) => {
    try {
        const { courseId, lecturerId, overallRating, teachingQuality, courseMaterial, feedback } = req.body;

        const query = `
            INSERT INTO ratings (course_id, lecturer_id, student_id, rating, overall_rating, teaching_quality, course_material, feedback)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;

        await executeQuery(query, [courseId, lecturerId, req.user.id, overallRating, overallRating, teachingQuality, courseMaterial, feedback]);

        res.json({ message: 'Rating submitted successfully' });
    } catch (error) {
        console.error('Error submitting rating:', error);
        res.status(500).json({ error: 'Failed to submit rating' });
    }
});

// Get ratings for a lecturer
app.get('/api/ratings/lecturer/:id', authenticateToken, async (req, res) => {
    try {
        const query = `
            SELECT r.*, c.name as course_name, u.name as student_name
            FROM ratings r
            JOIN courses c ON r.course_id = c.id
            JOIN users u ON r.student_id = u.id
            WHERE r.lecturer_id = ?
        `;

        const ratings = await executeQuery(query, [req.params.id]);
        res.json(ratings);
    } catch (error) {
        console.error('Error fetching ratings:', error);
        res.status(500).json({ error: 'Failed to fetch ratings' });
    }
});

// Get all ratings for Program Leader
app.get('/api/ratings', authenticateToken, async (req, res) => {
    try {
        const query = `
            SELECT r.*, c.name as course_name, u.name as student_name, l.name as lecturer_name
            FROM ratings r
            JOIN courses c ON r.course_id = c.id
            JOIN users u ON r.student_id = u.id
            JOIN users l ON r.lecturer_id = l.id
            ORDER BY r.created_at DESC
        `;

        const ratings = await executeQuery(query);
        res.json(ratings);
    } catch (error) {
        console.error('Error fetching ratings:', error);
        res.status(500).json({ error: 'Failed to fetch ratings' });
    }
});

// 5. Search Functionality

// Search reports
app.get('/api/search/reports', authenticateToken, async (req, res) => {
    try {
        const { query } = req.query;
        const searchQuery = `
            SELECT * FROM lecture_reports 
            WHERE course_name LIKE ? OR lecturer_name LIKE ? OR topic_taught LIKE ?
            ORDER BY created_at DESC
        `;

        const searchParam = `%${query}%`;
        const reports = await executeQuery(searchQuery, [searchParam, searchParam, searchParam]);
        res.json(reports);
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ error: 'Search failed' });
    }
});

// Search courses
app.get('/api/search/courses', authenticateToken, async (req, res) => {
    try {
        const { query } = req.query;
        const searchQuery = `
            SELECT c.*, u.name as lecturer_name 
            FROM courses c 
            LEFT JOIN users u ON c.assigned_lecturer_id = u.id
            WHERE c.name LIKE ? OR c.code LIKE ? OR c.stream LIKE ?
        `;

        const searchParam = `%${query}%`;
        const courses = await executeQuery(searchQuery, [searchParam, searchParam, searchParam]);
        res.json(courses);
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ error: 'Search failed' });
    }
});

// 6. Excel Export Functionality

// Export reports to Excel
app.get('/api/export/reports', authenticateToken, async (req, res) => {
    try {
        const query = 'SELECT * FROM lecture_reports ORDER BY created_at DESC';
        const reports = await executeQuery(query);

        // Convert to worksheet
        const worksheet = XLSX.utils.json_to_sheet(reports);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Reports');

        // Generate buffer
        const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

        // Set headers for download
        res.setHeader('Content-Disposition', 'attachment; filename=lecture_reports.xlsx');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

        res.send(buffer);

    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({ error: 'Export failed' });
    }
});

// Export courses to Excel
app.get('/api/export/courses', authenticateToken, async (req, res) => {
    try {
        const query = `
            SELECT c.*, u.name as lecturer_name
            FROM courses c
            LEFT JOIN users u ON c.assigned_lecturer_id = u.id
        `;
        const courses = await executeQuery(query);

        const worksheet = XLSX.utils.json_to_sheet(courses);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Courses');

        const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

        res.setHeader('Content-Disposition', 'attachment; filename=courses.xlsx');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

        res.send(buffer);

    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({ error: 'Export failed' });
    }
});

// Export single report to Excel
app.get('/api/export/report/:id', authenticateToken, async (req, res) => {
    try {
        const reportId = req.params.id;
        const query = 'SELECT * FROM lecture_reports WHERE id = ?';
        const reports = await executeQuery(query, [reportId]);

        if (reports.length === 0) {
            return res.status(404).json({ error: 'Report not found' });
        }

        const worksheet = XLSX.utils.json_to_sheet(reports);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Report');

        const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

        res.setHeader('Content-Disposition', `attachment; filename=report_${reportId}.xlsx`);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

        res.send(buffer);

    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({ error: 'Export failed' });
    }
});

// 7. Dashboard Statistics

// Get dashboard stats
app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
    try {
        let stats = {};

        if (req.user.type === 'lecturer') {
            const [reportCount] = await executeQuery(
                'SELECT COUNT(*) as count FROM lecture_reports WHERE lecturer_id = ?',
                [req.user.id]
            );
            const [courseCount] = await executeQuery(
                'SELECT COUNT(*) as count FROM courses WHERE assigned_lecturer_id = ?',
                [req.user.id]
            );

            stats = { reportCount: reportCount.count, courseCount: courseCount.count };
        }

        res.json(stats);
    } catch (error) {
        console.error('Stats error:', error);
        res.status(500).json({ error: 'Failed to fetch statistics' });
    }
});

// Get all user emails for login dropdown
app.get('/api/users/emails', async (req, res) => {
    try {
        const query = `
            SELECT email, user_type FROM users
            ORDER BY email
        `;
        const users = await executeQuery(query);
        res.json(users);
    } catch (error) {
        console.error('Error fetching user emails:', error);
        res.status(500).json({ error: 'Failed to fetch user emails' });
    }
});

// Get all lecturers for Program Leader
app.get('/api/lecturers', authenticateToken, async (req, res) => {
    try {
        const query = `
            SELECT u.id, u.name, u.email,
                   COUNT(DISTINCT c.id) as courses_count,
                   COUNT(DISTINCT lr.id) as reports_count,
                   AVG(r.rating) as avg_rating,
                   MAX(lr.created_at) as last_report_date
            FROM users u
            LEFT JOIN courses c ON u.id = c.assigned_lecturer_id
            LEFT JOIN lecture_reports lr ON u.id = lr.lecturer_id
            LEFT JOIN ratings r ON u.id = r.lecturer_id
            WHERE u.user_type = 'lecturer'
            GROUP BY u.id, u.name, u.email
            ORDER BY u.name
        `;
        const lecturers = await executeQuery(query);
        res.json(lecturers);
    } catch (error) {
        console.error('Error fetching lecturers:', error);
        res.status(500).json({ error: 'Failed to fetch lecturers' });
    }
});

// Get all classes/schedules for Program Leader
app.get('/api/classes', authenticateToken, async (req, res) => {
    try {
        const query = `
            SELECT lr.id, lr.course_name, lr.course_code, lr.class_name, lr.venue,
                   lr.scheduled_time, lr.date_of_lecture, lr.faculty_name as lecturer_name,
                   lr.actual_students_present, lr.total_registered_students,
                   c.stream, lr.created_at
            FROM lecture_reports lr
            LEFT JOIN courses c ON lr.course_code = c.code
            ORDER BY lr.created_at DESC
        `;
        const classes = await executeQuery(query);
        res.json(classes);
    } catch (error) {
        console.error('Error fetching classes:', error);
        res.status(500).json({ error: 'Failed to fetch classes' });
    }
});

// Get monitoring data for Program Leader
app.get('/api/monitoring', authenticateToken, async (req, res) => {
    try {
        // Get recent reports
        const reportsQuery = `
            SELECT lr.*, c.stream
            FROM lecture_reports lr
            LEFT JOIN courses c ON lr.course_code = c.code
            ORDER BY lr.created_at DESC
            LIMIT 50
        `;
        const reports = await executeQuery(reportsQuery);

        // Get recent ratings
        const ratingsQuery = `
            SELECT r.*, c.name as course_name, u.name as student_name, l.name as lecturer_name
            FROM ratings r
            JOIN courses c ON r.course_id = c.id
            JOIN users u ON r.student_id = u.id
            JOIN users l ON r.lecturer_id = l.id
            ORDER BY r.created_at DESC
            LIMIT 20
        `;
        const ratings = await executeQuery(ratingsQuery);

        // Get recent courses
        const coursesQuery = `
            SELECT c.*, u.name as lecturer_name
            FROM courses c
            LEFT JOIN users u ON c.assigned_lecturer_id = u.id
            ORDER BY c.created_at DESC
            LIMIT 10
        `;
        const courses = await executeQuery(coursesQuery);

        res.json({
            reports,
            ratings,
            courses
        });
    } catch (error) {
        console.error('Error fetching monitoring data:', error);
        res.status(500).json({ error: 'Failed to fetch monitoring data' });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        message: 'LUCT Reporting System API is running',
        timestamp: new Date().toISOString()
    });
});

// Basic CRUD Endpoints for Items

// GET /api/items - Get all items
app.get('/api/items', authenticateToken, async (req, res) => {
    try {
        const query = 'SELECT * FROM items ORDER BY created_at DESC';
        const items = await executeQuery(query);
        res.json(items);
    } catch (error) {
        console.error('Error fetching items:', error);
        res.status(500).json({ error: 'Failed to fetch items' });
    }
});

// GET /api/items/:id - Get single item
app.get('/api/items/:id', authenticateToken, async (req, res) => {
    try {
        const itemId = req.params.id;
        const query = 'SELECT * FROM items WHERE id = ?';
        const items = await executeQuery(query, [itemId]);

        if (items.length === 0) {
            return res.status(404).json({ error: 'Item not found' });
        }

        res.json(items[0]);
    } catch (error) {
        console.error('Error fetching item:', error);
        res.status(500).json({ error: 'Failed to fetch item' });
    }
});

// POST /api/items - Create new item
app.post('/api/items', authenticateToken, async (req, res) => {
    try {
        const { name, description, price } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'Name is required' });
        }

        const query = `
            INSERT INTO items (name, description, price, created_by)
            VALUES (?, ?, ?, ?)
        `;

        const result = await executeQuery(query, [
            name,
            description || null,
            price || 0.00,
            req.user.id
        ]);

        res.status(201).json({
            message: 'Item created successfully',
            itemId: result.insertId
        });
    } catch (error) {
        console.error('Error creating item:', error);
        res.status(500).json({ error: 'Failed to create item' });
    }
});

// PUT /api/items/:id - Update item
app.put('/api/items/:id', authenticateToken, async (req, res) => {
    try {
        const itemId = req.params.id;
        const { name, description, price } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'Name is required' });
        }

        const query = `
            UPDATE items
            SET name = ?, description = ?, price = ?
            WHERE id = ?
        `;

        const result = await executeQuery(query, [
            name,
            description || null,
            price || 0.00,
            itemId
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Item not found' });
        }

        res.json({ message: 'Item updated successfully' });
    } catch (error) {
        console.error('Error updating item:', error);
        res.status(500).json({ error: 'Failed to update item' });
    }
});

// DELETE /api/items/:id - Delete item
app.delete('/api/items/:id', authenticateToken, async (req, res) => {
    try {
        const itemId = req.params.id;
        const query = 'DELETE FROM items WHERE id = ?';
        const result = await executeQuery(query, [itemId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Item not found' });
        }

        res.json({ message: 'Item deleted successfully' });
    } catch (error) {
        console.error('Error deleting item:', error);
        res.status(500).json({ error: 'Failed to delete item' });
    }
});

const os = require('os');

// Seed test users if table empty or doesn't exist
async function seedUsers() {
    try {
        const countQuery = 'SELECT COUNT(*) as count FROM users';
        const [count] = await pool.execute(countQuery);
        if (count[0].count === 0) {
            console.log('Seeding test users...');
            const testUsers = [
                { name: 'Lecturer User', email: 'lecturer@luct.com', user_type: 'lecturer', password: await bcrypt.hash('password', 10) },
                { name: 'Student User', email: 'student@luct.com', user_type: 'student', password: await bcrypt.hash('password', 10) },
                { name: 'Program Leader', email: 'programleader@luct.com', user_type: 'program_leader', password: await bcrypt.hash('password', 10) },
                { name: 'Principal Lecturer', email: 'principallecturer@luct.com', user_type: 'principal_lecturer', password: await bcrypt.hash('password', 10) },
                { name: 'Test User', email: 'testuser@example.com', user_type: 'lecturer', password: await bcrypt.hash('TestPass123', 10) },
            ];
            for (const user of testUsers) {
                await pool.execute('INSERT INTO users (name, email, password, user_type) VALUES (?, ?, ?, ?)', [user.name, user.email, user.password, user.user_type]);
            }
            console.log('Seeded test users');
        }
    } catch (error) {
        console.error('Seeding error:', error);
        if (error.code === 'ER_NO_SUCH_TABLE') {
            try {
                await pool.execute(`
                    CREATE TABLE IF NOT EXISTS users (
                        id INT AUTO_INCREMENT PRIMARY KEY,
                        name VARCHAR(255) NOT NULL,
                        email VARCHAR(255) UNIQUE NOT NULL,
                        password VARCHAR(255) NOT NULL,
                        user_type ENUM('student', 'lecturer', 'principal_lecturer', 'program_leader') NOT NULL,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    )
                `);
                console.log('Created users table');
                // Retry seeding
                await seedUsers();
            } catch (createError) {
                console.error('Error creating users table:', createError);
            }
        }
    }
}

// Start server
const PORT = process.env.PORT || 5000;
if (require.main === module) {
    createDatabaseIfNotExists().then(() => {
        pool = mysql.createPool(dbConfig);
        return seedUsers();
    }).then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);

            // Fix localhost URL output for Windows with IPv6 localhost issue
            let host = 'localhost';
            if (os.platform() === 'win32') {
                host = '127.0.0.1';
            }

            console.log(`API Health: http://${host}:${PORT}/api/health`);
        });
    }).catch(err => {
        console.error('Failed to start server:', err);
    });
}

module.exports = app;
