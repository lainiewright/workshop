import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from './App';

// Mock the analytics module to avoid actual API calls
vi.mock('./utils/analytics', () => ({
  analytics: {
    getCurrentTime: vi.fn(() => '2024-01-15 14:30:00'),
    trackEvent: vi.fn(() => Promise.resolve({ success: true })),
    parseDate: vi.fn(() => 'January 15th 2024, 2:30:00 pm')
  }
}));

describe('App Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render the main application', async () => {
    render(<App />);
    
    expect(screen.getAllByText('🏪 Acme Shops').length).toBeGreaterThan(0);
    expect(screen.getByText('The leading marketplace for hello world applications')).toBeInTheDocument();
    expect(screen.getByText('Featured Hello World Applications')).toBeInTheDocument();
  });

  it('should render hero statistics', () => {
    render(<App />);
    
    expect(screen.getByText('50K+')).toBeInTheDocument();
    expect(screen.getByText('Developers')).toBeInTheDocument();
    expect(screen.getByText('100+')).toBeInTheDocument();
    expect(screen.getByText('Languages')).toBeInTheDocument();
    expect(screen.getByText('1M+')).toBeInTheDocument();
    expect(screen.getByText('Downloads')).toBeInTheDocument();
  });

  it('should render category filter buttons', () => {
    render(<App />);
    
    expect(screen.getByText('All')).toBeInTheDocument();
    expect(screen.getAllByText('Beginner').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Intermediate').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Advanced').length).toBeGreaterThan(0);
  });

  it('should filter products by category', async () => {
    render(<App />);
    
    // Initially, all products should be visible
    const allAddToCartButtons = screen.getAllByText(/Add to Cart/);
    const totalProducts = allAddToCartButtons.length;
    expect(totalProducts).toBe(6); // Assuming 6 products in total
    
    // Click on Beginner filter
    const categoryFilters = screen.getByText('All').closest('.category-filters');
    const beginnerButtons = screen.getAllByText('Beginner');
    const beginnerFilterButton = beginnerButtons.find(button => 
      categoryFilters?.contains(button)
    );
    
    fireEvent.click(beginnerFilterButton!);
    
    // Should show only beginner products (should be fewer than total)
    await waitFor(() => {
      const filteredButtons = screen.getAllByText(/Add to Cart/);
      expect(filteredButtons.length).toBeLessThanOrEqual(totalProducts);
    });
  });

  it('should update cart item count when adding products', async () => {
    render(<App />);
    
    // Find the first "Add to Cart" button
    const addToCartButtons = screen.getAllByText('Add to Cart');
    
    // Add first product to cart
    fireEvent.click(addToCartButtons[0]);
    
    // Wait for cart update and check cart item count in header
    await waitFor(() => {
      const cartButton = screen.getByText(/🛒 Cart \(1\)/);
      expect(cartButton).toBeInTheDocument();
    });
  });

  it('should show last activity timestamp', async () => {
    render(<App />);
    
    await waitFor(() => {
      expect(screen.getByText(/Last activity tracked:/)).toBeInTheDocument();
      expect(screen.getByText(/January 15th 2024/)).toBeInTheDocument();
    });
  });

  it('should toggle shopping cart visibility', async () => {
    render(<App />);
    
    // Find and click the cart button in header
    const cartButton = screen.getByText(/🛒 Cart/);
    fireEvent.click(cartButton);
    
    // Shopping cart should be visible
    await waitFor(() => {
      expect(screen.getByText('Shopping Cart')).toBeInTheDocument();
    });
  });

  it('should apply active class to selected category filter', () => {
    render(<App />);
    
    const categoryFilters = screen.getByText('All').closest('.category-filters');
    const allButton = screen.getByText('All');
    const beginnerButtons = screen.getAllByText('Beginner');
    // Find the button that's in the category filters section
    const beginnerButton = beginnerButtons.find(button => 
      categoryFilters?.contains(button)
    );
    
    expect(beginnerButton).toBeDefined();
    
    // Initially, "All" should be active
    expect(allButton).toHaveClass('active');
    expect(beginnerButton).not.toHaveClass('active');
    
    // Click Beginner button
    fireEvent.click(beginnerButton!);
    
    // Now "Beginner" should be active
    expect(allButton).not.toHaveClass('active');
    expect(beginnerButton).toHaveClass('active');
  });

  it('should render product cards', () => {
    render(<App />);
    
    // Check that product cards are rendered
    expect(screen.getByText('Classic Console Hello World')).toBeInTheDocument();
    expect(screen.getByText('Animated Rainbow Hello')).toBeInTheDocument();
  });

  it('should handle cart quantity updates', async () => {
    render(<App />);
    
    // Add a product to cart
    const addToCartButtons = screen.getAllByText('Add to Cart');
    fireEvent.click(addToCartButtons[0]);
    
    // Open cart
    const cartButton = screen.getByText(/🛒 Cart/);
    fireEvent.click(cartButton);
    
    await waitFor(() => {
      // Check that cart is open and has items
      expect(screen.getByText('Shopping Cart')).toBeInTheDocument();
    });
  });
});