import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Droplet, LayoutDashboard, Users, FileText, LogOut, Plus, Trash2, Edit, CheckCircle, XCircle } from 'lucide-react';
import AddDonorModal from './AddDonorModal';
import EditDonorModal from './EditDonorModal';
import api from '../api';

function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingDonor, setEditingDonor] = useState(null);
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);

  const loadData = useCallback(async () => {
    try {
      const [usersRes, reqsRes] = await Promise.all([
        api.get('/users/donors'),
        api.get('/requests')
      ]);
      setUsers(usersRes.data);
      setRequests(reqsRes.data);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
      console.error(err);
    }
  }, []);

  useEffect(() => {
    const role = localStorage.getItem('userRole');
    if (role !== 'admin' || !localStorage.getItem('token')) {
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

  const handleDeleteDonor = async (email) => {
    if(window.confirm('Are you sure you want to delete this donor?')) {
      try {
        await api.delete(`/users/${email}`);
        loadData();
      } catch (err) {
        alert(err.response?.data?.error || 'Failed to delete');
      }
    }
  };

  const handleRequestStatus = async (req, newStatus) => {
    try {
      await api.patch(`/requests/${req._id}/status`, { status: newStatus });
      loadData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update status');
    }
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <Droplet size={28} fill="#d32f2f" />
          <span>Admin Panel</span>
        </div>
        <div className="sidebar-menu">
          <div className={`sidebar-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            <LayoutDashboard size={20} />
            <span>Overview</span>
          </div>
          <div className={`sidebar-item ${activeTab === 'donors' ? 'active' : ''}`} onClick={() => setActiveTab('donors')}>
            <Users size={20} />
            <span>Manage Donors</span>
          </div>
          <div className={`sidebar-item ${activeTab === 'requests' ? 'active' : ''}`} onClick={() => setActiveTab('requests')}>
            <FileText size={20} />
            <span>Blood Requests</span>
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
          <h1 className="dashboard-title">
            {activeTab === 'dashboard' && 'Dashboard Overview'}
            {activeTab === 'donors' && 'Donor Management'}
            {activeTab === 'requests' && 'Blood Requests'}
          </h1>
          {activeTab === 'donors' && (
            <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} onClick={() => setShowAddModal(true)}>
              <Plus size={18} /> Add New Donor
            </button>
          )}
        </div>

        {activeTab === 'dashboard' && (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon red"><Users size={32} /></div>
              <div className="stat-details">
                <h3>{users.length}</h3>
                <p>Total Registered Donors</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon orange"><FileText size={32} /></div>
              <div className="stat-details">
                <h3>{requests.filter(r => r.status === 'Pending').length}</h3>
                <p>Pending Requests</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green"><CheckCircle size={32} /></div>
              <div className="stat-details">
                <h3>{requests.filter(r => r.status === 'Approved').length}</h3>
                <p>Approved Requests</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'donors' && (
          <div className="table-container">
            <div className="table-header">
              <h2>All Donors</h2>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Blood Group</th>
                    <th>Email</th>
                    <th>Mobile</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length > 0 ? users.map((user) => (
                    <tr key={user._id}>
                      <td style={{ fontWeight: 500 }}>{user.fullName}</td>
                      <td>{user.age}</td>
                      <td><span className="badge" style={{ backgroundColor: '#fee2e2', color: '#d32f2f' }}>{user.bloodGroup}</span></td>
                      <td>{user.email}</td>
                      <td>{user.phone}</td>
                      <td>
                        <div className="action-btns">
                          <button className="btn-icon edit" title="Update" onClick={() => setEditingDonor(user)}><Edit size={18} /></button>
                          <button className="btn-icon delete" title="Delete" onClick={() => handleDeleteDonor(user.email)}><Trash2 size={18} /></button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>No donors found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="table-container">
            <div className="table-header">
              <h2>Blood Requests</h2>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Requester</th>
                    <th>Blood Type</th>
                    <th>Units</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.length > 0 ? requests.map((req) => (
                    <tr key={req._id}>
                      <td>{req.date || new Date(req.createdAt).toLocaleDateString()}</td>
                      <td style={{ fontWeight: 500 }}>{req.name}</td>
                      <td><span className="badge" style={{ backgroundColor: '#fee2e2', color: '#d32f2f' }}>{req.bloodType}</span></td>
                      <td>{req.units || '-'}</td>
                      <td>{req.category}</td>
                      <td>
                        <span className={`badge ${req.status === 'Pending' ? 'badge-pending' : req.status === 'Approved' ? 'badge-approved' : 'badge-rejected'}`}>
                          {req.status}
                        </span>
                      </td>
                      <td>
                        {req.status === 'Pending' && (
                          <div className="action-btns">
                            <button className="btn-icon approve" title="Approve" onClick={() => handleRequestStatus(req, 'Approved')}><CheckCircle size={18} /></button>
                            <button className="btn-icon delete" title="Reject" onClick={() => handleRequestStatus(req, 'Rejected')}><XCircle size={18} /></button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>No requests found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Add Donor Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
             <AddDonorModal onClose={() => setShowAddModal(false)} onAdded={loadData} />
          </div>
        </div>
      )}

      {/* Edit Donor Modal */}
      {editingDonor && (
        <div className="modal-overlay">
          <div className="modal-content">
             <EditDonorModal donor={editingDonor} onClose={() => setEditingDonor(null)} onUpdated={loadData} />
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
