import React from 'react';
import './CostDisplay.css';

function CostDisplay({ breakdown }) {
  if (!breakdown) {
    return (
      <div className="cost-display">
        <h2>Cost Estimation</h2>
        <p className="no-selection">Select services to see cost estimation</p>
      </div>
    );
  }

  const formatCategory = (items, title) => {
    if (!items || items.length === 0) return null;
    
    return (
      <div className="breakdown-category">
        <h4>{title}</h4>
        <ul>
          {items.map((item, index) => (
            <li key={index}>
              <span className="item-name">{item.name}</span>
              <span className="item-cost">₹{item.cost.toFixed(2)}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <div className="cost-display">
      <h2>Cost Estimation</h2>
      
      <div className="breakdown">
        {formatCategory(breakdown.platforms, 'Platforms')}
        {formatCategory(breakdown.operatingSystems, 'Operating Systems')}
        {formatCategory(breakdown.apps, 'Apps')}
        {formatCategory(breakdown.products, 'Products')}
        {formatCategory(breakdown.additionalServices, 'Additional Services')}
      </div>

      <div className="total-cost">
        <div className="total-label">Total Estimated Cost</div>
        <div className="total-amount">₹{breakdown.total.toFixed(2)}</div>
      </div>
    </div>
  );
}

export default CostDisplay;

