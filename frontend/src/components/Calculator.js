import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Calculator.css';
import API_URL from '../config';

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
  const [categoryBillingPeriods, setCategoryBillingPeriods] = useState({
    platforms: 'month',
    operatingSystems: 'month',
    apps: 'month',
    products: 'month',
    additionalServices: 'month'
  });

  useEffect(() => {
    fetchOptions();
  }, []);

  useEffect(() => {
    if (hasSelections()) {
      calculateCost();
    } else {
      setCostBreakdown(null);
    }
  }, [selections, categoryBillingPeriods]);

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
        billingPeriods: categoryBillingPeriods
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
    
    const breakdownItems = costBreakdown[categoryKey] || [];
    const selectedIds = selections[category];
    
    // Ensure each item has an ID - if missing, try to find it from options
    return breakdownItems.map(item => {
      if (!item.id && options[category]) {
        const matchingOption = options[category].find(opt => opt.name === item.name);
        if (matchingOption) {
          return { ...item, id: matchingOption.id };
        }
      }
      return item;
    }).filter(item => {
      // Only return items that are actually selected
      return item.id && selectedIds.includes(item.id);
    });
  };

  const getCategoryTotal = (category) => {
    const items = getSelectedItems(category);
    return items.reduce((sum, item) => {
      // Use finalAmount if available (includes tax), otherwise use cost
      return sum + (item.finalAmount || item.cost || 0);
    }, 0);
  };

  const handleCategoryBillingPeriodChange = (category, period) => {
    setCategoryBillingPeriods(prev => ({
      ...prev,
      [category]: period
    }));
  };

  const totalCost = costBreakdown ? (() => {
    if (costBreakdown.taxBreakdown && costBreakdown.taxBreakdown.grandTotal > 0) {
      return costBreakdown.taxBreakdown.grandTotal;
    }
    let total = 0;
    TABS.forEach(tab => {
      total += getCategoryTotal(tab.id);
    });
    return total;
  })() : 0;
  
  const taxBreakdown = costBreakdown?.taxBreakdown || null;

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
          <div className="estimated-cost">
            <div className="estimated-cost-label">
              Total Estimated Cost
            </div>
            <div className="estimated-cost-amount">₹{totalCost.toFixed(2)}</div>
            {costBreakdown && costBreakdown.taxBreakdown && (
              <div className="tax-breakdown-summary">
                <div className="tax-line">
                  <span>Non-Taxable:</span>
                  <span>₹{costBreakdown.taxBreakdown.nonTaxable.toFixed(2)}</span>
                </div>
                <div className="tax-line">
                  <span>Taxable Amount:</span>
                  <span>₹{costBreakdown.taxBreakdown.taxable.toFixed(2)}</span>
                </div>
                {(costBreakdown.taxBreakdown.cgst > 0 || costBreakdown.taxBreakdown.sgst > 0) && (
                  <>
                    <div className="tax-line">
                      <span>CGST:</span>
                      <span>₹{costBreakdown.taxBreakdown.cgst.toFixed(2)}</span>
                    </div>
                    <div className="tax-line">
                      <span>SGST:</span>
                      <span>₹{costBreakdown.taxBreakdown.sgst.toFixed(2)}</span>
                    </div>
                  </>
                )}
                {costBreakdown.taxBreakdown.igst > 0 && (
                  <div className="tax-line">
                    <span>IGST:</span>
                    <span>₹{costBreakdown.taxBreakdown.igst.toFixed(2)}</span>
                  </div>
                )}
                <div className="tax-line grand-total">
                  <span>Grand Total:</span>
                  <span>₹{costBreakdown.taxBreakdown.grandTotal.toFixed(2)}</span>
                </div>
              </div>
            )}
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

              const categoryPeriod = categoryBillingPeriods[tab.id] || 'month';
              return (
                <div key={tab.id} className="service-section">
                  <div 
                    className="service-section-header"
                    onClick={() => toggleSection(tab.id)}
                  >
                    <div className="service-section-title">{tab.label}</div>
                    <div className="service-section-cost">
                      Estimated Cost ({getPeriodLabel(categoryPeriod)}) ₹{categoryTotal.toFixed(2)}
                      <span className={`expand-icon ${isExpanded ? 'expanded' : ''}`}>▼</span>
                    </div>
                  </div>
                  {isExpanded && (
                    <div className="service-section-content">
                      <div className="service-section-controls">
                        <div className="category-billing-selector">
                          <label>Billing Period for {tab.label}:</label>
                          <select
                            value={categoryPeriod}
                            onChange={(e) => {
                              e.stopPropagation();
                              handleCategoryBillingPeriodChange(tab.id, e.target.value);
                            }}
                            onClick={(e) => e.stopPropagation()}
                            className="period-select"
                          >
                            {BILLING_PERIODS.map(period => (
                              <option key={period.value} value={period.value}>
                                {period.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="service-section-total">
                          ESTIMATED COST ({getPeriodLabel(categoryPeriod).toUpperCase()}) ₹{categoryTotal.toFixed(2)}
                        </div>
                      </div>
                      <div className="service-items-list">
                        {selectedItems.map((item, index) => {
                          // Get the item ID - either from item.id or find it from options
                          let itemId = item.id;
                          if (!itemId) {
                            // Fallback: find ID by matching name in options
                            const matchingOption = options[tab.id]?.find(opt => opt.name === item.name);
                            itemId = matchingOption?.id;
                          }
                          
                          return (
                            <div key={itemId || index} className="service-item">
                              <div className="service-item-content">
                                <div className="service-item-name">{item.name}</div>
                                <div className="service-item-cost">
                                  {item.finalAmount !== undefined && item.finalAmount !== item.cost ? (
                                    <>
                                      <span className="original-cost">₹{item.cost.toFixed(2)}</span>
                                      <span className="final-cost">₹{item.finalAmount.toFixed(2)}</span>
                                      {item.gst && (
                                        <span className="tax-info">
                                          {item.taxType === 'inclusive' ? '(Incl. Tax)' : '(Excl. Tax)'} 
                                          {item.taxRate > 0 && ` @${item.taxRate}%`}
                                        </span>
                                      )}
                                    </>
                                  ) : (
                                    `₹${item.cost.toFixed(2)}`
                                  )} / {getPeriodLabel(categoryPeriod).toLowerCase()}
                                </div>
                                {item.description && (
                                  <div className="service-item-description">{item.description}</div>
                                )}
                              </div>
                              <button
                                className="service-item-remove"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  e.preventDefault();
                                  if (itemId) {
                                    // Ensure ID is a number to match selection format
                                    const idToRemove = typeof itemId === 'string' ? parseInt(itemId, 10) : itemId;
                                    console.log('Removing item:', idToRemove, 'from category:', tab.id, 'Current selections:', selections[tab.id]);
                                    handleSelection(tab.id, idToRemove);
                                  } else {
                                    console.error('Item ID not found for:', item.name, 'Item:', item);
                                  }
                                }}
                                title="Remove service"
                                type="button"
                              >
                                ✕ Remove
                              </button>
                            </div>
                          );
                        })}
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
                      const categoryPeriod = categoryBillingPeriods[activeTab] || 'month';
                      const price = prices[categoryPeriod] !== undefined ? prices[categoryPeriod] : item.cost;
                      return `₹${price.toFixed(2)}/${getPeriodLabel(categoryPeriod).toLowerCase()}`;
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

