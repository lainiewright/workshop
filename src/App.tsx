import { useState, useEffect } from 'react';
import { HelloWorldApp, CartItem } from './types';
import { helloWorldApps } from './data/apps';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import ShoppingCart from './components/ShoppingCart';
import Footer from './components/Footer';
import { analytics } from './utils/analytics';
import './App.css';

function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [lastActivity, setLastActivity] = useState<string>('');

  // Initialize analytics on component mount (uses vulnerable dependencies)
  useEffect(() => {
    const initAnalytics = async () => {
      const currentTime = analytics.getCurrentTime();
      setLastActivity(currentTime);
      
      // Track page view with vulnerable analytics service
      await analytics.trackEvent('page_view', {
        page: 'marketplace',
        userAgent: navigator.userAgent,
        timestamp: currentTime
      });
    };

    initAnalytics();
  }, []);

  const addToCart = async (app: HelloWorldApp) => {
    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.app.id === app.id);
      if (existingItem) {
        return prevItems.map(item =>
          item.app.id === app.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevItems, { app, quantity: 1 }];
    });

    // Track add to cart event using vulnerable analytics
    await analytics.trackEvent('add_to_cart', {
      productId: app.id,
      productName: app.name,
      price: app.price,
      category: app.difficulty
    });
  };

  const removeFromCart = (appId: string) => {
    setCartItems(prevItems => prevItems.filter(item => item.app.id !== appId));
  };

  const updateQuantity = (appId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(appId);
      return;
    }
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.app.id === appId 
          ? { ...item, quantity }
          : item
      )
    );
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + (item.app.price * item.quantity), 0);
  };

  const getCartItemCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  const filteredApps = selectedCategory === 'all' 
    ? helloWorldApps 
    : helloWorldApps.filter(app => 
        app.difficulty.toLowerCase() === selectedCategory.toLowerCase()
      );

  return (
    <div className="app">
      <Header 
        cartItemCount={getCartItemCount()}
        onCartClick={() => setIsCartOpen(true)}
      />
      
      <main className="main">
        <section className="hero">
          <div className="hero-content">
            <h1>🏪 Acme Shops</h1>
            <p>The leading marketplace for hello world applications</p>
            <div className="hero-stats">
              <div className="stat">
                <span className="stat-number">50K+</span>
                <span className="stat-label">Developers</span>
              </div>
              <div className="stat">
                <span className="stat-number">100+</span>
                <span className="stat-label">Languages</span>
              </div>
              <div className="stat">
                <span className="stat-number">1M+</span>
                <span className="stat-label">Downloads</span>
              </div>
            </div>
            {lastActivity && (
              <div className="last-activity">
                <small>Last activity tracked: {analytics.parseDate(lastActivity)}</small>
              </div>
            )}
          </div>
        </section>

        <section className="marketplace">
          <div className="container">
            <div className="marketplace-header">
              <h2>Featured Hello World Applications</h2>
              <div className="category-filters">
                <button 
                  className={selectedCategory === 'all' ? 'active' : ''}
                  onClick={() => setSelectedCategory('all')}
                >
                  All
                </button>
                <button 
                  className={selectedCategory === 'beginner' ? 'active' : ''}
                  onClick={() => setSelectedCategory('beginner')}
                >
                  Beginner
                </button>
                <button 
                  className={selectedCategory === 'intermediate' ? 'active' : ''}
                  onClick={() => setSelectedCategory('intermediate')}
                >
                  Intermediate
                </button>
                <button 
                  className={selectedCategory === 'advanced' ? 'active' : ''}
                  onClick={() => setSelectedCategory('advanced')}
                >
                  Advanced
                </button>
              </div>
            </div>
            
            <div className="products-grid">
              {filteredApps.map(app => (
                <ProductCard 
                  key={app.id} 
                  app={app} 
                  onAddToCart={addToCart}
                />
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <ShoppingCart
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        total={getCartTotal()}
        onRemoveItem={removeFromCart}
        onUpdateQuantity={updateQuantity}
      />
    </div>
  );
}

export default App;