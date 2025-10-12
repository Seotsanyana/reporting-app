// components/StudentDashboard.js
import React, { useState, useEffect } from 'react';

const StudentDashboard = ({ user, onLogout }) => {
    const [activeTab, setActiveTab] = useState('monitoring');
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Rating form state
    const [ratingForm, setRatingForm] = useState({
        courseId: '',
        lecturerId: '',
        overallRating: '',
        teachingQuality: '',
        courseMaterial: '',
        feedback: ''
    });

    // Get token from localStorage
    const token = localStorage.getItem('token');

    // Fetch enrolled courses on component mount
    useEffect(() => {
        const fetchCourses = async () => {
            if (!token) return;

            setLoading(true);
            setError(null);

            try {
                // For now, fetch all courses - in a real app, you'd have student enrollments
                const response = await fetch('http://localhost:5000/api/courses', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (response.ok) {
                    const coursesData = await response.json();
                    setCourses(coursesData);
                } else {
                    setError('Failed to fetch courses');
                }
            } catch (err) {
                setError('Failed to fetch courses. Please try again.');
                console.error('Courses fetching error:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchCourses();
    }, [token]);

    const handleSubmitRating = async () => {
        if (!token) {
            alert('Authentication required. Please log in again.');
            return;
        }

        if (!ratingForm.courseId || !ratingForm.overallRating) {
            alert('Please select a course and provide ratings.');
            return;
        }

        if (!ratingForm.lecturerId) {
            alert('This course does not have an assigned lecturer. Cannot submit rating.');
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/api/ratings', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    courseId: parseInt(ratingForm.courseId),
                    lecturerId: parseInt(ratingForm.lecturerId),
                    overallRating: parseInt(ratingForm.overallRating),
                    teachingQuality: parseInt(ratingForm.teachingQuality) || null,
                    courseMaterial: parseInt(ratingForm.courseMaterial) || null,
                    feedback: ratingForm.feedback
                })
            });

            if (response.ok) {
                alert('Rating submitted successfully!');
                // Reset form
                setRatingForm({
                    courseId: '',
                    lecturerId: '',
                    overallRating: '',
                    teachingQuality: '',
                    courseMaterial: '',
                    feedback: ''
                });
            } else {
                const errorData = await response.json();
                alert(`Failed to submit rating: ${errorData.error || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error submitting rating:', error);
            alert('Failed to submit rating. Please try again.');
        }
    };

    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <h1>Student Dashboard</h1>
                <div>
                    <span>Welcome, {user.name}</span>
                    <button onClick={onLogout} className="btn btn-secondary">Logout</button>
                </div>
            </header>

            <nav className="dashboard-nav">
                <button
                    className={activeTab === 'monitoring' ? 'active' : ''}
                    onClick={() => setActiveTab('monitoring')}
                >
                    Monitoring
                </button>
                <button
                    className={activeTab === 'rating' ? 'active' : ''}
                    onClick={() => setActiveTab('rating')}
                >
                    Rating
                </button>
            </nav>

            <div className="dashboard-content">
                {activeTab === 'monitoring' && (
                    <div className="monitoring-section">
                        <h3>My Enrolled Courses</h3>
                        {loading && <p>Loading courses...</p>}
                        {error && <p className="error">{error}</p>}
                        <div className="courses-list">
                            {courses.length > 0 ? (
                                <table className="courses-table">
                                    <thead>
                                        <tr>
                                            <th>Course Name</th>
                                            <th>Code</th>
                                            <th>Credits</th>
                                            <th>Stream</th>
                                            <th>Lecturer</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {courses.map((course) => (
                                            <tr key={course.id}>
                                                <td>{course.name}</td>
                                                <td>{course.code}</td>
                                                <td>{course.credits}</td>
                                                <td>{course.stream}</td>
                                                <td>{course.lecturer_name || 'Not assigned'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                !loading && <p>You are not enrolled in any courses yet.</p>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'rating' && (
                    <div className="rating-section">
                        <h3>Rate Your Lectures</h3>
                        <div className="rating-form">
                            <div className="form-group">
                                <label style={{ color: 'black' }}>Select Course:</label>
                                <select
                                    value={ratingForm.courseId}
                                    onChange={(e) => {
                                        const selectedCourse = courses.find(c => c.id.toString() === e.target.value);
                                        setRatingForm({
                                            ...ratingForm,
                                            courseId: e.target.value,
                                            lecturerId: selectedCourse ? selectedCourse.assigned_lecturer_id : ''
                                        });
                                    }}
                                    required
                                >
                                    <option value="">Select a course</option>
                                    {courses.map(course => (
                                        <option key={course.id} value={course.id}>
                                            {course.name} - {course.code}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label style={{ color: 'black' }}>Overall Rating (1-5):</label>
                                    <select
                                        value={ratingForm.overallRating}
                                        onChange={(e) => setRatingForm({ ...ratingForm, overallRating: e.target.value })}
                                        required
                                    >
                                        <option value="">Select overall rating</option>
                                        <option value="1">1 - Poor</option>
                                        <option value="2">2 - Below Average</option>
                                        <option value="3">3 - Average</option>
                                        <option value="4">4 - Good</option>
                                        <option value="5">5 - Excellent</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label style={{ color: 'black' }}>Teaching Quality (1-5):</label>
                                    <select
                                        value={ratingForm.teachingQuality}
                                        onChange={(e) => setRatingForm({ ...ratingForm, teachingQuality: e.target.value })}
                                    >
                                        <option value="">Select teaching quality</option>
                                        <option value="1">1 - Poor</option>
                                        <option value="2">2 - Below Average</option>
                                        <option value="3">3 - Average</option>
                                        <option value="4">4 - Good</option>
                                        <option value="5">5 - Excellent</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label style={{ color: 'black' }}>Course Material (1-5):</label>
                                    <select
                                        value={ratingForm.courseMaterial}
                                        onChange={(e) => setRatingForm({ ...ratingForm, courseMaterial: e.target.value })}
                                    >
                                        <option value="">Select course material</option>
                                        <option value="1">1 - Poor</option>
                                        <option value="2">2 - Below Average</option>
                                        <option value="3">3 - Average</option>
                                        <option value="4">4 - Good</option>
                                        <option value="5">5 - Excellent</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label style={{ color: 'black' }}>Feedback:</label>
                                <textarea
                                    rows="4"
                                    value={ratingForm.feedback}
                                    onChange={(e) => setRatingForm({ ...ratingForm, feedback: e.target.value })}
                                    placeholder="Share your detailed feedback about the lecture..."
                                />
                            </div>

                            <button
                                className="btn btn-primary"
                                onClick={handleSubmitRating}
                                disabled={!ratingForm.courseId || !ratingForm.overallRating}
                            >
                                Submit Rating
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentDashboard;