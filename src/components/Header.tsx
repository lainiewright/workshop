import React from 'react';

interface HeaderProps {
  cartItemCount: number;
  onCartClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ cartItemCount, onCartClick }) => {
  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <div className="logo">
            <span className="logo-icon">🏪</span>
            <span className="logo-text">Acme Shops</span>
          </div>
          
          <nav className="nav">
            <a href="#marketplace" className="nav-link">Marketplace</a>
            <a href="#about" className="nav-link">About</a>
            <a href="#support" className="nav-link">Support</a>
          </nav>
          
          <button className="cart-button" onClick={onCartClick}>
            🛒 Cart ({cartItemCount})
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;