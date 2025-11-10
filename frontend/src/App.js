import React, { useState } from 'react';
import Calculator from './components/Calculator';
import AdminPanel from './components/AdminPanel';
import './styles/App.css';

function App() {
  const [isAdmin, setIsAdmin] = useState(false);

  return (
    <div className="App">
      <header className="app-header">
        <h1>Platform Maintenance Cost Estimator</h1>
        <button 
          className="admin-toggle"
          onClick={() => setIsAdmin(!isAdmin)}
        >
          {isAdmin ? 'User View' : 'Admin Panel'}
        </button>
      </header>
      {!isAdmin && <div style={{ height: '1px' }}></div>}
      
      {isAdmin ? <AdminPanel /> : <Calculator />}
    </div>
  );
}

export default App;

