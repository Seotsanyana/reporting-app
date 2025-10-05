import Footer from './Footer';
import React, { useState } from 'react';
import './App.css';
import Login from './components/Login';
import StudentDashboard from './components/StudentDashboard';
import LecturerDashboard from './components/LecturerDashboard';
import PrincipalLecturerDashboard from './components/PrincipalLecturerDashboard';
import ProgramLeaderDashboard from './components/ProgramLeaderDashboard';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [userType, setUserType] = useState('');

  const handleLogin = (userData) => {
    setCurrentUser(userData);
    setUserType(userData.type);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUserType('');
  };

  const renderDashboard = () => {
    switch (userType) {
      case 'student':
        return <StudentDashboard user={currentUser} onLogout={handleLogout} />;
      case 'lecturer':
        return <LecturerDashboard user={currentUser} onLogout={handleLogout} />;
      case 'principal_lecturer':
        return <PrincipalLecturerDashboard user={currentUser} onLogout={handleLogout} />;
      case 'program_leader':
        return <ProgramLeaderDashboard user={currentUser} onLogout={handleLogout} />;
      default:
        return <Login onLogin={handleLogin} />;
    }
  };

  return (
    <div className="App">
      <div className="app-content">
        {renderDashboard()}
      </div>
      <Footer />
    </div>
  );
}

export default App;