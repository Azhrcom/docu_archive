import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Clock, CheckCircle, Upload, Scan, Search } from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    if (!localStorage.getItem('user')) {
      navigate('/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const stats = [
    { title: 'Total Documents', value: '0', icon: FileText, color: '#667eea' },
    { title: 'Pending Review', value: '0', icon: Clock, color: '#f59e0b' },
    { title: 'Signed Documents', value: '0', icon: CheckCircle, color: '#10b981' },
  ];

  const actions = [
    { title: 'Upload Document', icon: Upload, color: '#667eea' },
    { title: 'Scan Document', icon: Scan, color: '#764ba2' },
    { title: 'Smart Search', icon: Search, color: '#10b981' },
  ];

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '16px',
        padding: '30px',
        color: 'white',
        marginBottom: '30px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '28px', margin: '0 0 5px 0' }}>
              Welcome, {user.username || 'User'}! 👋
            </h1>
            <p style={{ opacity: 0.8, margin: 0 }}>
              Your document management system
            </p>
          </div>
          <button
            onClick={handleLogout}
            style={{
              padding: '10px 24px',
              background: 'rgba(255,255,255,0.2)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
      }}>
        {stats.map((stat, index) => (
          <div key={index} style={{
            background: 'white',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
            border: '1px solid #f0f0f0'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ color: '#666', fontSize: '14px', margin: '0 0 5px 0' }}>{stat.title}</p>
                <p style={{ fontSize: '28px', fontWeight: 'bold', color: '#333', margin: 0 }}>{stat.value}</p>
              </div>
              <stat.icon size={32} color={stat.color} />
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div style={{
        background: 'white',
        padding: '20px',
        borderRadius: '12px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
        border: '1px solid #f0f0f0'
      }}>
        <h3 style={{ margin: '0 0 15px 0', color: '#333' }}>Quick Actions</h3>
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          {actions.map((action, index) => (
            <button key={index} style={{
              padding: '12px 24px',
              background: action.color,
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '14px'
            }}>
              <action.icon size={18} />
              {action.title}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
