import React, { useState } from 'react';
import { X, AlertCircle, CheckCircle } from 'lucide-react';
import api from '../api';

function BloodRequest({ onClose, currentUser }) {
  const [formData, setFormData] = useState({
    name: currentUser?.fullName || '',
    age: currentUser?.age || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    bloodType: currentUser?.bloodGroup || '',
    category: 'Receiver',
    ailments: currentUser?.ailments || '',
    units: ''
  });
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.email || !formData.phone || !formData.bloodType || !formData.category) {
      setError('Please fill all required fields.');
      return;
    }

    if (formData.category === 'Receiver' && !formData.units) {
      setError('Please specify the number of units required.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        date: new Date().toLocaleDateString()
      };
      await api.post('/requests', payload);
      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="modal-header">
        <h2 className="auth-title" style={{ margin: 0 }}>Blood Request Form</h2>
        <button className="btn-icon" onClick={onClose}><X size={24} /></button>
      </div>
      
      {error && <div className="alert alert-error"><AlertCircle size={18} /><span>{error}</span></div>}
      {success && <div className="alert alert-success"><CheckCircle size={18} /><span>Request submitted successfully!</span></div>}

      <form onSubmit={handleSubmit} className="auth-form" style={{ marginTop: '1.5rem' }}>
        <div className="form-row">
          <div className="form-group half">
            <label>Name *</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} required />
          </div>
          <div className="form-group half">
            <label>Age *</label>
            <input type="number" name="age" value={formData.age} onChange={handleChange} required />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group half">
            <label>Email ID *</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required />
          </div>
          <div className="form-group half">
            <label>Phone Number *</label>
            <input type="text" name="phone" value={formData.phone} onChange={handleChange} required />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group half">
            <label>Blood Type *</label>
            <select name="bloodType" value={formData.bloodType} onChange={handleChange} required>
              <option value="">Select</option>
              <option value="A+">A+</option><option value="A-">A-</option>
              <option value="B+">B+</option><option value="B-">B-</option>
              <option value="O+">O+</option><option value="O-">O-</option>
              <option value="AB+">AB+</option><option value="AB-">AB-</option>
            </select>
          </div>
          <div className="form-group half">
            <label>Request Category *</label>
            <select name="category" value={formData.category} onChange={handleChange}>
              <option value="Receiver">Receiver (Need Blood)</option>
              <option value="Donor">Donor (Pledge Blood)</option>
            </select>
          </div>
        </div>

        {formData.category === 'Receiver' && (
          <div className="form-group">
            <label>Number of Blood Units Required *</label>
            <input type="number" name="units" value={formData.units} onChange={handleChange} min="1" placeholder="e.g., 2" />
          </div>
        )}

        <div className="form-group">
          <label>Ailments (If any)</label>
          <textarea name="ailments" value={formData.ailments} onChange={handleChange} rows="2"></textarea>
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Request'}
        </button>
      </form>
    </div>
  );
}

export default BloodRequest;
