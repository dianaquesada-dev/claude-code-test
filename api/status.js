/**
 * Vercel Serverless Function - Status API
 * Health check and demo mode detection
 */

export default function handler(req, res) {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    // Check if running in demo mode
    const webhookUrl = process.env.N8N_WEBHOOK_URL;
    const demoMode = !webhookUrl || process.env.DEMO_MODE === 'true';

    res.status(200).json({
        status: 'ok',
        demoMode: demoMode,
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
}
