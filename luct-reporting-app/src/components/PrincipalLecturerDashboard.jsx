import React, { useState, useEffect } from 'react';

const PrincipalLecturerDashboard = ({ user, onLogout }) => {
    const [activeTab, setActiveTab] = useState('courses');
    const [searchTerm, setSearchTerm] = useState('');
    const [courses, setCourses] = useState([]);

    // Fetch all registered modules (courses) from API or use static data as fallback
    useEffect(() => {
        // Simulate API fetch with static data for now
        const allCourses = [
            { id: 1, name: "Web Development", code: "CS101", lecturer: "Dr. Molaoa", students: 50, stream: "Computer Science" },
            { id: 2, name: "Database Systems", code: "CS102", lecturer: "Dr. Johnson", students: 40, stream: "Computer Science" },
            { id: 3, name: "Computer Design", code: "CS103", lecturer: "Dr. Borotho", students: 45, stream: "Computer Science" },
            { id: 4, name: "Calculus", code: "MATH101", lecturer: "Dr. Nthunya", students: 60, stream: "Mathematics" },
            { id: 5, name: "Data Communication", code: "CS120", lecturer: "Dr. Mokete", students: 70, stream: "Information Technology" }
        ];
        setCourses(allCourses);
    }, []);


    const sampleReports = [
        {
            id: 1,
            course: "Web Development",
            lecturer: "Dr. Smith",
            date: "2024-01-15",
            attendance: "45/50",
            status: "Pending Review"
        }
    ];

    // Placeholder content for monitoring, rating, and classes tabs
    const monitoringContent = (
        <div>
            <h3>Monitoring Overview</h3>
            <p>Placeholder for monitoring data and analytics.</p>
        </div>
    );

    const ratingContent = (
        <div>
            <h3>Rating Overview</h3>
            <p>Placeholder for rating statistics and feedback summaries.</p>
        </div>
    );

    const classesContent = (
        <div>
            <h3>Classes Overview</h3>
            <p>Placeholder for class schedules and assignments.</p>
        </div>
    );

    // Filter courses based on search term
    const filteredCourses = courses.filter(course =>
        course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.stream.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Export to Excel functionality placeholder
    const handleExportExcel = () => {
        alert('Export to Excel functionality is not implemented yet.');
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
                                                <button className="btn btn-sm btn-primary">View</button>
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
                            {sampleReports.map(report => (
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
                                        <textarea placeholder="Add your feedback..." rows="3"></textarea>
                                        <button className="btn btn-primary">Submit Feedback</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'monitoring' && monitoringContent}
                {activeTab === 'rating' && ratingContent}
                {activeTab === 'classes' && classesContent}
            </div>
        </div>
    );
};

export default PrincipalLecturerDashboard;
