# LUCT Reporting App - Testing & Debugging Checklist

## Overview

This comprehensive checklist covers testing and debugging procedures for the full-stack LUCT Reporting Application (Vite React frontend + Node.js Express backend + MySQL database).

## 1. Local Development Environment Setup

### Backend Setup Verification

- [ ] **Node.js Version Check**

  ```bash
  node --version  # Should be >= 16.0.0
  npm --version   # Should be >= 7.0.0
  ```

- [ ] **Backend Dependencies Installation**

  ```bash
  cd Server
  npm install
  ```

- [ ] **Environment Variables Setup**
  - Verify `.env` file exists in Server/ directory
  - Required variables:

    ```env
    DB_HOST=localhost
    DB_USER=root
    DB_PASSWORD=
    DB_NAME=luct_reporting
    DB_PORT=3306
    JWT_SECRET=your_jwt_secret_here
    PORT=5000
    CORS_ORIGIN=http://localhost:5173
    ```

- [ ] **MySQL Database Setup**

  ```bash
  # Ensure MySQL service is running
  # Windows: services.msc -> MySQL -> Start
  # Linux/Mac: sudo systemctl start mysql

  # Create database
  mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS luct_reporting;"
  ```

- [ ] **Database Migrations**

  ```bash
  cd Server
  npm run migrate
  ```

- [ ] **Seed Data Generation**

  ```bash
  cd Server
  npm run seed
  ```

- [ ] **Backend Server Start**

  ```bash
  cd Server
  npm run dev  # Development mode with nodemon
  # Should see: "Server running on port 5000"
  ```

### Frontend Setup Verification

- [ ] **Frontend Dependencies Installation**

  ```bash
  cd luct-reporting-app
  npm install
  ```

- [ ] **Frontend Environment Variables**
  - Verify `VITE_API_BASE_URL` in `.env` or environment

  ```env
  VITE_API_BASE_URL=http://localhost:5000/api
  ```

- [ ] **Frontend Development Server**

  ```bash
  cd luct-reporting-app
  npm run dev
  # Should start on http://localhost:5173
  ```

## 2. API Endpoint Testing

### Health Check

- [ ] **API Health Endpoint**

  ```bash
  curl -X GET http://localhost:5000/api/health
  # Expected: {"message":"LUCT Reporting System API is running","timestamp":"..."}
  ```

### Authentication Testing

- [ ] **User Emails Fetch**

  ```bash
  curl -X GET http://localhost:5000/api/users/emails
  # Should return array of user emails and types
  ```

- [ ] **Login Test - Lecturer**

  ```bash
  curl -X POST http://localhost:5000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{
      "email": "lecturer@luct.com",
      "password": "password",
      "userType": "lecturer"
    }'
  # Should return token and user data
  ```

- [ ] **Login Test - Student**

  ```bash
  curl -X POST http://localhost:5000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{
      "email": "student@luct.com",
      "password": "password",
      "userType": "student"
    }'
  ```

- [ ] **Login Test - Program Leader**

  ```bash
  curl -X POST http://localhost:5000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{
      "email": "programleader@luct.com",
      "password": "password",
      "userType": "program_leader"
    }'
  ```

### Reports API Testing

- [ ] **Submit Report (Authenticated)**

  ```bash
  # First get token from login, then:
  curl -X POST http://localhost:5000/api/reports \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer YOUR_TOKEN_HERE" \
    -d '{
      "facultyName": "Computer Science",
      "className": "CS101",
      "weekOfReporting": "Week 1",
      "dateOfLecture": "2024-01-15",
      "courseName": "Introduction to Programming",
      "courseCode": "CS101",
      "actualStudentsPresent": 25,
      "totalRegisteredStudents": 30,
      "venue": "Room 101",
      "scheduledTime": "09:00-10:00",
      "topicTaught": "Variables and Data Types",
      "learningOutcomes": "Students will understand basic data types",
      "recommendations": "More practice exercises needed"
    }'
  ```

- [ ] **Get Lecturer Reports**

  ```bash
  curl -X GET http://localhost:5000/api/reports/lecturer \
    -H "Authorization: Bearer YOUR_TOKEN_HERE"
  ```

- [ ] **Get All Reports (Program Leader)**

  ```bash
  curl -X GET http://localhost:5000/api/reports \
    -H "Authorization: Bearer YOUR_TOKEN_HERE"
  ```

### Courses API Testing

- [ ] **Get Courses**

  ```bash
  curl -X GET http://localhost:5000/api/courses \
    -H "Authorization: Bearer YOUR_TOKEN_HERE"
  ```

- [ ] **Add Course (Program Leader)**

  ```bash
  curl -X POST http://localhost:5000/api/courses \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer YOUR_TOKEN_HERE" \
    -d '{
      "name": "Advanced Algorithms",
      "code": "CS301",
      "credits": 3,
      "stream": "Computer Science",
      "assignedLecturer": 1
    }'
  ```

### Items CRUD Testing

