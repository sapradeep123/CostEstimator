import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AdminPanel.css';

const API_URL = 'http://localhost:5000/api';

const CATEGORIES = [
  { id: 'platforms', label: 'Platforms', key: 'platforms' },
  { id: 'operatingSystems', label: 'Operating Systems', key: 'operating_systems' },
  { id: 'apps', label: 'Apps', key: 'apps' },
  { id: 'products', label: 'Products', key: 'products' },
  { id: 'additionalServices', label: 'Services', key: 'additional_services' }
];

const BILLING_PERIODS = [
  { value: 'hour', label: 'Hour' },
  { value: 'day', label: 'Day' },
  { value: '7days', label: '7 Days' },
  { value: '15days', label: '15 Days' },
  { value: 'month', label: 'Monthly' },
  { value: 'annual', label: 'Annual' }
];

function AdminPanel() {
  const [activeCategory, setActiveCategory] = useState('platforms');
  const [pricingData, setPricingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({ 
    name: '', 
    cost: '', 
    description: '', 
    billing_period: 'month',
    prices: {
      hour: '',
      day: '',
      '7days': '',
      '15days': '',
      month: '',
      annual: ''
    }
  });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchPricingData();
  }, []);

  const fetchPricingData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/admin/pricing-data`);
      // Parse prices JSON for each item
      const parsedData = {};
      Object.keys(response.data).forEach(key => {
        parsedData[key] = response.data[key].map(item => {
          let prices = {};
          try {
            prices = item.prices ? (typeof item.prices === 'string' ? JSON.parse(item.prices) : item.prices) : {};
          } catch (e) {
            prices = {};
          }
          return {
            ...item,
            prices: prices
          };
        });
      });
      setPricingData(parsedData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching pricing data:', error);
      setMessage('Error loading data');
      setLoading(false);
    }
  };

  const showMessage = (msg, isError = false) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 5000);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.cost) {
      showMessage('Name and cost are required', true);
      return;
    }

    try {
      // Prepare prices object
      const prices = {};
      BILLING_PERIODS.forEach(period => {
        const value = formData.prices[period.value];
        if (value !== '' && value !== null && value !== undefined) {
          prices[period.value] = parseFloat(value) || 0;
        }
      });

      await axios.post(`${API_URL}/admin/item`, {
        category: activeCategory,
        name: formData.name,
        cost: parseFloat(formData.cost),
        description: formData.description,
        billing_period: formData.billing_period,
        prices: prices
      });
      showMessage('Item added successfully');
      setFormData({ 
        name: '', 
        cost: '', 
        description: '', 
        billing_period: 'month',
        prices: {
          hour: '',
          day: '',
          '7days': '',
          '15days': '',
          month: '',
          annual: ''
        }
      });
      setShowAddForm(false);
      fetchPricingData();
    } catch (error) {
      showMessage(error.response?.data?.error || 'Error adding item', true);
    }
  };

  const handleEdit = (item) => {
    setEditingItem({ ...item });
    let prices = {};
    try {
      prices = item.prices ? (typeof item.prices === 'string' ? JSON.parse(item.prices) : item.prices) : {};
    } catch (e) {
      prices = {};
    }
    
    setFormData({
      name: item.name,
      cost: item.cost.toString(),
      description: item.description || '',
      billing_period: item.billing_period || 'month',
      prices: {
        hour: prices.hour || '',
        day: prices.day || '',
        '7days': prices['7days'] || '',
        '15days': prices['15days'] || '',
        month: prices.month || '',
        annual: prices.annual || ''
      }
    });
    setShowAddForm(false);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.cost) {
      showMessage('Name and cost are required', true);
      return;
    }

    try {
      // Prepare prices object
      const prices = {};
      BILLING_PERIODS.forEach(period => {
        const value = formData.prices[period.value];
        if (value !== '' && value !== null && value !== undefined) {
          prices[period.value] = parseFloat(value) || 0;
        }
      });

      await axios.put(`${API_URL}/admin/item/${activeCategory}/${editingItem.id}`, {
        name: formData.name,
        cost: parseFloat(formData.cost),
        description: formData.description,
        billing_period: formData.billing_period,
        prices: prices
      });
      showMessage('Item updated successfully');
      setEditingItem(null);
      setFormData({ 
        name: '', 
        cost: '', 
        description: '', 
        billing_period: 'month',
        prices: {
          hour: '',
          day: '',
          '7days': '',
          '15days': '',
          month: '',
          annual: ''
        }
      });
      fetchPricingData();
    } catch (error) {
      showMessage(error.response?.data?.error || 'Error updating item', true);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Are you sure you want to delete "${item.name}"?`)) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/admin/item/${activeCategory}/${item.id}`);
      showMessage('Item deleted successfully');
      fetchPricingData();
    } catch (error) {
      showMessage(error.response?.data?.error || 'Error deleting item', true);
    }
  };

  const handleCancel = () => {
    setEditingItem(null);
    setShowAddForm(false);
    setFormData({ 
      name: '', 
      cost: '', 
      description: '', 
      billing_period: 'month',
      prices: {
        hour: '',
        day: '',
        '7days': '',
        '15days': '',
        month: '',
        annual: ''
      }
    });
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      showMessage('Please select a file', true);
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('excelFile', file);

    try {
      const response = await axios.post(`${API_URL}/admin/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      showMessage(`Success! ${response.data.message}`);
      setFile(null);
      document.querySelector('input[type="file"]').value = '';
      fetchPricingData();
    } catch (error) {
      showMessage(error.response?.data?.error || 'Error uploading file', true);
    } finally {
      setUploading(false);
    }
  };

  const currentData = pricingData ? pricingData[CATEGORIES.find(c => c.id === activeCategory)?.key] : [];

  return (
    <div className="admin-panel">
      <h2>Admin Panel - Manage Pricing Data</h2>

      {message && (
        <div className={`admin-message ${message.includes('Error') ? 'error' : 'success'}`}>
          {message}
        </div>
      )}

      {/* Excel Upload Section */}
      <div className="admin-section">
        <h3>Bulk Upload (Excel)</h3>
        <form onSubmit={handleUpload} className="upload-form">
          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFileChange}
            disabled={uploading}
          />
          <button type="submit" disabled={uploading || !file}>
            {uploading ? 'Uploading...' : 'Upload Excel File'}
          </button>
        </form>
        <div className="excel-format-info">
          <p><strong>Excel Format:</strong> Sheets: Platforms, Operating Systems, Apps, Products, Additional Services</p>
          <p>Columns: <strong>Name</strong>, <strong>Cost</strong>, <strong>Description</strong> (optional), <strong>Hour</strong>, <strong>Day</strong>, <strong>7days</strong>, <strong>15days</strong>, <strong>Month</strong>, <strong>Annual</strong> (optional - for pricing each period)</p>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="admin-tabs">
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            className={`admin-tab ${activeCategory === cat.id ? 'active' : ''}`}
            onClick={() => {
              setActiveCategory(cat.id);
              handleCancel();
            }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Add/Edit Form */}
      {(showAddForm || editingItem) && (
        <div className="admin-form-section">
          <h3>{editingItem ? 'Edit Item' : 'Add New Item'}</h3>
          <form onSubmit={editingItem ? handleUpdate : handleAdd} className="item-form">
            <div className="form-group">
              <label>Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                placeholder="Enter item name"
              />
            </div>
            <div className="form-group">
              <label>Base Cost (₹) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.cost}
                onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                required
                placeholder="0.00"
              />
              <small>This is the default cost (usually monthly)</small>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter description (optional)"
                rows="3"
              />
            </div>
            <div className="pricing-section">
              <h4>Pricing for Each Billing Period (₹)</h4>
              <p className="pricing-note">Set prices for each period. Higher periods typically have better rates.</p>
              <div className="pricing-grid">
                {BILLING_PERIODS.map(period => (
                  <div key={period.value} className="pricing-item">
                    <label>{period.label} *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.prices[period.value]}
                      onChange={(e) => setFormData({
                        ...formData,
                        prices: {
                          ...formData.prices,
                          [period.value]: e.target.value
                        }
                      })}
                      placeholder="0.00"
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editingItem ? 'Update' : 'Add'} Item
              </button>
              <button type="button" onClick={handleCancel} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Items List */}
      <div className="admin-section">
        <div className="section-header">
          <h3>{CATEGORIES.find(c => c.id === activeCategory)?.label} ({currentData.length})</h3>
          {!showAddForm && !editingItem && (
            <button onClick={() => setShowAddForm(true)} className="btn-add">
              + Add New
            </button>
          )}
        </div>

        {loading ? (
          <div className="loading">Loading...</div>
        ) : currentData.length === 0 ? (
          <div className="empty-state">No items found. Click "Add New" to create one.</div>
        ) : (
          <div className="items-table-wrapper">
            <table className="items-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Cost</th>
                  <th>Billing Period</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentData.map((item) => (
                  <tr key={item.id}>
                    <td className="item-name">{item.name}</td>
                    <td className="item-cost">₹{parseFloat(item.cost).toFixed(2)}</td>
                    <td className="item-period">
                      {BILLING_PERIODS.find(p => p.value === (item.billing_period || 'month'))?.label || 'Month'}
                    </td>
                    <td className="item-description">{item.description || '-'}</td>
                    <td className="item-actions">
                      <button
                        onClick={() => handleEdit(item)}
                        className="btn-edit"
                        title="Edit"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item)}
                        className="btn-delete"
                        title="Delete"
                      >
                        🗑️ Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminPanel;
