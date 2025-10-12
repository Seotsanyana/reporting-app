import React from 'react';
import './App.css';
import CombinedLoginDashboard from './components/CombinedLoginDashboard';
import Items from './components/Items';

function App() {
  return (
    <div className="App">
      <div className="app-content">
        <CombinedLoginDashboard />
        <Items />
      </div>
    </div>
  );
}

export default App;
