
import React, { useState, useEffect } from 'react';
import { coursesAPI } from './services/api';

const ProgramLeaderDashboard = ({ user, onLogout }) => {
    const [activeTab, setActiveTab] = useState('courses');
    const [searchTerm, setSearchTerm] = useState('');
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
    const [lecturers, setLecturers] = useState([]);
    const [classes, setClasses] = useState([]);
    const [monitoringData, setMonitoringData] = useState({ reports: [], ratings: [], courses: [] });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [showModal, setShowModal] = useState(false);

    // Get token from localStorage
    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        setLoading(true);
        try {
            await Promise.all([
                fetchCourses(),
                fetchReports(),
                fetchRatings(),
                fetchLecturers(),
                fetchClasses(),
                fetchMonitoringData()
            ]);
        } catch (error) {
            console.error('Failed to fetch data:', error);
            setError('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const fetchCourses = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/courses', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            if (response.ok) {
                const data = await response.json();
                setCourses(data);
            }
        } catch (error) {
            console.error('Failed to fetch courses:', error);
        }
    };

    const fetchReports = async () => {
        try {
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

    const fetchLecturers = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/lecturers', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            if (response.ok) {
                const data = await response.json();
                setLecturers(data);
            }
        } catch (error) {
            console.error('Failed to fetch lecturers:', error);
        }
    };

    const fetchClasses = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/classes', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            if (response.ok) {
                const data = await response.json();
                setClasses(data);
            }
        } catch (error) {
            console.error('Failed to fetch classes:', error);
        }
    };

    const fetchMonitoringData = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/monitoring', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            if (response.ok) {
                const data = await response.json();
                setMonitoringData(data);
            }
        } catch (error) {
            console.error('Failed to fetch monitoring data:', error);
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
            fetchMonitoringData(); // Update monitoring data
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
                    'Authorization': `Bearer ${token}`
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

    const handleExportReports = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/export/reports', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'lecture_reports.xlsx';
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            } else {
                alert('Failed to export reports');
            }
        } catch (error) {
            console.error('Export error:', error);
            alert('Failed to export reports');
        }
    };

    const handleViewCourse = (course) => {
        setSelectedCourse(course);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedCourse(null);
    };

    // Filter courses based on search term
    const filteredCourses = courses.filter(course =>
        course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.stream.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Filter reports based on search term
    const filteredReports = reports.filter(report =>
        report.course_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.lecturer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.topic_taught.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Filter classes based on search term
    const filteredClasses = classes.filter(cls =>
        cls.course_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cls.lecturer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cls.class_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Filter lecturers based on search term
    const filteredLecturers = lecturers.filter(lecturer =>
        lecturer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lecturer.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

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
                <button onClick={() => setActiveTab('lecturers')}>Lecturers</button>
                <button onClick={() => setActiveTab('rating')}>Rating</button>
            </nav>

            <div className="dashboard-content">
                {loading && <div className="loading">Loading dashboard data...</div>}
                {error && <div className="error-message">{error}</div>}

                {activeTab === 'courses' && (
                    <div className="courses-section">
                        <h3>Manage Courses</h3>
                        <div className="search-section">
                            <input
                                type="text"
                                placeholder="Search courses by name, code, or stream..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="search-input"
                            />
                        </div>

                        <div className="form-section">
                            <h4 style={{ color: 'black', fontWeight: 'bold' }}>Add New Course</h4>
                            <form onSubmit={handleAddCourse} className="course-form">
                                <div className="form-row">
                                    <div className="form-group">
                                        <label style={{ color: 'black', display: 'block', marginBottom: '0.5rem' }}>Course Name:</label>
                                        <input
                                            type="text"
                                            value={courseForm.name}
                                            onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                                            style={{ color: 'black', backgroundColor: 'white', border: '1px solid #ccc', padding: '0.5rem', width: '100%', display: 'block' }}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label style={{ color: 'black', display: 'block', marginBottom: '0.5rem' }}>Course Code:</label>
                                        <input
                                            type="text"
                                            value={courseForm.code}
                                            onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                                            style={{ color: 'black', backgroundColor: 'white', border: '1px solid #ccc', padding: '0.5rem', width: '100%', display: 'block' }}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label style={{ color: 'black', display: 'block', marginBottom: '0.5rem' }}>Credits:</label>
                                        <input
                                            type="number"
                                            value={courseForm.credits}
                                            onChange={(e) => setCourseForm({ ...courseForm, credits: e.target.value })}
                                            max="5"
                                            style={{ color: 'black', backgroundColor: 'white', border: '1px solid #ccc', padding: '0.5rem', width: '100%', display: 'block' }}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label style={{ color: 'black', display: 'block', marginBottom: '0.5rem' }}>Stream:</label>
                                        <select
                                            value={courseForm.stream}
                                            onChange={(e) => setCourseForm({ ...courseForm, stream: e.target.value })}
                                            style={{ color: 'black', backgroundColor: 'white', border: '1px solid #ccc', padding: '0.5rem', width: '100%', display: 'block' }}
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
                                    <label style={{ color: 'black', display: 'block', marginBottom: '0.5rem' }}>Assign Lecturer:</label>
                                    <input
                                        type="text"
                                        value={courseForm.assignedLecturer}
                                        onChange={(e) => setCourseForm({ ...courseForm, assignedLecturer: e.target.value })}
                                        placeholder="Enter lecturer name"
                                        style={{ color: 'black', backgroundColor: 'white', border: '1px solid #ccc', padding: '0.5rem', width: '100%', display: 'block' }}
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
                            <div className="table-header">
                                <h4>Existing Courses ({filteredCourses.length})</h4>
                                <button onClick={handleExportCourses} className="btn btn-success">Export Courses to Excel</button>
                            </div>
                            <div className="table-wrapper">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Code</th>
                                            <th>Credits</th>
                                            <th>Stream</th>
                                            <th>Lecturer</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredCourses.length > 0 ? (
                                            filteredCourses.map(course => (
                                                <tr key={course.id} className="table-row-hover">
                                                    <td>{course.name}</td>
                                                    <td>{course.code}</td>
                                                    <td>{course.credits}</td>
                                                    <td>{course.stream}</td>
                                                    <td>{course.lecturer_name || 'Not assigned'}</td>
                                                    <td>
                                                        <button onClick={() => handleViewCourse(course)} className="btn btn-info btn-sm">View</button>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6" className="no-data">No courses found matching the search criteria.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {showModal && selectedCourse && (
                            <div className="modal-overlay">
                                <div className="modal">
                                    <div className="modal-header">
                                        <h3>Course Details: {selectedCourse.name}</h3>
                                        <button onClick={closeModal} className="close-btn">&times;</button>
                                    </div>
                                    <div className="modal-body">
                                        <p><strong>Code:</strong> {selectedCourse.code}</p>
                                        <p><strong>Credits:</strong> {selectedCourse.credits}</p>
                                        <p><strong>Stream:</strong> {selectedCourse.stream}</p>
                                        <p><strong>Lecturer:</strong> {selectedCourse.lecturer_name || 'Not assigned'}</p>
                                        <p><strong>Created:</strong> {new Date(selectedCourse.created_at).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'reports' && (
                    <div className="reports-section">
                        <h3>All Lecture Reports</h3>
                        <div className="search-section">
                            <input
                                type="text"
                                placeholder="Search reports by course, lecturer, or topic..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="search-input"
                            />
                            <button onClick={handleExportReports} className="btn btn-success">Export Reports to Excel</button>
                        </div>

                        <div className="reports-stats">
                            <div className="stat-card">
                                <h4>Total Reports</h4>
                                <p className="stat-number">{filteredReports.length}</p>
                            </div>
                            <div className="stat-card">
                                <h4>This Week</h4>
                                <p className="stat-number">
                                    {filteredReports.filter(r => {
                                        const reportDate = new Date(r.created_at);
                                        const weekAgo = new Date();
                                        weekAgo.setDate(weekAgo.getDate() - 7);
                                        return reportDate >= weekAgo;
                                    }).length}
                                </p>
                            </div>
                            <div className="stat-card">
                                <h4>Pending Review</h4>
                                <p className="stat-number">
                                    {filteredReports.filter(r => r.status === 'pending').length}
                                </p>
                            </div>
                        </div>

                        <div className="reports-list">
                            {filteredReports.length > 0 ? (
                                filteredReports.map(report => (
                                    <div key={report.id} className="report-card">
                                        <div className="report-header">
                                            <h4>{report.course_name} ({report.course_code})</h4>
                                            <span className={`status ${report.status === 'reviewed' ? 'approved' : 'pending'}`}>
                                                {report.status === 'reviewed' ? 'Reviewed' : 'Pending'}
                                            </span>
                                        </div>
                                        <div className="report-details">
                                            <p><strong>Lecturer:</strong> {report.faculty_name}</p>
                                            <p><strong>Class:</strong> {report.class_name}</p>
                                            <p><strong>Date:</strong> {new Date(report.date_of_lecture).toLocaleDateString()}</p>
                                            <p><strong>Time:</strong> {report.scheduled_time}</p>
                                            <p><strong>Venue:</strong> {report.venue}</p>
                                            <p><strong>Attendance:</strong> {report.actual_students_present}/{report.total_registered_students}
                                                ({Math.round((report.actual_students_present / report.total_registered_students) * 100)}%)
                                            </p>
                                            <p><strong>Topic:</strong> {report.topic_taught}</p>
                                        </div>
                                        <div className="feedback-section">
                                            <p><strong>Learning Outcomes:</strong> {report.learning_outcomes}</p>
                                            <p><strong>Recommendations:</strong> {report.recommendations || 'None'}</p>
                                            {report.prl_feedback && (
                                                <p><strong>Principal Lecturer Feedback:</strong> {report.prl_feedback}</p>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="no-data">No reports found matching the search criteria.</p>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'monitoring' && (
                    <div className="monitoring-section">
                        <h3>Overall Monitoring Dashboard</h3>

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
                                        <div className="stat-card">
                                            <h4>Total Courses</h4>
                                            <p className="stat-number">{courses.length}</p>
                                            <p>Active courses</p>
                                        </div>
                                        <div className="stat-card">
                                            <h4>Total Lecturers</h4>
                                            <p className="stat-number">{lecturers.length}</p>
                                            <p>Active lecturers</p>
                                        </div>
                                        <div className="stat-card">
                                            <h4>Total Reports</h4>
                                            <p className="stat-number">{reports.length}</p>
                                            <p>Lecture reports submitted</p>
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
                                    <div className="stat-card">
                                        <h4>Total Courses</h4>
                                        <p className="stat-number">{courses.length}</p>
                                        <p>Active courses</p>
                                    </div>
                                    <div className="stat-card">
                                        <h4>Total Lecturers</h4>
                                        <p className="stat-number">{lecturers.length}</p>
                                        <p>Active lecturers</p>
                                    </div>
                                    <div className="stat-card">
                                        <h4>Total Reports</h4>
                                        <p className="stat-number">{reports.length}</p>
                                        <p>Lecture reports submitted</p>
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="recent-activity">
                            <h4>Recent Activity Feed</h4>
                            <div className="activity-list">
                                {/* Recent Reports */}
                                {monitoringData.reports && monitoringData.reports.slice(0, 10).map((report) => (
                                    <div key={`report-${report.id}`} className="activity-item">
                                        <div className="activity-icon report-icon">R</div>
                                        <div className="activity-content">
                                            <p><strong>{report.faculty_name}</strong> submitted a report for <strong>{report.course_name}</strong></p>
                                            <span className="activity-time">{new Date(report.created_at).toLocaleString()}</span>
                                        </div>
                                    </div>
                                ))}

                                {/* Recent Ratings */}
                                {monitoringData.ratings && monitoringData.ratings.slice(0, 10).map((rating) => (
                                    <div key={`rating-${rating.id}`} className="activity-item">
                                        <div className="activity-icon rating-icon">S</div>
                                        <div className="activity-content">
                                            <p><strong>{rating.student_name}</strong> rated <strong>{rating.lecturer_name}</strong> ({rating.rating}/5)</p>
                                            <span className="activity-time">{new Date(rating.created_at).toLocaleString()}</span>
                                        </div>
                                    </div>
                                ))}

                                {/* Recent Courses */}
                                {monitoringData.courses && monitoringData.courses.slice(0, 5).map((course) => (
                                    <div key={`course-${course.id}`} className="activity-item">
                                        <div className="activity-icon course-icon">C</div>
                                        <div className="activity-content">
                                            <p>New course <strong>{course.name}</strong> was added</p>
                                            <span className="activity-time">{new Date(course.created_at).toLocaleString()}</span>
                                        </div>
                                    </div>
                                ))}

                                {(!monitoringData.reports || monitoringData.reports.length === 0) &&
                                    (!monitoringData.ratings || monitoringData.ratings.length === 0) &&
                                    (!monitoringData.courses || monitoringData.courses.length === 0) && (
                                        <p className="no-data">No recent activity to display.</p>
                                    )}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'classes' && (
                    <div className="classes-section">
                        <h3>All Classes Overview</h3>
                        <div className="search-section">
                            <input
                                type="text"
                                placeholder="Search classes by course, lecturer, or class name..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="search-input"
                            />
                        </div>

                        <div className="classes-stats">
                            <div className="stat-card">
                                <h4>Total Classes</h4>
                                <p className="stat-number">{filteredClasses.length}</p>
                            </div>
                            <div className="stat-card">
                                <h4>This Week</h4>
                                <p className="stat-number">
                                    {filteredClasses.filter(c => {
                                        const classDate = new Date(c.date_of_lecture);
                                        const weekAgo = new Date();
                                        weekAgo.setDate(weekAgo.getDate() - 7);
                                        return classDate >= weekAgo;
                                    }).length}
                                </p>
                            </div>
                            <div className="stat-card">
                                <h4>Low Attendance</h4>
                                <p className="stat-number">
                                    {filteredClasses.filter(c => {
                                        const percentage = (c.actual_students_present / c.total_registered_students) * 100;
                                        return percentage < 70;
                                    }).length}
                                </p>
                            </div>
                        </div>

                        <div className="classes-list">
                            {filteredClasses.length > 0 ? (
                                filteredClasses.map((cls) => (
                                    <div key={cls.id} className="class-item">
                                        <div className="class-header">
                                            <h4>{cls.course_name} ({cls.course_code})</h4>
                                            <span className={`attendance-badge ${(cls.actual_students_present / cls.total_registered_students) * 100 < 70 ? 'low' : 'good'
                                                }`}>
                                                {cls.actual_students_present}/{cls.total_registered_students}
                                            </span>
                                        </div>
                                        <div className="class-details">
                                            <p><strong>Class:</strong> {cls.class_name}</p>
                                            <p><strong>Lecturer:</strong> {cls.lecturer_name}</p>
                                            <p><strong>Date:</strong> {new Date(cls.date_of_lecture).toLocaleDateString()}</p>
                                            <p><strong>Time:</strong> {cls.scheduled_time}</p>
                                            <p><strong>Venue:</strong> {cls.venue}</p>
                                            <p><strong>Stream:</strong> {cls.stream}</p>
                                        </div>
                                        <div className="class-footer">
                                            <small>Added: {new Date(cls.created_at).toLocaleDateString()}</small>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="no-data">No classes found matching the search criteria.</p>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'lecturers' && (
                    <div className="lecturers-section">
                        <h3>Lecturers Overview</h3>
                        <div className="search-section">
                            <input
                                type="text"
                                placeholder="Search lecturers by name or email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="search-input"
                            />
                        </div>

                        <div className="lecturers-stats">
                            <div className="stat-card">
                                <h4>Total Lecturers</h4>
                                <p className="stat-number">{filteredLecturers.length}</p>
                            </div>
                            <div className="stat-card">
                                <h4>Active This Month</h4>
                                <p className="stat-number">
                                    {filteredLecturers.filter(l => l.last_report_date && new Date(l.last_report_date) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length}
                                </p>
                            </div>
                            <div className="stat-card">
                                <h4>Average Rating</h4>
                                <p className="stat-number">
                                    {filteredLecturers.length > 0 ?
                                        (filteredLecturers.reduce((sum, l) => sum + (l.avg_rating || 0), 0) / filteredLecturers.length).toFixed(1) : 0}/5
                                </p>
                            </div>
                        </div>

                        <div className="lecturers-list">
                            {filteredLecturers.length > 0 ? (
                                filteredLecturers.map((lecturer) => (
                                    <div key={lecturer.id} className="lecturer-item">
                                        <div className="lecturer-header">
                                            <h4>{lecturer.name}</h4>
                                            <div className="lecturer-rating">
                                                {'★'.repeat(Math.floor(lecturer.avg_rating || 0))}
                                                {'☆'.repeat(5 - Math.floor(lecturer.avg_rating || 0))}
                                                <span>({typeof lecturer.avg_rating === 'number' ? lecturer.avg_rating.toFixed(1) : 'N/A'})</span>
                                            </div>
                                        </div>
                                        <div className="lecturer-details">
                                            <p><strong>Email:</strong> {lecturer.email}</p>
                                            <p><strong>Courses Assigned:</strong> {lecturer.courses_count || 0}</p>
                                            <p><strong>Reports Submitted:</strong> {lecturer.reports_count || 0}</p>
                                            {lecturer.last_report_date && (
                                                <p><strong>Last Activity:</strong> {new Date(lecturer.last_report_date).toLocaleDateString()}</p>
                                            )}
                                        </div>
                                        <div className="lecturer-stats">
                                            <div className="stat-mini">
                                                <span className="stat-label">Courses</span>
                                                <span className="stat-value">{lecturer.courses_count || 0}</span>
                                            </div>
                                            <div className="stat-mini">
                                                <span className="stat-label">Reports</span>
                                                <span className="stat-value">{lecturer.reports_count || 0}</span>
                                            </div>
                                            <div className="stat-mini">
                                                <span className="stat-label">Rating</span>
                                                <span className="stat-value">{typeof lecturer.avg_rating === 'number' ? lecturer.avg_rating.toFixed(1) : 'N/A'}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="no-data">No lecturers found matching the search criteria.</p>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'rating' && (
                    <div className="rating-section">
                        <h3>Overall Student Ratings & Feedback</h3>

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
                                            <p>Average teaching quality score</p>
                                        </div>
                                        <div className="rating-card">
                                            <h4>Course Material</h4>
                                            <div className="rating-stars">
                                                <span className="stars">{renderStars(avgMaterial)}</span>
                                                <span className="rating-number">{avgMaterial.toFixed(1)}/5</span>
                                            </div>
                                            <p>Average course material rating</p>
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
                                        <p>No ratings available</p>
                                    </div>
                                    <div className="rating-card">
                                        <h4>Course Material</h4>
                                        <div className="rating-stars">
                                            <span className="stars">☆☆☆☆☆</span>
                                            <span className="rating-number">0.0/5</span>
                                        </div>
                                        <p>No ratings available</p>
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="recent-ratings">
                            <h4>Recent Student Feedback</h4>
                            <div className="feedback-list">
                                {ratings.length > 0 ? (
                                    ratings.slice(0, 10).map((rating) => {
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
                                                    <span className="course-name">{rating.course_name}</span>
                                                    <span className="rating">{renderStars(rating.rating)}</span>
                                                    <span className="date">{new Date(rating.created_at).toLocaleDateString()}</span>
                                                </div>
                                                <p className="feedback-text">{rating.comments || rating.feedback || 'No feedback provided.'}</p>
                                                <div className="rating-breakdown">
                                                    <small>Teaching: {rating.teaching_quality || rating.rating}/5 | Material: {rating.course_material || rating.rating}/5</small>
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <p className="no-data">No feedback available yet.</p>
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
