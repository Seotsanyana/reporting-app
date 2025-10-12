// components/LecturerDashboard.js
// Updated component with real data fetching
import React, { useState, useEffect } from 'react';

const LecturerDashboard = ({ onLogout }) => {
    const [activeTab, setActiveTab] = useState('reports');
    const [reportForm, setReportForm] = useState({
        facultyName: '',
        className: '',
        weekOfReporting: '',
        dateOfLecture: '',
        courseName: '',
        courseCode: '',
        actualStudentsPresent: '',
        totalRegisteredStudents: '',
        venue: '',
        scheduledTime: '',
        topicTaught: '',
        learningOutcomes: '',
        recommendations: ''
    });

    // State for fetched data
    const [courses, setCourses] = useState([]);
    const [reports, setReports] = useState([]);
    const [ratings, setRatings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Get token from localStorage
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    // Fetch data on component mount
    useEffect(() => {
        const fetchData = async () => {
            if (!token || !user.id) return;

            setLoading(true);
            setError(null);

            try {
                // Fetch courses
                const coursesResponse = await fetch('http://localhost:5000/api/courses', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (coursesResponse.ok) {
                    const coursesData = await coursesResponse.json();
                    setCourses(coursesData.filter(c => c.assigned_lecturer_id == user.id));
                }

                // Fetch reports for attendance data
                const reportsResponse = await fetch('http://localhost:5000/api/reports/lecturer', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (reportsResponse.ok) {
                    const reportsData = await reportsResponse.json();
                    setReports(reportsData);
                }

                // Fetch ratings
                const ratingsResponse = await fetch(`http://localhost:5000/api/ratings/lecturer/${user.id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (ratingsResponse.ok) {
                    const ratingsData = await ratingsResponse.json();
                    setRatings(ratingsData);
                }

            } catch (err) {
                setError('Failed to fetch data. Please try again.');
                console.error('Data fetching error:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [token, user.id]);

    const handleSubmitReport = async (e) => {
        e.preventDefault();

        if (!token) {
            alert('Authentication required. Please log in again.');
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/api/reports', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    facultyName: reportForm.facultyName,
                    className: reportForm.className,
                    weekOfReporting: reportForm.weekOfReporting,
                    dateOfLecture: reportForm.dateOfLecture,
                    courseName: reportForm.courseName,
                    courseCode: reportForm.courseCode,
                    actualStudentsPresent: parseInt(reportForm.actualStudentsPresent),
                    totalRegisteredStudents: parseInt(reportForm.totalRegisteredStudents),
                    venue: reportForm.venue,
                    scheduledTime: reportForm.scheduledTime,
                    topicTaught: reportForm.topicTaught,
                    learningOutcomes: reportForm.learningOutcomes,
                    recommendations: reportForm.recommendations
                })
            });

            if (response.ok) {
                alert('Report submitted successfully!');
                // Reset form
                setReportForm({
                    facultyName: '', className: '', weekOfReporting: '', dateOfLecture: '',
                    courseName: '', courseCode: '', actualStudentsPresent: '',
                    totalRegisteredStudents: '', venue: '', scheduledTime: '',
                    topicTaught: '', learningOutcomes: '', recommendations: ''
                });
                // Refresh reports data
                const reportsResponse = await fetch('http://localhost:5000/api/reports/lecturer', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                if (reportsResponse.ok) {
                    const reportsData = await reportsResponse.json();
                    setReports(reportsData);
                }
            } else {
                const errorData = await response.json();
                alert(`Failed to submit report: ${errorData.message || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error submitting report:', error);
            alert('Failed to submit report. Please try again.');
        }
    };

    const handleExportReport = async (reportId) => {
        try {
            const response = await fetch(`http://localhost:5000/api/export/report/${reportId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `report_${reportId}.xlsx`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            } else {
                alert('Failed to export report');
            }
        } catch (error) {
            console.error('Export error:', error);
            alert('Failed to export report');
        }
    };

    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <h1>Lecturer Dashboard</h1>
                <div>
                    <span>Welcome, Lecturer</span>
                    <button onClick={onLogout} className="btn btn-secondary">Logout</button>
                </div>
            </header>

            <nav className="dashboard-nav">
                <button onClick={() => setActiveTab('classes')}>Classes</button>
                <button onClick={() => setActiveTab('reports')}>Reports</button>
                <button onClick={() => setActiveTab('monitoring')}>Monitoring</button>
                <button onClick={() => setActiveTab('rating')}>Rating</button>
            </nav>

            <div className="dashboard-content">
                {activeTab === 'reports' && (
                    <div className="reporting-section">
                        <h3>Submit Lecture Report</h3>
                        <form onSubmit={handleSubmitReport} className="report-form">
                            <div className="form-row">
                                <div className="form-group">
                                    <label style={{ color: 'black', display: 'block', marginBottom: '0.5rem' }}>Faculty Name:</label>
                                    <input
                                        type="text"
                                        value={reportForm.facultyName}
                                        onChange={(e) => setReportForm({ ...reportForm, facultyName: e.target.value })}
                                        style={{ color: 'black', backgroundColor: 'white', border: '1px solid #ccc', padding: '0.5rem', width: '100%', display: 'block' }}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label style={{ color: 'black', display: 'block', marginBottom: '0.5rem' }}>Class Name:</label>
                                    <input
                                        type="text"
                                        value={reportForm.className}
                                        onChange={(e) => setReportForm({ ...reportForm, className: e.target.value })}
                                        style={{ color: 'black', backgroundColor: 'white', border: '1px solid #ccc', padding: '0.5rem', width: '100%', display: 'block' }}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label style={{ color: 'black', display: 'block', marginBottom: '0.5rem' }}>Week of Reporting:</label>
                                    <input
                                        type="text"
                                        value={reportForm.weekOfReporting}
                                        onChange={(e) => setReportForm({ ...reportForm, weekOfReporting: e.target.value })}
                                        style={{ color: 'black', backgroundColor: 'white', border: '1px solid #ccc', padding: '0.5rem', width: '100%', display: 'block' }}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label style={{ color: 'black', display: 'block', marginBottom: '0.5rem' }}>Date of Lecture:</label>
                                    <input
                                        type="date"
                                        value={reportForm.dateOfLecture}
                                        onChange={(e) => setReportForm({ ...reportForm, dateOfLecture: e.target.value })}
                                        style={{ color: 'black', backgroundColor: 'white', border: '1px solid #ccc', padding: '0.5rem', width: '100%', display: 'block' }}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label style={{ color: 'black', display: 'block', marginBottom: '0.5rem' }}>Course Name:</label>
                                    <input
                                        type="text"
                                        value={reportForm.courseName}
                                        onChange={(e) => setReportForm({ ...reportForm, courseName: e.target.value })}
                                        style={{ color: 'black', backgroundColor: 'white', border: '1px solid #ccc', padding: '0.5rem', width: '100%', display: 'block' }}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label style={{ color: 'black', display: 'block', marginBottom: '0.5rem' }}>Course Code:</label>
                                    <input
                                        type="text"
                                        value={reportForm.courseCode}
                                        onChange={(e) => setReportForm({ ...reportForm, courseCode: e.target.value })}
                                        style={{ color: 'black', backgroundColor: 'white', border: '1px solid #ccc', padding: '0.5rem', width: '100%', display: 'block' }}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label style={{ color: 'black', display: 'block', marginBottom: '0.5rem' }}>Actual Students Present:</label>
                                    <input
                                        type="number"
                                        value={reportForm.actualStudentsPresent}
                                        onChange={(e) => setReportForm({ ...reportForm, actualStudentsPresent: e.target.value })}
                                        style={{ color: 'black', backgroundColor: 'white', border: '1px solid #ccc', padding: '0.5rem', width: '100%', display: 'block' }}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label style={{ color: 'black', display: 'block', marginBottom: '0.5rem' }}>Total Registered Students:</label>
                                    <input
                                        type="number"
                                        value={reportForm.totalRegisteredStudents}
                                        onChange={(e) => setReportForm({ ...reportForm, totalRegisteredStudents: e.target.value })}
                                        style={{ color: 'black', backgroundColor: 'white', border: '1px solid #ccc', padding: '0.5rem', width: '100%', display: 'block' }}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label style={{ color: 'black', display: 'block', marginBottom: '0.5rem' }}>Venue:</label>
                                    <input
                                        type="text"
                                        value={reportForm.venue}
                                        onChange={(e) => setReportForm({ ...reportForm, venue: e.target.value })}
                                        style={{ color: 'black', backgroundColor: 'white', border: '1px solid #ccc', padding: '0.5rem', width: '100%', display: 'block' }}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label style={{ color: 'black', display: 'block', marginBottom: '0.5rem' }}>Scheduled Time:</label>
                                    <input
                                        type="time"
                                        value={reportForm.scheduledTime}
                                        onChange={(e) => setReportForm({ ...reportForm, scheduledTime: e.target.value })}
                                        style={{ color: 'black', backgroundColor: 'white', border: '1px solid #ccc', padding: '0.5rem', width: '100%', display: 'block' }}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label style={{ color: 'black', display: 'block', marginBottom: '0.5rem' }}>Topic Taught:</label>
                                <textarea
                                    value={reportForm.topicTaught}
                                    onChange={(e) => setReportForm({ ...reportForm, topicTaught: e.target.value })}
                                    style={{ color: 'black', backgroundColor: 'white', border: '1px solid #ccc', padding: '0.5rem', width: '100%', display: 'block' }}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label style={{ color: 'black', display: 'block', marginBottom: '0.5rem' }}>Learning Outcomes:</label>
                                <textarea
                                    value={reportForm.learningOutcomes}
                                    onChange={(e) => setReportForm({ ...reportForm, learningOutcomes: e.target.value })}
                                    style={{ color: 'black', backgroundColor: 'white', border: '1px solid #ccc', padding: '0.5rem', width: '100%', display: 'block' }}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label style={{ color: 'black', display: 'block', marginBottom: '0.5rem' }}>Recommendations:</label>
                                <textarea
                                    value={reportForm.recommendations}
                                    onChange={(e) => setReportForm({ ...reportForm, recommendations: e.target.value })}
                                    style={{ color: 'black', backgroundColor: 'white', border: '1px solid #ccc', padding: '0.5rem', width: '100%', display: 'block' }}
                                />
                            </div>

                            <button type="submit" className="btn btn-primary">Submit Report</button>
                        </form>

                        <h4>My Submitted Reports</h4>
                        <table className="reports-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Course</th>
                                    <th>Class</th>
                                    <th>Status</th>
                                    <th>Export</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reports.length > 0 ? reports.map(report => (
                                    <tr key={report.id}>
                                        <td>{report.date_of_lecture}</td>
                                        <td>{report.course_name}</td>
                                        <td>{report.class_name}</td>
                                        <td>Submitted</td>
                                        <td><button onClick={() => handleExportReport(report.id)}>Export to Excel</button></td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="5">No reports submitted yet.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'classes' && (
                    <div className="classes-section">
                        <h3>My Classes</h3>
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
                                !loading && <p>No courses assigned.</p>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'monitoring' && (
                    <div className="monitoring-section">
                        <h3>Attendance Monitoring</h3>
                        {loading && <p>Loading attendance data...</p>}
                        {error && <p className="error">{error}</p>}
                        <div className="monitoring-stats">
                            {reports.length > 0 ? (() => {
                                // Calculate today's attendance
                                const today = new Date().toISOString().split('T')[0];
                                const todayReports = reports.filter(r => r.date_of_lecture === today);
                                const todayTotalPresent = todayReports.reduce((sum, r) => sum + r.actual_students_present, 0);
                                const todayTotalEnrolled = todayReports.reduce((sum, r) => sum + r.total_registered_students, 0);
                                const todayAttendance = todayTotalEnrolled > 0 ? Math.round((todayTotalPresent / todayTotalEnrolled) * 100) : 0;

                                // Calculate this week's average
                                const weekAgo = new Date();
                                weekAgo.setDate(weekAgo.getDate() - 7);
                                const weekReports = reports.filter(r => new Date(r.date_of_lecture) >= weekAgo);
                                const weekTotalPresent = weekReports.reduce((sum, r) => sum + r.actual_students_present, 0);
                                const weekTotalEnrolled = weekReports.reduce((sum, r) => sum + r.total_registered_students, 0);
                                const weekAverage = weekTotalEnrolled > 0 ? Math.round((weekTotalPresent / weekTotalEnrolled) * 100) : 0;

                                // Count low attendance classes (< 70%)
                                const lowAttendanceClasses = reports.filter(r => {
                                    const percentage = (r.actual_students_present / r.total_registered_students) * 100;
                                    return percentage < 70;
                                }).length;

                                return (
                                    <>
                                        <div className="stat-card">
                                            <h4>Today's Attendance</h4>
                                            <p className="stat-number">{todayAttendance}%</p>
                                            <p>{todayTotalPresent} out of {todayTotalEnrolled} students present</p>
                                        </div>
                                        <div className="stat-card">
                                            <h4>This Week Average</h4>
                                            <p className="stat-number">{weekAverage}%</p>
                                            <p>Across all classes</p>
                                        </div>
                                        <div className="stat-card">
                                            <h4>Low Attendance Classes</h4>
                                            <p className="stat-number">{lowAttendanceClasses}</p>
                                            <p>Classes with {"<"} 70% attendance</p>
                                        </div>
                                    </>
                                );
                            })() : (
                                <>
                                    <div className="stat-card">
                                        <h4>Today's Attendance</h4>
                                        <p className="stat-number">0%</p>
                                        <p>No data available</p>
                                    </div>
                                    <div className="stat-card">
                                        <h4>This Week Average</h4>
                                        <p className="stat-number">0%</p>
                                        <p>No data available</p>
                                    </div>
                                    <div className="stat-card">
                                        <h4>Low Attendance Classes</h4>
                                        <p className="stat-number">0</p>
                                        <p>No data available</p>
                                    </div>
                                </>
                            )}
                        </div>
                        <div className="recent-attendance">
                            <h4>Recent Attendance Records</h4>
                            <table className="attendance-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Class</th>
                                        <th>Present</th>
                                        <th>Total</th>
                                        <th>Percentage</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reports.length > 0 ? (
                                        reports.slice(0, 10).map((report) => {
                                            const percentage = report.total_registered_students > 0
                                                ? Math.round((report.actual_students_present / report.total_registered_students) * 100)
                                                : 0;
                                            return (
                                                <tr key={report.id}>
                                                    <td>{report.date_of_lecture}</td>
                                                    <td>{report.course_name}</td>
                                                    <td>{report.actual_students_present}</td>
                                                    <td>{report.total_registered_students}</td>
                                                    <td>{percentage}%</td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan="5">No attendance records available</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'rating' && (
                    <div className="rating-section">
                        <h3>Student Ratings</h3>
                        {loading && <p>Loading ratings...</p>}
                        {error && <p className="error">{error}</p>}
                        <div className="rating-overview">
                            {ratings.length > 0 ? (() => {
                                // Calculate average ratings
                                const totalRatings = ratings.length;
                                const avgOverall = ratings.reduce((sum, r) => sum + r.overall_rating, 0) / totalRatings;
                                const avgTeaching = ratings.reduce((sum, r) => sum + r.teaching_quality, 0) / totalRatings;
                                const avgMaterial = ratings.reduce((sum, r) => sum + r.course_material, 0) / totalRatings;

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
                                                    <span className="rating">{renderStars(rating.overall_rating)}</span>
                                                    <span className="date">{new Date(rating.created_at).toLocaleDateString()}</span>
                                                </div>
                                                <p className="feedback-text">{rating.feedback || 'No feedback provided.'}</p>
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

export default LecturerDashboard;