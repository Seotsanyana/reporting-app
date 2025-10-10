const request = require('supertest');
const app = require('../server');

// Helper function to get authentication token
const getAuthToken = async (email, password, userType) => {
    const response = await request(app)
        .post('/api/auth/login')
        .send({ email, password, userType });

    return response.body.token;
};

describe('Reports API', () => {
    let lecturerToken;
    let principalToken;

    beforeAll(async () => {
        // Get tokens for testing
        lecturerToken = await getAuthToken('lecturer@luct.com', 'Lecturer123', 'lecturer');
        principalToken = await getAuthToken('principallecturer@luct.com', 'Principallecturer123', 'principal_lecturer');
    });

    describe('POST /api/reports', () => {
        it('should submit a report successfully', async () => {
            const reportData = {
                facultyName: 'Faculty of Computing',
                className: 'CS101',
                weekOfReporting: 'Week 1',
                dateOfLecture: '2024-01-15',
                courseName: 'Introduction to Programming',
                courseCode: 'CS101',
                actualStudentsPresent: 25,
                totalRegisteredStudents: 30,
                venue: 'Room 101',
                scheduledTime: '10:00:00',
                topicTaught: 'Variables and Data Types',
                learningOutcomes: 'Students will understand basic programming concepts',
                recommendations: 'More practice exercises needed'
            };

            const response = await request(app)
                .post('/api/reports')
                .set('Authorization', `Bearer ${lecturerToken}`)
                .send(reportData);

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('message', 'Report submitted successfully');
            expect(response.body).toHaveProperty('reportId');
        });

        it('should return 401 without authentication', async () => {
            const response = await request(app)
                .post('/api/reports')
                .send({});

            expect(response.status).toBe(401);
        });
    });

    describe('GET /api/reports/lecturer', () => {
        it('should get reports for lecturer', async () => {
            const response = await request(app)
                .get('/api/reports/lecturer')
                .set('Authorization', `Bearer ${lecturerToken}`);

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
        });
    });

    describe('GET /api/reports/principal', () => {
        it('should get all reports for principal lecturer', async () => {
            const response = await request(app)
                .get('/api/reports/principal')
                .set('Authorization', `Bearer ${principalToken}`);

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
        });
    });

    describe('PUT /api/reports/:id/feedback', () => {
        it('should add feedback to report', async () => {
            // First create a report to get an ID
            const reportData = {
                facultyName: 'Faculty of Computing',
                className: 'CS102',
                weekOfReporting: 'Week 2',
                dateOfLecture: '2024-01-16',
                courseName: 'Data Structures',
                courseCode: 'CS102',
                actualStudentsPresent: 28,
                totalRegisteredStudents: 32,
                venue: 'Room 102',
                scheduledTime: '11:00:00',
                topicTaught: 'Arrays and Linked Lists',
                learningOutcomes: 'Students will understand data structures',
                recommendations: 'Include more examples'
            };

            const createResponse = await request(app)
                .post('/api/reports')
                .set('Authorization', `Bearer ${lecturerToken}`)
                .send(reportData);

            expect(createResponse.status).toBe(200);
            expect(createResponse.body).toHaveProperty('reportId');

            const reportId = createResponse.body.reportId;

            // Now add feedback
            const feedbackResponse = await request(app)
                .put(`/api/reports/${reportId}/feedback`)
                .set('Authorization', `Bearer ${principalToken}`)
                .send({ feedback: 'Good report, well structured.' });

            expect(feedbackResponse.status).toBe(200);
            expect(feedbackResponse.body).toHaveProperty('message', 'Feedback added successfully');
        });
    });
});
