import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Droplet, LayoutDashboard, FileText, LogOut, Plus, Bell } from 'lucide-react';
import BloodRequest from './BloodRequest';
import api from '../api';

function DonorDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [users, setUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [requests, setRequests] = useState([]);
  
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

  const loadData = useCallback(async () => {
    try {
      const [usersRes, reqsRes, notifsRes] = await Promise.all([
        api.get('/users/donors'),
        api.get('/requests'),
        api.get('/notifications')
      ]);
      setUsers(usersRes.data);
      setRequests(reqsRes.data);
      setNotifications(notifsRes.data);
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
      }
      console.error(err);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    loadData();
  }, [loadData, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userRole');
    navigate('/login');
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <Droplet size={28} fill="#d32f2f" />
          <span>LifeBlood</span>
        </div>
        <div className="sidebar-menu">
          <div className={`sidebar-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </div>
          <div className={`sidebar-item ${activeTab === 'requests' ? 'active' : ''}`} onClick={() => setActiveTab('requests')}>
            <FileText size={20} />
            <span>My Requests</span>
          </div>
          <div className={`sidebar-item ${activeTab === 'notifications' ? 'active' : ''}`} onClick={() => setActiveTab('notifications')}>
            <Bell size={20} />
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <span>Notifications</span>
              {notifications.length > 0 && (
                <span style={{ background: '#d32f2f', color: 'white', borderRadius: '50%', padding: '2px 8px', fontSize: '0.75rem', fontWeight: 'bold' }}>{notifications.length}</span>
              )}
            </div>
          </div>
        </div>
        <div className="sidebar-footer">
          <div className="sidebar-item" onClick={handleLogout} style={{ color: '#dc2626' }}>
            <LogOut size={20} />
            <span>Logout</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-content">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Welcome back, {currentUser.fullName}!</h1>
            <p style={{ color: '#64748b' }}>Here is the latest overview of the blood bank.</p>
          </div>
          <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} onClick={() => setShowRequestForm(true)}>
            <Plus size={18} /> Request Blood
          </button>
        </div>

        {activeTab === 'dashboard' && (
          <div className="table-container">
            <div className="table-header">
              <h2>Available Donors</h2>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Blood Group</th>
                    <th>Email</th>
                    <th>Mobile Number</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length > 0 ? users.map((user, index) => (
                    <tr key={user._id || index}>
                      <td style={{ fontWeight: 500 }}>{user.fullName}</td>
                      <td><span className="badge" style={{ backgroundColor: '#fee2e2', color: '#d32f2f' }}>{user.bloodGroup}</span></td>
                      <td>{user.email}</td>
                      <td>{user.phone}</td>
                    </tr>
                  )) : (
                    <tr><td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>No donors found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="table-container">
            <div className="table-header">
              <h2>My Blood Requests</h2>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Blood Type</th>
                    <th>Units</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.length > 0 ? requests.map((req) => (
                    <tr key={req._id}>
                      <td>{req.date || new Date(req.createdAt).toLocaleDateString()}</td>
                      <td><span className="badge" style={{ backgroundColor: '#fee2e2', color: '#d32f2f' }}>{req.bloodType}</span></td>
                      <td>{req.units || '-'}</td>
                      <td>
                        <span className={`badge ${req.status === 'Pending' ? 'badge-pending' : req.status === 'Approved' ? 'badge-approved' : 'badge-rejected'}`}>
                          {req.status}
                        </span>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>No requests found. Click "Request Blood" to make a new request.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="notifications-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
             <h2>Your Notifications</h2>
             {notifications.length > 0 ? notifications.map(notif => (
               <div key={notif._id} style={{ padding: '1.5rem', background: '#fff', borderRadius: '12px', borderLeft: `6px solid ${notif.status === 'Approved' ? '#16a34a' : '#dc2626'}`, boxShadow: 'var(--shadow-md)' }}>
                 <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                   <h3 style={{ fontSize: '1.1rem', color: '#1e293b' }}>Blood Request {notif.status}</h3>
                   <span style={{ fontSize: '0.85rem', color: '#64748b' }}>{notif.timestamp || new Date(notif.createdAt).toLocaleString()}</span>
                 </div>
                 <p style={{ color: '#475569', fontSize: '1rem' }}>{notif.message}</p>
               </div>
             )) : (
               <div style={{ padding: '2.5rem', background: '#fff', borderRadius: '12px', textAlign: 'center', color: '#64748b', boxShadow: 'var(--shadow-sm)' }}>
                 You have no new notifications.
               </div>
             )}
          </div>
        )}
      </main>

      {/* Request Modal */}
      {showRequestForm && (
        <div className="modal-overlay">
          <div className="modal-content">
             <BloodRequest onClose={() => { setShowRequestForm(false); loadData(); }} currentUser={currentUser} />
          </div>
        </div>
      )}
    </div>
  );
}

export default DonorDashboard;
