import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './Home';
import About from './About';
import Contact from './Contact';
import Dashboard from './Dashboard';

function App() {
  return (
    <Router>
      <div className="App">
        <nav style={{ display: 'flex', gap: '16px', padding: '16px', background: '#e3f2fd', marginBottom: '24px' }}>
          <Link to="/" style={{ padding: '8px 16px', borderRadius: '4px', background: '#90caf9', color: '#fff', textDecoration: 'none' }}>Home</Link>
          <Link to="/about" style={{ padding: '8px 16px', borderRadius: '4px', background: '#90caf9', color: '#fff', textDecoration: 'none' }}>About</Link>
          <Link to="/contact" style={{ padding: '8px 16px', borderRadius: '4px', background: '#90caf9', color: '#fff', textDecoration: 'none' }}>Contact</Link>
          <Link to="/dashboard" style={{ padding: '8px 16px', borderRadius: '4px', background: '#90caf9', color: '#fff', textDecoration: 'none' }}>Dashboard</Link>
          
        </nav>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;