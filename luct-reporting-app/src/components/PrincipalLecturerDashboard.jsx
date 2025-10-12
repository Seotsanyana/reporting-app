import React, { useState, useEffect } from 'react';

const PrincipalLecturerDashboard = ({ user, onLogout }) => {
    const [activeTab, setActiveTab] = useState('courses');
    const [searchTerm, setSearchTerm] = useState('');
    const [courses, setCourses] = useState([]);
    const [reports, setReports] = useState([]);
    const [ratings, setRatings] = useState([]);
    const [monitoringData, setMonitoringData] = useState([]);
    const [classes, setClasses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [feedbackText, setFeedbackText] = useState({});

    // Get token from localStorage
    const token = localStorage.getItem('token');
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

    // Fetch data on component mount
    useEffect(() => {
        const fetchData = async () => {
            if (!token || !currentUser.id) return;

            try {
                // Fetch all courses for principal
                const coursesResponse = await fetch('http://localhost:5000/api/courses?role=principal', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (coursesResponse.ok) {
                    const coursesData = await coursesResponse.json();
                    setCourses(coursesData);
                }

                // Fetch all reports for principal
                const reportsResponse = await fetch('http://localhost:5000/api/reports/principal', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (reportsResponse.ok) {
                    const reportsData = await reportsResponse.json();
                    setReports(reportsData);

                    // Calculate monitoring data from reports
                    const calculatedMonitoringData = reportsData.map(report => ({
                        id: report.id,
                        course: report.course_name,
                        lecturer: report.lecturer_name,
                        date: report.date_of_lecture,
                        attendance: `${report.actual_students_present}/${report.total_registered_students}`,
                        attendanceRate: Math.round((report.actual_students_present / report.total_registered_students) * 100)
                    }));
                    setMonitoringData(calculatedMonitoringData);
                }

                // Fetch all ratings for principal
                const ratingsResponse = await fetch('http://localhost:5000/api/ratings/principal', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (ratingsResponse.ok) {
                    const ratingsData = await ratingsResponse.json();
                    setRatings(ratingsData);
                }

                // Fetch classes data for principal
                const classesResponse = await fetch('http://localhost:5000/api/classes/principal', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (classesResponse.ok) {
                    const classesData = await classesResponse.json();
                    setClasses(classesData);
                }

            } catch (err) {
                console.error('Data fetching error:', err);
            }
        };

        fetchData();
    }, [token, currentUser.id]);




    // Monitoring content with stat cards and table
    const monitoringContent = (
        <div>
            <h3>Monitoring Overview</h3>
            <div className="stats-grid">
                <div className="stat-card">
                    <h4>Overall Attendance</h4>
                    <div className="stat-number">
                        {monitoringData.length > 0 ? Math.round(monitoringData.reduce((acc, item) => acc + (item.attendanceRate || 0), 0) / monitoringData.length) : 0}%
                    </div>
                    <p>Average attendance across all courses</p>
                </div>
                <div className="stat-card">
                    <h4>Low Attendance Alerts</h4>
                    <div className="stat-number">
                        {monitoringData.filter(item => (item.attendanceRate || 0) < 70).length}
                    </div>
                    <p>Courses with attendance below 70%</p>
                </div>
                <div className="stat-card">
                    <h4>Total Reports</h4>
                    <div className="stat-number">
                        {monitoringData.length}
                    </div>
                    <p>Monitoring records available</p>
                </div>
            </div>

            <h4>Recent Monitoring Records</h4>
            <div className="table-container">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Course</th>
                            <th>Lecturer</th>
                            <th>Date</th>
                            <th>Attendance</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {monitoringData.length > 0 ? monitoringData.slice(0, 10).map(record => (
                            <tr key={record.id}>
                                <td>{record.course}</td>
                                <td>{record.lecturer}</td>
                                <td>{record.date}</td>
                                <td>{record.attendance || 'N/A'}</td>
                                <td>
                                    <span className={`status ${record.attendanceRate >= 70 ? 'good' : 'low'}`}>
                                        {record.attendanceRate >= 70 ? 'Good' : 'Low'}
                                    </span>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="5">No monitoring data available.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );

    // Rating content with average rating cards and recent feedback
    const ratingContent = (
        <div>
            <h3>Rating Overview</h3>
            <div className="stats-grid">
                <div className="stat-card">
                    <h4>Average Rating</h4>
                    <div className="stat-number">
                        {ratings.length > 0 ? (ratings.reduce((acc, item) => acc + (item.rating || 0), 0) / ratings.length).toFixed(1) : 0}
                        <span className="stars">
                            {'★'.repeat(Math.round(ratings.length > 0 ? ratings.reduce((acc, item) => acc + (item.rating || 0), 0) / ratings.length : 0))}
                        </span>
                    </div>
                    <p>Overall lecturer rating</p>
                </div>
                <div className="stat-card">
                    <h4>Total Ratings</h4>
                    <div className="stat-number">
                        {ratings.length}
                    </div>
                    <p>Student feedback received</p>
                </div>
                <div className="stat-card">
                    <h4>High Ratings (4+)</h4>
                    <div className="stat-number">
                        {ratings.filter(item => (item.rating || 0) >= 4).length}
                    </div>
                    <p>Excellent performance ratings</p>
                </div>
            </div>

            <h4>Recent Feedback</h4>
            <div className="feedback-list">
                {ratings.length > 0 ? ratings.slice(0, 10).map(rating => (
                    <div key={rating.id} className="feedback-item">
                        <div className="feedback-header">
                            <span className="course-name">{rating.course}</span>
                            <span className="rating-stars">
                                {'★'.repeat(rating.rating || 0)}
                            </span>
                        </div>
                        <p className="feedback-text">{rating.feedback || 'No feedback provided.'}</p>
                        <small className="feedback-date">{rating.date}</small>
                    </div>
                )) : (
                    <p>No ratings available.</p>
                )}
            </div>
        </div>
    );

    // Classes content with table and filters
    const classesContent = (
        <div>
            <h3>Classes Overview</h3>
            <div className="search-box">
                <input type="text" placeholder="Search classes..." />
                <button>Search</button>
            </div>

            <div className="table-container">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Course</th>
                            <th>Lecturer</th>
                            <th>Schedule</th>
                            <th>Room</th>
                            <th>Students</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {classes.length > 0 ? classes.map(cls => (
                            <tr key={cls.id} className="class-row">
                                <td>{cls.course}</td>
                                <td>{cls.lecturer}</td>
                                <td>{cls.schedule}</td>
                                <td>{cls.room}</td>
                                <td>{cls.students}</td>
                                <td>
                                    <span className={`status ${cls.status?.toLowerCase() || 'active'}`}>
                                        {cls.status || 'Active'}
                                    </span>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="6">No classes available.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );

    // Filter courses based on search term
    const filteredCourses = courses.filter(course =>
        course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.stream.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Export to CSV functionality
    const handleExportExcel = () => {
        if (filteredCourses.length === 0) {
            alert('No courses to export.');
            return;
        }

        const csvContent = [
            ['Course Name', 'Course Code', 'Lecturer', 'Students', 'Stream'],
            ...filteredCourses.map(course => [
                course.name,
                course.code,
                course.lecturer,
                course.students,
                course.stream
            ])
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'courses.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Handle view course details
    const handleViewCourse = (course) => {
        setSelectedCourse(course);
        setShowModal(true);
    };

    // Close modal
    const closeModal = () => {
        setShowModal(false);
        setSelectedCourse(null);
    };

    // Handle submit feedback
    const handleSubmitFeedback = async (reportId) => {
        const text = feedbackText[reportId];
        if (!text || !text.trim()) {
            alert('Please enter feedback text.');
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/api/feedback', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    reportId,
                    lecturerId: currentUser.id,
                    feedbackText: text.trim()
                })
            });

            if (response.ok) {
                alert('Feedback submitted successfully.');
                setFeedbackText({ ...feedbackText, [reportId]: '' });
                // Optionally refetch reports to update status
            } else {
                alert('Failed to submit feedback.');
            }
        } catch (err) {
            console.error('Feedback submission error:', err);
            alert('Error submitting feedback.');
        }
    };

    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <h1>Principal Lecturer Dashboard</h1>
                <div>
                    <span>Welcome, {user?.name || 'Principal Lecturer'}</span>
                    <button onClick={onLogout} className="btn btn-secondary">Logout</button>
                </div>
            </header>

            <nav className="dashboard-nav">
                <button onClick={() => setActiveTab('courses')}>Courses</button>
                <button onClick={() => setActiveTab('reports')}>Reports</button>
                <button onClick={() => setActiveTab('monitoring')}>Monitoring</button>
                <button onClick={() => setActiveTab('rating')}>Rating</button>
                <button onClick={() => setActiveTab('classes')}>Classes</button>
            </nav>

            <div className="dashboard-content">
                {activeTab === 'courses' && (
                    <div className="courses-section">
                        <h3>All Registered Modules</h3>
                        <div className="search-box">
                            <input
                                type="text"
                                placeholder="Search courses..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <button>Search</button>
                            <button className="btn btn-success" onClick={handleExportExcel}>Export Excel</button>
                        </div>

                        <div className="table-container">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Course Name</th>
                                        <th>Course Code</th>
                                        <th>Lecturer</th>
                                        <th>Students</th>
                                        <th>Stream</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredCourses.map(course => (
                                        <tr key={course.id}>
                                            <td>{course.name}</td>
                                            <td>{course.code}</td>
                                            <td>{course.lecturer}</td>
                                            <td>{course.students}</td>
                                            <td>{course.stream}</td>
                                            <td>
                                                <button className="btn btn-sm btn-primary" onClick={() => handleViewCourse(course)}>View</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'reports' && (
                    <div className="reports-section">
                        <h3>Lecture Reports</h3>
                        <div className="search-box">
                            <input type="text" placeholder="Search reports..." />
                            <button>Search</button>
                        </div>

                        <div className="reports-list">
                            {reports.length > 0 ? reports.map(report => (
                                <div key={report.id} className="report-card">
                                    <div className="report-header">
                                        <h4>{report.course}</h4>
                                        <span className={`status ${report.status.toLowerCase().replace(' ', '-')}`}>
                                            {report.status}
                                        </span>
                                    </div>
                                    <p><strong>Lecturer:</strong> {report.lecturer}</p>
                                    <p><strong>Date:</strong> {report.date}</p>
                                    <p><strong>Attendance:</strong> {report.attendance}</p>
                                    <div className="feedback-section">
                                        <textarea
                                            placeholder="Add your feedback..."
                                            rows="3"
                                            value={feedbackText[report.id] || ''}
                                            onChange={(e) => setFeedbackText({ ...feedbackText, [report.id]: e.target.value })}
                                        />
                                        <button className="btn btn-primary" onClick={() => handleSubmitFeedback(report.id)}>Submit Feedback</button>
                                    </div>
                                </div>
                            )) : (
                                <p>No reports available.</p>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'monitoring' && monitoringContent}
                {activeTab === 'rating' && ratingContent}
                {activeTab === 'classes' && classesContent}
            </div>

            {/* Course Details Modal */}
            {showModal && selectedCourse && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Course Details</h2>
                            <button className="modal-close" onClick={closeModal}>×</button>
                        </div>
                        <div className="modal-body">
                            <p><strong>Course Name:</strong> {selectedCourse.name}</p>
                            <p><strong>Course Code:</strong> {selectedCourse.code}</p>
                            <p><strong>Lecturer:</strong> {selectedCourse.lecturer}</p>
                            <p><strong>Students:</strong> {selectedCourse.students}</p>
                            <p><strong>Stream:</strong> {selectedCourse.stream}</p>
                            <p><strong>Description:</strong> {selectedCourse.description || 'No description available.'}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PrincipalLecturerDashboard;
