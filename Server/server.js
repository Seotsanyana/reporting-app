
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const XLSX = require('xlsx');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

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
        const { courseId, lecturerId, rating, comments } = req.body;

        const query = `
            INSERT INTO ratings (course_id, lecturer_id, student_id, rating, comments)
            VALUES (?, ?, ?, ?, ?)
        `;

        await executeQuery(query, [courseId, lecturerId, req.user.id, rating, comments]);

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
            WHERE email IN ('lecturer@luct.com', 'student@luct.com', 'programleader@luct.com', 'principallecturer@luct.com')
            ORDER BY email
        `;
        const users = await executeQuery(query);
        res.json(users);
    } catch (error) {
        console.error('Error fetching user emails:', error);
        res.status(500).json({ error: 'Failed to fetch user emails' });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        message: 'LUCT Reporting System API is running',
        timestamp: new Date().toISOString()
    });
});

const os = require('os');

// Start server
const PORT = process.env.PORT || 5000;
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);

        // Fix localhost URL output for Windows with IPv6 localhost issue
        let host = 'localhost';
        if (os.platform() === 'win32') {
            host = '127.0.0.1';
        }

        console.log(`API Health: http://${host}:${PORT}/api/health`);
    });
}

module.exports = app;
