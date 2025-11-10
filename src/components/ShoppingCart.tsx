import React from 'react';
import { CartItem } from '../types';

interface ShoppingCartProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  total: number;
  onRemoveItem: (appId: string) => void;
  onUpdateQuantity: (appId: string, quantity: number) => void;
}

const ShoppingCart: React.FC<ShoppingCartProps> = ({ 
  isOpen, 
  onClose, 
  items, 
  total, 
  onRemoveItem, 
  onUpdateQuantity 
}) => {
  if (!isOpen) return null;

  const handleCheckout = () => {
    alert('Thank you for your purchase! Your hello world applications will be available for download shortly.');
    // In a real app, this would integrate with a payment processor
  };

  return (
    <div className="cart-overlay">
      <div className="cart-sidebar">
        <div className="cart-header">
          <h2>Shopping Cart</h2>
          <button className="close-button" onClick={onClose}>✕</button>
        </div>
        
        <div className="cart-content">
          {items.length === 0 ? (
            <div className="empty-cart">
              <p>Your cart is empty</p>
              <p>Browse our marketplace to find amazing hello world applications!</p>
            </div>
          ) : (
            <>
              <div className="cart-items">
                {items.map(item => (
                  <div key={item.app.id} className="cart-item">
                    <div className="cart-item-info">
                      <div className="cart-item-icon">{item.app.image}</div>
                      <div className="cart-item-details">
                        <h4>{item.app.name}</h4>
                        <p className="cart-item-price">${item.app.price}</p>
                      </div>
                    </div>
                    
                    <div className="cart-item-controls">
                      <div className="quantity-controls">
                        <button 
                          onClick={() => onUpdateQuantity(item.app.id, item.quantity - 1)}
                        >
                          -
                        </button>
                        <span>{item.quantity}</span>
                        <button 
                          onClick={() => onUpdateQuantity(item.app.id, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <button 
                        className="remove-button"
                        onClick={() => onRemoveItem(item.app.id)}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="cart-summary">
                <div className="cart-total">
                  <strong>Total: ${total.toFixed(2)}</strong>
                </div>
                <button className="checkout-button" onClick={handleCheckout}>
                  Checkout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShoppingCart;