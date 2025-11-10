import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AnalyticsService } from '../utils/analytics';

// Mock axios to avoid actual network calls
vi.mock('axios', () => ({
  default: {
    post: vi.fn(() => Promise.resolve({ data: { success: true } }))
  }
}));

describe('AnalyticsService', () => {
  let analytics: AnalyticsService;

  beforeEach(() => {
    analytics = new AnalyticsService();
  });

  describe('getCurrentTime', () => {
    it('should return a formatted timestamp', () => {
      const result = analytics.getCurrentTime();
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
    });
  });

  describe('generateSessionId', () => {
    it('should generate a 16 character session ID', () => {
      const sessionId = analytics.generateSessionId();
      expect(sessionId).toHaveLength(16);
      expect(sessionId).toMatch(/^[A-Za-z0-9]+$/);
    });

    it('should generate unique session IDs', () => {
      const id1 = analytics.generateSessionId();
      const id2 = analytics.generateSessionId();
      expect(id1).not.toBe(id2);
    });
  });

  describe('parseDate', () => {
    it('should parse and format date string', () => {
      const dateString = '2024-01-15 14:30:00';
      const result = analytics.parseDate(dateString);
      expect(result).toContain('January');
      expect(result).toContain('15th');
      expect(result).toContain('2024');
    });
  });

  describe('processUserData', () => {
    it('should merge user data with timestamp and session ID', () => {
      const userData = { userId: '123', action: 'click' };
      const result = analytics.processUserData(userData);
      
      expect(result).toMatchObject(userData);
      expect(result).toHaveProperty('timestamp');
      expect(result).toHaveProperty('sessionId');
      expect(typeof result.timestamp).toBe('string');
      expect(typeof result.sessionId).toBe('string');
    });
  });

  describe('updateUserPreferences', () => {
    it('should merge user preferences', () => {
      const currentPrefs = { theme: 'dark', notifications: true };
      const updates = { language: 'en', theme: 'light' };
      
      const result = analytics.updateUserPreferences(currentPrefs, updates);
      
      expect(result).toEqual({
        theme: 'light',
        notifications: true,
        language: 'en'
      });
    });
  });

  describe('generateReport', () => {
    it('should generate report from template and data', () => {
      const template = 'User <%= name %> has <%= count %> items';
      const data = { name: 'John', count: 5 };
      
      const result = analytics.generateReport(template, data);
      
      expect(result).toBe('User John has 5 items');
    });
  });
});