- [ ] **Get All Items**

  ```bash
  curl -X GET http://localhost:5000/api/items \
    -H "Authorization: Bearer YOUR_TOKEN_HERE"
  ```

- [ ] **Create Item**

  ```bash
  curl -X POST http://localhost:5000/api/items \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer YOUR_TOKEN_HERE" \
    -d '{
      "name": "Test Item",
      "description": "A test item for CRUD operations",
      "price": 29.99
    }'
  ```

- [ ] **Update Item**

  ```bash
  curl -X PUT http://localhost:5000/api/items/1 \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer YOUR_TOKEN_HERE" \
    -d '{
      "name": "Updated Test Item",
      "description": "Updated description",
      "price": 39.99
    }'
  ```

- [ ] **Delete Item**

  ```bash
  curl -X DELETE http://localhost:5000/api/items/1 \
    -H "Authorization: Bearer YOUR_TOKEN_HERE"
  ```

### Search API Testing

- [ ] **Search Reports**

  ```bash
  curl -X GET "http://localhost:5000/api/search/reports?query=programming" \
    -H "Authorization: Bearer YOUR_TOKEN_HERE"
  ```

- [ ] **Search Courses**

  ```bash
  curl -X GET "http://localhost:5000/api/search/courses?query=computer" \
    -H "Authorization: Bearer YOUR_TOKEN_HERE"
  ```

## 3. Database Connection & Query Testing

### MySQL Connection Test

- [ ] **Direct MySQL Connection**

  ```bash
  mysql -u root -p -e "USE luct_reporting; SHOW TABLES;"
  # Should show: users, courses, lecture_reports, ratings, items
  ```

- [ ] **Test User Data**

  ```bash
  mysql -u root -p -e "USE luct_reporting; SELECT id, name, email, user_type FROM users;"
  ```

- [ ] **Test Course Data**

  ```bash
  mysql -u root -p -e "USE luct_reporting; SELECT id, name, code, stream FROM courses;"
  ```

- [ ] **Test Report Data**

  ```bash
  mysql -u root -p -e "USE luct_reporting; SELECT id, course_name, lecturer_name, status FROM lecture_reports LIMIT 5;"
  ```

### Database Performance Queries

- [ ] **Count Records in Each Table**

  ```sql
  SELECT 'users' as table_name, COUNT(*) as count FROM users
  UNION ALL
  SELECT 'courses', COUNT(*) FROM courses
  UNION ALL
  SELECT 'lecture_reports', COUNT(*) FROM lecture_reports
  UNION ALL
  SELECT 'ratings', COUNT(*) FROM ratings
  UNION ALL
  SELECT 'items', COUNT(*) FROM items;
  ```

- [ ] **Check Foreign Key Constraints**

  ```sql
  SELECT
    TABLE_NAME,
    COLUMN_NAME,
    CONSTRAINT_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME
  FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
  WHERE REFERENCED_TABLE_SCHEMA = 'luct_reporting';
  ```

## 4. Frontend-Backend Integration Testing

### Browser Console Testing

- [ ] **Open Browser Developer Tools**
  - F12 or Ctrl+Shift+I (Chrome/Firefox)
  - Check Console tab for errors

- [ ] **Network Tab Analysis**
  - Check API calls in Network tab
  - Verify status codes (200, 401, 403, etc.)
  - Check response times

### Authentication Flow Testing

- [ ] **Login Flow**
  1. Navigate to login page
  2. Enter credentials (<lecturer@luct.com> / password)
  3. Check localStorage for token
  4. Verify redirect to dashboard

- [ ] **Token Persistence**
  1. Refresh page
  2. Check if user stays logged in
  3. Check token in localStorage

- [ ] **Logout Flow**
  1. Click logout
  2. Verify token removed from localStorage
  3. Verify redirect to login

### Component Testing

- [ ] **Dashboard Loading**
  - Check for API calls on dashboard load
  - Verify data rendering
  - Check error boundaries

- [ ] **Form Submissions**
  - Test report submission form
  - Test course creation form
  - Verify success/error messages

## 5. Automated Testing

### Backend Tests

- [ ] **Run Jest Tests**

  ```bash
  cd Server
  npm test
  # Should pass all authentication and API tests
  ```

- [ ] **Test Coverage**

  ```bash
  cd Server
  npm run test -- --coverage
  # Check coverage reports in coverage/ directory
  ```

### Frontend Tests

- [ ] **Run Vitest Tests**

  ```bash
  cd luct-reporting-app
  npm run test
  ```

- [ ] **Component Tests**

  ```bash
  cd luct-reporting-app
  npm run test:run
  ```

- [ ] **UI Tests**

  ```bash
  cd luct-reporting-app
  npm run test:ui
  ```

## 6. Error Handling & Debugging

### Common Error Scenarios

- [ ] **401 Unauthorized**
  - Check token expiration
  - Verify token format
  - Test token refresh logic

- [ ] **403 Forbidden**
  - Check user permissions
  - Verify user type restrictions

