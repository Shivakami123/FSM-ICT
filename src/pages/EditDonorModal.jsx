import React, { useState, useEffect } from 'react';
import { X, AlertCircle, CheckCircle } from 'lucide-react';
import api from '../api';

function EditDonorModal({ onClose, onUpdated, donor }) {
  const [formData, setFormData] = useState({
    fullName: '', age: '', email: '', phone: '', bloodGroup: '', ailments: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (donor) {
      setFormData(donor);
    }
  }, [donor]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.fullName || !formData.email || !formData.phone || !formData.age || !formData.bloodGroup) {
      setError('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      await api.put(`/users/${donor.email}`, formData);
      setSuccess(true);
      setTimeout(() => {
        onUpdated();
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update donor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="modal-header">
        <h2 className="auth-title" style={{ margin: 0 }}>Edit Donor Details</h2>
        <button className="btn-icon" onClick={onClose}><X size={24} /></button>
      </div>
      
      {error && <div className="alert alert-error"><AlertCircle size={18} /><span>{error}</span></div>}
      {success && <div className="alert alert-success"><CheckCircle size={18} /><span>Donor updated successfully!</span></div>}

      <form onSubmit={handleSubmit} className="auth-form" style={{ marginTop: '1.5rem' }}>
        <div className="form-row">
          <div className="form-group half"><label>Full Name *</label><input type="text" name="fullName" value={formData.fullName} onChange={handleChange} /></div>
          <div className="form-group half"><label>Age *</label><input type="number" name="age" value={formData.age} onChange={handleChange} /></div>
        </div>
        <div className="form-row">
          <div className="form-group half"><label>Email *</label><input type="email" name="email" value={formData.email} onChange={handleChange} disabled title="Email cannot be changed" style={{backgroundColor: '#e2e8f0', cursor: 'not-allowed'}} /></div>
          <div className="form-group half"><label>Phone Number *</label><input type="text" name="phone" value={formData.phone} onChange={handleChange} /></div>
        </div>
        <div className="form-row">
          <div className="form-group half">
            <label>Blood Group *</label>
            <select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange}>
              <option value="">Select</option>
              <option value="A+">A+</option><option value="A-">A-</option>
              <option value="B+">B+</option><option value="B-">B-</option>
              <option value="O+">O+</option><option value="O-">O-</option>
              <option value="AB+">AB+</option><option value="AB-">AB-</option>
            </select>
          </div>
        </div>
        <div className="form-group">
          <label>Ailments (If any)</label>
          <textarea name="ailments" value={formData.ailments || ''} onChange={handleChange} rows="2"></textarea>
        </div>
        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? 'Updating...' : 'Update Donor'}
        </button>
      </form>
    </div>
  );
}

export default EditDonorModal;
