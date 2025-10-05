const request = require('supertest');
const app = require('../server');

describe('Health Check API', () => {
    describe('GET /api/health', () => {
        it('should return health status', async () => {
            const response = await request(app)
                .get('/api/health');

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('message', 'LUCT Reporting System API is running');
            expect(response.body).toHaveProperty('timestamp');
            expect(typeof response.body.timestamp).toBe('string');
        });
    });

    describe('GET /api/users/emails', () => {
        it('should return user emails for login dropdown', async () => {
            const response = await request(app)
                .get('/api/users/emails');

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);

            // Check that the response contains expected user types
            const userTypes = response.body.map(user => user.user_type);
            expect(userTypes).toEqual(expect.arrayContaining(['lecturer', 'student', 'program_leader', 'principal_lecturer']));
        });
    });
});