- [ ] **404 Not Found**
  - Check API endpoint URLs
  - Verify route parameters

- [ ] **500 Server Error**
  - Check server logs
  - Verify database connection
  - Check environment variables

### CORS Issues

- [ ] **CORS Headers Check**

  ```bash
  curl -I -X OPTIONS http://localhost:5000/api/health \
    -H "Origin: http://localhost:5173" \
    -H "Access-Control-Request-Method: GET"
  # Should see Access-Control-Allow-Origin header
  ```

### Network Issues

- [ ] **Connection Refused**
  - Check if backend server is running
  - Verify port configuration
  - Check firewall settings

- [ ] **Timeout Errors**
  - Check database connection pool
  - Verify long-running queries
  - Check network latency

## 7. Performance Monitoring

### API Response Times

- [ ] **Health Check Response Time**

  ```bash
  time curl -X GET http://localhost:5000/api/health
  # Should be < 100ms
  ```

- [ ] **Database Query Performance**

  ```sql
  -- Check slow queries
  SELECT sql_text, exec_count, avg_timer_wait/1000000000 as avg_time_sec
  FROM performance_schema.events_statements_summary_by_digest
  ORDER BY avg_timer_wait DESC LIMIT 10;
  ```

### Memory Usage

- [ ] **Node.js Memory Check**

  ```bash
  # In another terminal while server is running
  ps aux | grep node
  # Check memory usage
  ```

### Database Connection Pool

- [ ] **Connection Pool Status**

  ```sql
  SHOW PROCESSLIST;
  -- Should not have too many sleeping connections
  ```

## 8. Deployment Verification

### Backend Deployment (Render)

- [ ] **Environment Variables**
  - DB_HOST, DB_USER, DB_PASSWORD, DB_NAME
  - JWT_SECRET
  - CORS_ORIGIN (production URL)

- [ ] **Database Migration**

  ```bash
  # In Render shell or via API
  npm run migrate
  npm run seed
  ```

- [ ] **Health Check**

  ```bash
  curl -X GET https://your-render-app-url.onrender.com/api/health
  ```

### Frontend Deployment (Surge)

- [ ] **Build Process**

  ```bash
  cd luct-reporting-app
  npm run build
  # Check dist/ directory created
  ```

- [ ] **Environment Variables**
  - VITE_API_BASE_URL should point to production backend

- [ ] **Deployment**

  ```bash
  npm run surge:deploy
  # Should deploy to luct-reporting-app.surge.sh
  ```

- [ ] **Post-Deployment Testing**
  - Test login flow
  - Test API calls
  - Check console for errors

## 9. Common Issues & Solutions

### Database Issues

- [ ] **Connection Failed**
  - Check MySQL service status
  - Verify credentials in .env
  - Check network connectivity

- [ ] **Migration Errors**
  - Check SQL syntax in migration files
  - Verify table dependencies
  - Check foreign key constraints

### Authentication Issues

- [ ] **Token Expired**
  - Implement token refresh logic
  - Check JWT_SECRET consistency
  - Verify token storage

### CORS Issues

- [ ] **Blocked Requests**
  - Check CORS_ORIGIN in backend
  - Verify frontend URL in allowed origins
  - Check preflight OPTIONS requests

### Performance Issues

- [ ] **Slow API Responses**
  - Check database indexes
  - Optimize queries
  - Implement caching if needed

### Build Issues

- [ ] **Frontend Build Fails**
  - Check Node.js version
  - Clear node_modules and reinstall
  - Check for TypeScript/ESLint errors

## 10. Monitoring & Logging

### Server Logs

- [ ] **Console Logging**
  - Check server startup logs
  - Monitor API request logs
  - Watch for error messages

### Database Logs

- [ ] **MySQL Error Log**

  ```bash
  # Linux
  sudo tail -f /var/log/mysql/error.log
  # Windows: Check MySQL data directory
  ```

### Application Monitoring

- [ ] **API Response Monitoring**
  - Track response times
  - Monitor error rates
  - Check success rates

## Checklist Completion

- [ ] All local setup steps completed
- [ ] All API endpoints tested successfully
- [ ] Database connections verified
- [ ] Frontend-backend integration working
- [ ] Authentication flow tested
- [ ] Automated tests passing
- [ ] Error scenarios handled
- [ ] Performance metrics checked
- [ ] Deployment verified
- [ ] Common issues documented

## Quick Reference Commands

```bash
# Start full stack locally
cd Server && npm run dev &
cd luct-reporting-app && npm run dev

# Run all tests
cd Server && npm test
cd luct-reporting-app && npm run test:run

# Check database
mysql -u root -p -e "USE luct_reporting; SHOW TABLES;"

# Health check
curl http://localhost:5000/api/health

# Deploy frontend
cd luct-reporting-app && npm run surge:deploy
```

## Notes

- Update environment variables for production deployment
- Regularly backup database before migrations
- Monitor server logs for errors
- Keep dependencies updated
- Test thoroughly before production deployment
