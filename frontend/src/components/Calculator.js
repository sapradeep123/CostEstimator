import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Calculator.css';

const API_URL = 'http://localhost:5000/api';

const TABS = [
  { id: 'platforms', label: 'Platforms' },
  { id: 'operatingSystems', label: 'Operating Systems' },
  { id: 'apps', label: 'Apps' },
  { id: 'products', label: 'Products' },
  { id: 'additionalServices', label: 'Services' }
];

const BILLING_PERIODS = [
  { value: 'hour', label: 'Hour' },
  { value: 'day', label: 'Day' },
  { value: '7days', label: '7 Days' },
  { value: '15days', label: '15 Days' },
  { value: 'month', label: 'Monthly' },
  { value: 'annual', label: 'Annual' }
];

function Calculator() {
  const [options, setOptions] = useState({
    platforms: [],
    operatingSystems: [],
    apps: [],
    products: [],
    additionalServices: []
  });

  const [selections, setSelections] = useState({
    platforms: [],
    operatingSystems: [],
    apps: [],
    products: [],
    additionalServices: []
  });

  const [costBreakdown, setCostBreakdown] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('platforms');
  const [expandedSections, setExpandedSections] = useState({});
  const [selectedBillingPeriod, setSelectedBillingPeriod] = useState('month');

  useEffect(() => {
    fetchOptions();
  }, []);

  useEffect(() => {
    if (hasSelections()) {
      calculateCost();
    } else {
      setCostBreakdown(null);
    }
  }, [selections, selectedBillingPeriod]);

  const fetchOptions = async () => {
    try {
      const response = await axios.get(`${API_URL}/calculator/options`);
      setOptions(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching options:', error);
      setLoading(false);
    }
  };

  const hasSelections = () => {
    return Object.values(selections).some(arr => arr.length > 0);
  };

  const calculateCost = async () => {
    try {
      const response = await axios.post(`${API_URL}/calculator/calculate`, {
        ...selections,
        billingPeriod: selectedBillingPeriod
      });
      setCostBreakdown(response.data);
    } catch (error) {
      console.error('Error calculating cost:', error);
    }
  };

  const handleSelection = (category, id) => {
    setSelections(prev => {
      const current = prev[category];
      const isSelected = current.includes(id);
      
      return {
        ...prev,
        [category]: isSelected
          ? current.filter(item => item !== id)
          : [...current, id]
      };
    });
  };

  const toggleSection = (category) => {
    setExpandedSections(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  const getSelectedItems = (category) => {
    if (!costBreakdown || !selections[category] || selections[category].length === 0) {
      return [];
    }
    
    const categoryKey = category === 'operatingSystems' ? 'operatingSystems' : 
                       category === 'additionalServices' ? 'additionalServices' : category;
    
    return costBreakdown[categoryKey] || [];
  };

  const getCategoryTotal = (category) => {
    const items = getSelectedItems(category);
    return items.reduce((sum, item) => {
      return sum + (item.cost || 0);
    }, 0);
  };

  const totalCost = costBreakdown ? (() => {
    let total = 0;
    TABS.forEach(tab => {
      total += getCategoryTotal(tab.id);
    });
    return total;
  })() : 0;

  const getPeriodLabel = (period) => {
    return BILLING_PERIODS.find(p => p.value === period)?.label || 'Month';
  };

  if (loading) {
    return <div className="loading">Loading options...</div>;
  }

  const currentOptions = options[activeTab] || [];

  return (
    <div className="calculator-container">
      {/* Header with Total Cost */}
      <div className="cost-header">
        <div className="cost-header-left">
          <h2>My Estimate</h2>
          <p>Configure and estimate costs for platform maintenance services</p>
        </div>
        <div className="cost-header-right">
          <div className="billing-period-selector">
            <label>View Cost Per:</label>
            <select
              value={selectedBillingPeriod}
              onChange={(e) => setSelectedBillingPeriod(e.target.value)}
              className="period-select"
            >
              {BILLING_PERIODS.map(period => (
                <option key={period.value} value={period.value}>
                  {period.label}
                </option>
              ))}
            </select>
          </div>
          <div className="estimated-cost">
            <div className="estimated-cost-label">
              Estimated Cost ({getPeriodLabel(selectedBillingPeriod)})
            </div>
            <div className="estimated-cost-amount">₹{totalCost.toFixed(2)}</div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="tabs-container">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="calculator-content">
        {/* Selected Services Section */}
        {hasSelections() && (
          <div className="selected-services-section">
            <h3 className="section-title">Selected Services</h3>
            {TABS.map(tab => {
              const selectedItems = getSelectedItems(tab.id);
              if (selectedItems.length === 0) return null;
              
              const categoryTotal = getCategoryTotal(tab.id);
              const isExpanded = expandedSections[tab.id] !== false;

              return (
                <div key={tab.id} className="service-section">
                  <div 
                    className="service-section-header"
                    onClick={() => toggleSection(tab.id)}
                  >
                    <div className="service-section-title">{tab.label}</div>
                    <div className="service-section-cost">
                      Estimated Cost ({getPeriodLabel(selectedBillingPeriod)}) ₹{categoryTotal.toFixed(2)}
                      <span className={`expand-icon ${isExpanded ? 'expanded' : ''}`}>▼</span>
                    </div>
                  </div>
                  {isExpanded && (
                    <div className="service-section-content">
                      <div className="service-section-total">
                        ESTIMATED COST ({getPeriodLabel(selectedBillingPeriod).toUpperCase()}) ₹{categoryTotal.toFixed(2)}
                      </div>
                      <div className="service-items-list">
                        {selectedItems.map((item, index) => (
                          <div key={index} className="service-item">
                            <div className="service-item-name">{item.name}</div>
                            <div className="service-item-cost">
                              ₹{item.cost.toFixed(2)} / {getPeriodLabel(selectedBillingPeriod).toLowerCase()}
                            </div>
                            {item.description && (
                              <div className="service-item-description">{item.description}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Service Selection Grid */}
        <div className="services-grid-section">
          <h3 className="section-title">Available Services - {TABS.find(t => t.id === activeTab)?.label}</h3>
          <div className="services-grid">
            {currentOptions.map(item => {
              const isSelected = selections[activeTab].includes(item.id);
              return (
                <div
                  key={item.id}
                  className={`service-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleSelection(activeTab, item.id)}
                >
                  <div className="service-card-header">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleSelection(activeTab, item.id)}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <div className="service-card-title">{item.name}</div>
                  </div>
                  <div className="service-card-description">{item.description || 'No description available'}</div>
                  <div className="service-card-cost">
                    {(() => {
                      let prices = {};
                      try {
                        prices = item.prices ? (typeof item.prices === 'string' ? JSON.parse(item.prices) : item.prices) : {};
                      } catch (e) {
                        prices = {};
                      }
                      const price = prices[selectedBillingPeriod] !== undefined ? prices[selectedBillingPeriod] : item.cost;
                      return `₹${price.toFixed(2)}/${getPeriodLabel(selectedBillingPeriod).toLowerCase()}`;
                    })()}
                  </div>
                  <button className="service-card-button">Load</button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Calculator;

