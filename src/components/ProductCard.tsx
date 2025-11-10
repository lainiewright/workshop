import React, { useState } from 'react';
import { HelloWorldApp } from '../types';

interface ProductCardProps {
  app: HelloWorldApp;
  onAddToCart: (app: HelloWorldApp) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ app, onAddToCart }) => {
  const [showCode, setShowCode] = useState(false);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return '#10B981';
      case 'Intermediate': return '#F59E0B';
      case 'Advanced': return '#EF4444';
      default: return '#6B7280';
    }
  };

  return (
    <div className="product-card">
      <div className="product-header">
        <div className="product-icon">{app.image}</div>
        <div className="product-meta">
          <h3 className="product-name">{app.name}</h3>
          <div className="product-info">
            <span className="language">{app.language}</span>
            <span 
              className="difficulty" 
              style={{ backgroundColor: getDifficultyColor(app.difficulty) }}
            >
              {app.difficulty}
            </span>
          </div>
        </div>
        <div className="product-price">${app.price}</div>
      </div>
      
      <p className="product-description">{app.description}</p>
      
      <div className="product-stats">
        <div className="stat">
          <span className="stat-icon">⭐</span>
          <span>{app.rating}</span>
        </div>
        <div className="stat">
          <span className="stat-icon">📥</span>
          <span>{app.downloads.toLocaleString()}</span>
        </div>
      </div>
      
      <div className="product-features">
        {app.features.slice(0, 3).map((feature, index) => (
          <span key={index} className="feature-tag">{feature}</span>
        ))}
      </div>
      
      <div className="product-actions">
        <button 
          className="demo-button"
          onClick={() => setShowCode(!showCode)}
        >
          {showCode ? 'Hide Code' : 'View Demo'}
        </button>
        <button 
          className="add-to-cart-button"
          onClick={() => onAddToCart(app)}
        >
          Add to Cart
        </button>
      </div>
      
      {showCode && (
        <div className="code-demo">
          <pre><code>{app.demoCode}</code></pre>
        </div>
      )}
    </div>
  );
};

export default ProductCard;