import { describe, it, expect } from 'vitest';
import type { HelloWorldApp, CartItem, ShoppingCart } from '../types';

describe('Type Definitions', () => {
  describe('HelloWorldApp', () => {
    it('should have all required properties', () => {
      const app: HelloWorldApp = {
        id: '1',
        name: 'Test App',
        description: 'A test application',
        price: 9.99,
        language: 'TypeScript',
        difficulty: 'Beginner',
        image: '🚀',
        demoCode: 'console.log("Hello World");',
        features: ['Feature 1', 'Feature 2'],
        downloads: 1000,
        rating: 4.5
      };

      expect(app.id).toBe('1');
      expect(app.name).toBe('Test App');
      expect(app.difficulty).toBe('Beginner');
      expect(typeof app.price).toBe('number');
      expect(Array.isArray(app.features)).toBe(true);
    });

    it('should only allow valid difficulty levels', () => {
      const validDifficulties: Array<HelloWorldApp['difficulty']> = [
        'Beginner',
        'Intermediate', 
        'Advanced'
      ];

      validDifficulties.forEach(difficulty => {
        const app: HelloWorldApp = {
          id: '1',
          name: 'Test App',
          description: 'A test application',
          price: 9.99,
          language: 'TypeScript',
          difficulty,
          image: '🚀',
          demoCode: 'console.log("Hello World");',
          features: ['Feature 1'],
          downloads: 1000,
          rating: 4.5
        };
        
        expect(['Beginner', 'Intermediate', 'Advanced']).toContain(app.difficulty);
      });
    });
  });

  describe('CartItem', () => {
    it('should contain app and quantity properties', () => {
      const app: HelloWorldApp = {
        id: '1',
        name: 'Test App',
        description: 'A test application',
        price: 9.99,
        language: 'TypeScript',
        difficulty: 'Beginner',
        image: '🚀',
        demoCode: 'console.log("Hello World");',
        features: ['Feature 1'],
        downloads: 1000,
        rating: 4.5
      };

      const cartItem: CartItem = {
        app,
        quantity: 2
      };

      expect(cartItem.app).toBe(app);
      expect(cartItem.quantity).toBe(2);
      expect(typeof cartItem.quantity).toBe('number');
    });
  });

  describe('ShoppingCart', () => {
    it('should contain items and total properties', () => {
      const cart: ShoppingCart = {
        items: [],
        total: 0
      };

      expect(Array.isArray(cart.items)).toBe(true);
      expect(typeof cart.total).toBe('number');
    });
  });
});