
import React, { useState, useEffect } from 'react';
import { coursesAPI } from './services/api';

const ProgramLeaderDashboard = ({ user, onLogout }) => {
    const [activeTab, setActiveTab] = useState('courses');
    const [courseForm, setCourseForm] = useState({
        name: '',
        code: '',
        credits: '',
        stream: '',
        assignedLecturer: ''
    });
    const [courses, setCourses] = useState([]);
    const [reports, setReports] = useState([]);
    const [ratings, setRatings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchCourses();
        fetchReports();
        fetchRatings();
    }, []);

    const fetchCourses = async () => {
        try {
            const data = await coursesAPI.getCourses();
            setCourses(data);
        } catch (error) {
            console.error('Failed to fetch courses:', error);
        }
    };

    const fetchReports = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/reports', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            if (response.ok) {
                const data = await response.json();
                setReports(data);
            }
        } catch (error) {
            console.error('Failed to fetch reports:', error);
        }
    };

    const fetchRatings = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/ratings', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            if (response.ok) {
                const data = await response.json();
                setRatings(data);
            }
        } catch (error) {
            console.error('Failed to fetch ratings:', error);
        }
    };

    const handleAddCourse = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await coursesAPI.addCourse(courseForm);
            setCourseForm({ name: '', code: '', credits: '', stream: '', assignedLecturer: '' });
            fetchCourses(); // Refresh the list
        } catch (error) {
            console.error('Failed to add course:', error);
            setError('Failed to add course. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleExportCourses = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/export/courses', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'courses.xlsx';
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            } else {
                alert('Failed to export courses');
            }
        } catch (error) {
            console.error('Export error:', error);
            alert('Failed to export courses');
        }
    };

    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <h1>Program Leader Dashboard</h1>
                <div>
                    <span>Welcome, {user.name}</span>
                    <button onClick={onLogout} className="btn btn-secondary">Logout</button>
                </div>
            </header>

            <nav className="dashboard-nav">
                <button onClick={() => setActiveTab('courses')}>Courses</button>
                <button onClick={() => setActiveTab('reports')}>Reports</button>
                <button onClick={() => setActiveTab('monitoring')}>Monitoring</button>
                <button onClick={() => setActiveTab('classes')}>Classes</button>
                <button onClick={() => setActiveTab('lectures')}>Lectures</button>
                <button onClick={() => setActiveTab('rating')}>Rating</button>
            </nav>

            <div className="dashboard-content">
                {activeTab === 'courses' && (
                    <div className="courses-section">
                        <h3>Manage Courses</h3>

                        <div className="form-section">
                            <h4>Add New Course</h4>
                            <form onSubmit={handleAddCourse} className="course-form">
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Course Name:</label>
                                        <input
                                            type="text"
                                            value={courseForm.name}
                                            onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Course Code:</label>
                                        <input
                                            type="text"
                                            value={courseForm.code}
                                            onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Credits:</label>
                                        <input
                                            type="number"
                                            value={courseForm.credits}
                                            onChange={(e) => setCourseForm({ ...courseForm, credits: e.target.value })}
                                            max="5"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Stream:</label>
                                        <select
                                            value={courseForm.stream}
                                            onChange={(e) => setCourseForm({ ...courseForm, stream: e.target.value })}
                                            required
                                        >
                                            <option value="">Select Stream</option>
                                            <option value="Computer Science">Computer Science</option>
                                            <option value="Information Technology">Information Technology</option>
                                            <option value="Software Engineering">Software Engineering</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Assign Lecturer:</label>
                                    <input
                                        type="text"
                                        value={courseForm.assignedLecturer}
                                        onChange={(e) => setCourseForm({ ...courseForm, assignedLecturer: e.target.value })}
                                        placeholder="Enter lecturer name"
                                        required
                                    />
                                </div>

                                {error && <p className="error-message">{error}</p>}

                                <button type="submit" className="btn btn-primary" disabled={loading}>
                                    {loading ? 'Adding...' : 'Add Course'}
                                </button>
                            </form>
                        </div>

                        <div className="table-container">
                            <h4>Existing Courses</h4>
                            <button onClick={handleExportCourses} className="btn btn-success">Export Courses to Excel</button>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Code</th>
                                        <th>Credits</th>
                                        <th>Stream</th>
                                        <th>Lecturer</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {courses.map(course => (
                                        <tr key={course.id}>
                                            <td>{course.name}</td>
                                            <td>{course.code}</td>
                                            <td>{course.credits}</td>
                                            <td>{course.stream}</td>
                                            <td>{course.lecturer_name}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'reports' && (
                    <div className="reports-section">
                        <h3>Reports from Principal Lecturers</h3>
                        <div className="search-box">
                            <input type="text" placeholder="Search reports..." />
                            <button>Search</button>
                            <button className="btn btn-success">Export Excel</button>
                        </div>
                        <div className="reports-list">
                            {reports.length > 0 ? (
                                reports.map(report => (
                                    <div key={report.id} className="report-card">
                                        <div className="report-header">
                                            <h4>{report.course_name}</h4>
                                            <span className="status approved">Submitted</span>
                                        </div>
                                        <p><strong>Lecturer:</strong> {report.faculty_name}</p>
                                        <p><strong>Date:</strong> {report.date_of_lecture}</p>
                                        <p><strong>Attendance:</strong> {report.actual_students_present}/{report.total_registered_students}</p>
                                        <p><strong>Topic:</strong> {report.topic_taught}</p>
                                        <div className="feedback-section">
                                            <p><strong>Learning Outcomes:</strong> {report.learning_outcomes}</p>
                                            <p><strong>Recommendations:</strong> {report.recommendations || 'None'}</p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p>No reports available.</p>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'monitoring' && (
                    <div className="monitoring-section">
                        <h3>Overall Monitoring</h3>
                        {loading && <p>Loading data...</p>}
                        {error && <p className="error">{error}</p>}
                        <div className="monitoring-stats">
                            {reports.length > 0 ? (() => {
                                // Calculate overall attendance
                                const totalPresent = reports.reduce((sum, r) => sum + r.actual_students_present, 0);
                                const totalEnrolled = reports.reduce((sum, r) => sum + r.total_registered_students, 0);
                                const overallAttendance = totalEnrolled > 0 ? Math.round((totalPresent / totalEnrolled) * 100) : 0;

                                // Count low attendance classes (< 70%)
                                const lowAttendanceClasses = reports.filter(r => {
                                    const percentage = (r.actual_students_present / r.total_registered_students) * 100;
                                    return percentage < 70;
                                }).length;

                                // Average rating
                                const avgRating = ratings.length > 0 ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1) : 0;

                                return (
                                    <>
                                        <div className="stat-card">
                                            <h4>Overall Attendance</h4>
                                            <p className="stat-number">{overallAttendance}%</p>
                                            <p>Across all lectures</p>
                                        </div>
                                        <div className="stat-card">
                                            <h4>Low Attendance Classes</h4>
                                            <p className="stat-number">{lowAttendanceClasses}</p>
                                            <p>Classes with {"<"} 70% attendance</p>
                                        </div>
                                        <div className="stat-card">
                                            <h4>Average Rating</h4>
                                            <p className="stat-number">{avgRating}/5</p>
                                            <p>From student feedback</p>
                                        </div>
                                    </>
                                );
                            })() : (
                                <>
                                    <div className="stat-card">
                                        <h4>Overall Attendance</h4>
                                        <p className="stat-number">0%</p>
                                        <p>No data available</p>
                                    </div>
                                    <div className="stat-card">
                                        <h4>Low Attendance Classes</h4>
                                        <p className="stat-number">0</p>
                                        <p>No data available</p>
                                    </div>
                                    <div className="stat-card">
                                        <h4>Average Rating</h4>
                                        <p className="stat-number">0/5</p>
                                        <p>No data available</p>
                                    </div>
                                </>
                            )}
                        </div>
                        <div className="recent-activity">
                            <h4>Recent Student Ratings</h4>
                            <div className="feedback-list">
                                {ratings.length > 0 ? (
                                    ratings.slice(0, 5).map((rating) => (
                                        <div key={rating.id} className="feedback-item">
                                            <div className="feedback-header">
                                                <span className="student-name">{rating.student_name || 'Anonymous'}</span>
                                                <span className="rating">{'★'.repeat(rating.rating)}{'☆'.repeat(5 - rating.rating)}</span>
                                                <span className="date">{new Date(rating.created_at).toLocaleDateString()}</span>
                                            </div>
                                            <p className="feedback-text">{rating.comments || 'No comments provided.'}</p>
                                        </div>
                                    ))
                                ) : (
                                    <p>No ratings available yet.</p>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'classes' && (
                    <div className="classes-section">
                        <h3>All Classes Overview</h3>
                        {loading && <p>Loading classes...</p>}
                        {error && <p className="error">{error}</p>}
                        <div className="classes-list">
                            {courses.length > 0 ? (
                                courses.map((course) => (
                                    <div key={course.id} className="class-item">
                                        <h4>{course.name}</h4>
                                        <p><strong>Course Code:</strong> {course.code}</p>
                                        <p><strong>Credits:</strong> {course.credits}</p>
                                        <p><strong>Stream:</strong> {course.stream}</p>
                                        <p><strong>Lecturer:</strong> {course.lecturer_name || 'Not assigned'}</p>
                                    </div>
                                ))
                            ) : (
                                !loading && <p>No classes available.</p>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'lectures' && (
                    <div className="lectures-section">
                        <h3>Lecture Reports Overview</h3>
                        {loading && <p>Loading lecture data...</p>}
                        {error && <p className="error">{error}</p>}
                        <div className="lectures-list">
                            {reports.length > 0 ? (
                                reports.map((report) => (
                                    <div key={report.id} className="lecture-item">
                                        <h4>{report.course_name}</h4>
                                        <p><strong>Lecturer:</strong> {report.faculty_name}</p>
                                        <p><strong>Date:</strong> {report.date_of_lecture}</p>
                                        <p><strong>Topic:</strong> {report.topic_taught}</p>
                                        <p><strong>Attendance:</strong> {report.actual_students_present}/{report.total_registered_students}</p>
                                        <p><strong>Venue:</strong> {report.venue}</p>
                                        <p><strong>Time:</strong> {report.scheduled_time}</p>
                                    </div>
                                ))
                            ) : (
                                !loading && <p>No lecture reports available.</p>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'rating' && (
                    <div className="rating-section">
                        <h3>Overall Student Ratings</h3>
                        {loading && <p>Loading ratings...</p>}
                        {error && <p className="error">{error}</p>}
                        <div className="rating-overview">
                            {ratings.length > 0 ? (() => {
                                // Calculate average ratings
                                const totalRatings = ratings.length;
                                const avgOverall = ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatings;
                                const avgTeaching = ratings.reduce((sum, r) => sum + (r.teaching_quality || r.rating), 0) / totalRatings;
                                const avgMaterial = ratings.reduce((sum, r) => sum + (r.course_material || r.rating), 0) / totalRatings;

                                const renderStars = (rating) => {
                                    const fullStars = Math.floor(rating);
                                    const hasHalfStar = rating % 1 >= 0.5;
                                    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
                                    return '★'.repeat(fullStars) + (hasHalfStar ? '☆' : '') + '☆'.repeat(emptyStars);
                                };

                                return (
                                    <>
                                        <div className="rating-card">
                                            <h4>Overall Rating</h4>
                                            <div className="rating-stars">
                                                <span className="stars">{renderStars(avgOverall)}</span>
                                                <span className="rating-number">{avgOverall.toFixed(1)}/5</span>
                                            </div>
                                            <p>Based on {totalRatings} student reviews</p>
                                        </div>
                                        <div className="rating-card">
                                            <h4>Teaching Quality</h4>
                                            <div className="rating-stars">
                                                <span className="stars">{renderStars(avgTeaching)}</span>
                                                <span className="rating-number">{avgTeaching.toFixed(1)}/5</span>
                                            </div>
                                        </div>
                                        <div className="rating-card">
                                            <h4>Course Material</h4>
                                            <div className="rating-stars">
                                                <span className="stars">{renderStars(avgMaterial)}</span>
                                                <span className="rating-number">{avgMaterial.toFixed(1)}/5</span>
                                            </div>
                                        </div>
                                    </>
                                );
                            })() : (
                                <>
                                    <div className="rating-card">
                                        <h4>Overall Rating</h4>
                                        <div className="rating-stars">
                                            <span className="stars">☆☆☆☆☆</span>
                                            <span className="rating-number">0.0/5</span>
                                        </div>
                                        <p>No ratings available</p>
                                    </div>
                                    <div className="rating-card">
                                        <h4>Teaching Quality</h4>
                                        <div className="rating-stars">
                                            <span className="stars">☆☆☆☆☆</span>
                                            <span className="rating-number">0.0/5</span>
                                        </div>
                                    </div>
                                    <div className="rating-card">
                                        <h4>Course Material</h4>
                                        <div className="rating-stars">
                                            <span className="stars">☆☆☆☆☆</span>
                                            <span className="rating-number">0.0/5</span>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                        <div className="recent-ratings">
                            <h4>Recent Student Feedback</h4>
                            <div className="feedback-list">
                                {ratings.length > 0 ? (
                                    ratings.slice(0, 5).map((rating) => {
                                        const renderStars = (rating) => {
                                            const fullStars = Math.floor(rating);
                                            const hasHalfStar = rating % 1 >= 0.5;
                                            const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
                                            return '★'.repeat(fullStars) + (hasHalfStar ? '☆' : '') + '☆'.repeat(emptyStars);
                                        };

                                        return (
                                            <div key={rating.id} className="feedback-item">
                                                <div className="feedback-header">
                                                    <span className="student-name">{rating.student_name || 'Anonymous'}</span>
                                                    <span className="rating">{renderStars(rating.rating)}</span>
                                                    <span className="date">{new Date(rating.created_at).toLocaleDateString()}</span>
                                                </div>
                                                <p className="feedback-text">{rating.comments || 'No feedback provided.'}</p>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <p>No feedback available yet.</p>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProgramLeaderDashboard;