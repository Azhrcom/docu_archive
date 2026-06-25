import React from 'react';

function Dashboard() {
  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>Dashboard</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
        <div style={{ background: '#fff', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
          <h3>Total Documents</h3>
          <p style={{ fontSize: '2em', color: '#667eea' }}>0</p>
        </div>
        <div style={{ background: '#fff', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
          <h3>Today's Scans</h3>
          <p style={{ fontSize: '2em', color: '#764ba2' }}>0</p>
        </div>
        <div style={{ background: '#fff', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
          <h3>Pending Reviews</h3>
          <p style={{ fontSize: '2em', color: '#f39c12' }}>0</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
