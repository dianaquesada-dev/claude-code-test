import Config from './config.js';

class N8nClient {
    constructor() {
        this.isProcessing = false;
        this.demoMode = null; // Will be determined by server
    }

    /**
     * Send message to serverless API (which proxies to n8n)
     * @param {string} message - User message
     * @returns {Promise<string>} - Bot response
     */
    async sendMessage(message) {
        this.isProcessing = true;

        try {
            // Call serverless function instead of direct webhook
            const response = await fetch(Config.getApiEndpoint(), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: message,
                    timestamp: new Date().toISOString(),
                    session: this.getSessionId()
                })
            });

            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }

            const data = await response.json();

            // Handle error responses
            if (data.error) {
                throw new Error(data.error);
            }

            // Extract message from response
            let botMessage;
            if (typeof data === 'string') {
                botMessage = data;
            } else if (data.message) {
                botMessage = data.message;
            } else if (data.response) {
                botMessage = data.response;
            } else if (data.output) {
                botMessage = data.output;
            } else {
                botMessage = JSON.stringify(data);
            }

            return botMessage;

        } catch (error) {
            console.error('API error:', error);
            throw new Error(`Connection failed: ${error.message}`);
        } finally {
            this.isProcessing = false;
        }
    }

    /**
     * Check if running in demo mode (call status endpoint)
     * @returns {Promise<boolean>}
     */
    async checkDemoMode() {
        try {
            const response = await fetch(Config.getStatusEndpoint());
            if (!response.ok) {
                // If status check fails, assume demo mode
                this.demoMode = true;
                return true;
            }

            const data = await response.json();
            this.demoMode = data.demoMode === true;
            return this.demoMode;
        } catch (error) {
            console.error('Status check failed:', error);
            // If status check fails, assume demo mode
            this.demoMode = true;
            return true;
        }
    }

    /**
     * Check if running in demo mode
     * @returns {boolean}
     */
    isDemoMode() {
        return this.demoMode === true;
    }

    /**
     * Get or create session ID for conversation tracking
     * @returns {string}
     */
    getSessionId() {
        let sessionId = sessionStorage.getItem('matrix_session_id');
        if (!sessionId) {
            sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            sessionStorage.setItem('matrix_session_id', sessionId);
        }
        return sessionId;
    }

    /**
     * Test connection
     * @returns {Promise<boolean>}
     */
    async testConnection() {
        try {
            await this.sendMessage('ping');
            return true;
        } catch (error) {
            return false;
        }
    }
}

export default N8nClient;
