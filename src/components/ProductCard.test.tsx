import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ProductCard from '../components/ProductCard';
import { HelloWorldApp } from '../types';

const mockApp: HelloWorldApp = {
  id: '1',
  name: 'Hello Python',
  description: 'A simple Python hello world application',
  price: 9.99,
  language: 'Python',
  difficulty: 'Beginner' as const,
  image: '🐍',
  demoCode: 'print("Hello, World!")',
  features: ['Simple syntax', 'Cross-platform', 'Popular'],
  downloads: 15000,
  rating: 4.8
};

describe('ProductCard', () => {
  const mockOnAddToCart = vi.fn();

  beforeEach(() => {
    mockOnAddToCart.mockClear();
  });

  it('should render product information correctly', () => {
    render(<ProductCard app={mockApp} onAddToCart={mockOnAddToCart} />);
    
    expect(screen.getByText('Hello Python')).toBeInTheDocument();
    expect(screen.getByText('A simple Python hello world application')).toBeInTheDocument();
    expect(screen.getByText('$9.99')).toBeInTheDocument();
    expect(screen.getByText('Python')).toBeInTheDocument();
    expect(screen.getByText('Beginner')).toBeInTheDocument();
    expect(screen.getByText('🐍')).toBeInTheDocument();
    expect(screen.getByText('4.8')).toBeInTheDocument();
    expect(screen.getByText('15,000')).toBeInTheDocument();
  });

  it('should render feature tags', () => {
    render(<ProductCard app={mockApp} onAddToCart={mockOnAddToCart} />);
    
    expect(screen.getByText('Simple syntax')).toBeInTheDocument();
    expect(screen.getByText('Cross-platform')).toBeInTheDocument();
    expect(screen.getByText('Popular')).toBeInTheDocument();
  });

  it('should call onAddToCart when Add to Cart button is clicked', () => {
    render(<ProductCard app={mockApp} onAddToCart={mockOnAddToCart} />);
    
    const addToCartButton = screen.getByText('Add to Cart');
    fireEvent.click(addToCartButton);
    
    expect(mockOnAddToCart).toHaveBeenCalledWith(mockApp);
    expect(mockOnAddToCart).toHaveBeenCalledTimes(1);
  });

  it('should toggle code demo visibility when View Demo button is clicked', () => {
    render(<ProductCard app={mockApp} onAddToCart={mockOnAddToCart} />);
    
    const demoButton = screen.getByText('View Demo');
    
    // Initially, code should not be visible
    expect(screen.queryByText('print("Hello, World!")')).not.toBeInTheDocument();
    
    // Click to show code
    fireEvent.click(demoButton);
    expect(screen.getByText('print("Hello, World!")')).toBeInTheDocument();
    expect(screen.getByText('Hide Code')).toBeInTheDocument();
    
    // Click to hide code
    fireEvent.click(screen.getByText('Hide Code'));
    expect(screen.queryByText('print("Hello, World!")')).not.toBeInTheDocument();
    expect(screen.getByText('View Demo')).toBeInTheDocument();
  });

  it('should apply correct difficulty color', () => {
    const { rerender } = render(<ProductCard app={mockApp} onAddToCart={mockOnAddToCart} />);
    
    // Test Beginner difficulty (green)
    let difficultyElement = screen.getByText('Beginner');
    expect(difficultyElement).toHaveStyle({ backgroundColor: '#10B981' });
    
    // Test Intermediate difficulty (yellow)
    const intermediateApp = { ...mockApp, difficulty: 'Intermediate' as const };
    rerender(<ProductCard app={intermediateApp} onAddToCart={mockOnAddToCart} />);
    difficultyElement = screen.getByText('Intermediate');
    expect(difficultyElement).toHaveStyle({ backgroundColor: '#F59E0B' });
    
    // Test Advanced difficulty (red)
    const advancedApp = { ...mockApp, difficulty: 'Advanced' as const };
    rerender(<ProductCard app={advancedApp} onAddToCart={mockOnAddToCart} />);
    difficultyElement = screen.getByText('Advanced');
    expect(difficultyElement).toHaveStyle({ backgroundColor: '#EF4444' });
  });

  it('should limit features to first 3 items', () => {
    const appWithManyFeatures = {
      ...mockApp,
      features: ['Feature 1', 'Feature 2', 'Feature 3', 'Feature 4', 'Feature 5']
    };
    
    render(<ProductCard app={appWithManyFeatures} onAddToCart={mockOnAddToCart} />);
    
    expect(screen.getByText('Feature 1')).toBeInTheDocument();
    expect(screen.getByText('Feature 2')).toBeInTheDocument();
    expect(screen.getByText('Feature 3')).toBeInTheDocument();
    expect(screen.queryByText('Feature 4')).not.toBeInTheDocument();
    expect(screen.queryByText('Feature 5')).not.toBeInTheDocument();
  });
});