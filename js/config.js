// Configuration module
const Config = {
    // API endpoints (serverless functions)
    apiEndpoint: '/api/chat',
    statusEndpoint: '/api/status',

    // UI configuration
    typingSpeed: 30, // milliseconds per character
    typingSpeedVariation: 20, // random variation for natural feel
    maxHistorySize: 50,

    // Development mode detection
    isDevelopment() {
        return window.location.hostname === 'localhost' ||
               window.location.hostname === '127.0.0.1';
    },

    // Get API endpoint
    getApiEndpoint() {
        return this.apiEndpoint;
    },

    // Get status endpoint
    getStatusEndpoint() {
        return this.statusEndpoint;
    }
};

export default Config;
