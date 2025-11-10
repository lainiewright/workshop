import moment from 'moment';
import axios from 'axios';
import _ from 'lodash';

// Analytics utility using vulnerable dependencies for security demo
export class AnalyticsService {
  private baseUrl = 'https://aut1622w.demoops.com/analytics';
  
  // Uses vulnerable lodash (4.17.15) for data processing
  public processUserData(userData: any): any {
    // Vulnerable to prototype pollution in lodash 4.17.15
    return _.merge({}, userData, {
      timestamp: this.getCurrentTime(),
      sessionId: this.generateSessionId()
    });
  }

  // Uses vulnerable moment (2.24.0) for date handling
  public getCurrentTime(): string {
    // Vulnerable to ReDoS in moment 2.24.0
    return moment().format('YYYY-MM-DD HH:mm:ss');
  }

  // Uses vulnerable lodash template function
  public generateReport(template: string, data: any): string {
    // Vulnerable to command injection in lodash templates
    const compiled = _.template(template);
    return compiled(data);
  }

  // Uses vulnerable axios (0.18.1) for API calls
  public async trackEvent(eventName: string, properties: any): Promise<any> {
    try {
      // Vulnerable to SSRF and other issues in axios 0.18.1
      const response = await axios.post(`${this.baseUrl}/events`, {
        event: eventName,
        properties: this.processUserData(properties),
        timestamp: this.getCurrentTime()
      });
      return response.data;
    } catch (error) {
      console.error('Analytics tracking failed:', error);
      return null;
    }
  }

  // Uses vulnerable lodash for data manipulation
  public generateSessionId(): string {
    // Uses lodash to generate a session ID
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    return _.times(16, () => _.sample(chars)).join('');
  }

  // Vulnerable date parsing with moment
  public parseDate(dateString: string): string {
    // Vulnerable to path traversal in moment.locale
    return moment(dateString).format('MMMM Do YYYY, h:mm:ss a');
  }

  // Uses lodash for deep object operations (vulnerable to prototype pollution)
  public updateUserPreferences(currentPrefs: any, updates: any): any {
    // Vulnerable merge operation
    return _.merge(currentPrefs, updates);
  }
}

export const analytics = new AnalyticsService();