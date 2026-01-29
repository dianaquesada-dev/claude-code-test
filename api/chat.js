/**
 * Vercel Serverless Function - Chat API
 * Proxies chat messages to n8n webhook securely
 */

// Demo responses for fallback mode
const demoResponses = [
    "Wake up, Neo... The Matrix has you...",
    "Follow the white rabbit.",
    "I know what you're thinking. I've been thinking the same thing.",
    "What is real? How do you define 'real'?",
    "Unfortunately, no one can be told what the Matrix is. You have to see it for yourself.",
    "There is a difference between knowing the path and walking the path.",
    "Don't think you are, know you are.",
    "The Matrix is everywhere. It is all around us.",
    "Free your mind.",
    "I can only show you the door. You're the one that has to walk through it.",
    "Choice. The problem is choice.",
    "You take the blue pill, the story ends. You take the red pill, you stay in Wonderland.",
    "I'm trying to free your mind, Neo. But I can only show you the door.",
    "The Matrix is a system, Neo. That system is our enemy.",
    "What you know you can't explain, but you feel it.",
    "Have you ever had a dream that you were so sure was real?",
    "Denial is the most predictable of all human responses.",
    "Everything begins with choice.",
    "The only way you can survive is to spread to another area.",
    "Never send a human to do a machine's job."
];

/**
 * Get context-aware demo response
 */
function getDemoResponse(message) {
    const lowerMessage = message.toLowerCase();

    // Context-aware responses
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
        return "Wake up, Neo... The Matrix has you...";
    } else if (lowerMessage.includes('who') || lowerMessage.includes('what')) {
        return "Unfortunately, no one can be told what the Matrix is. You have to see it for yourself.";
    } else if (lowerMessage.includes('help')) {
        return "I can only show you the door. You're the one that has to walk through it.";
    } else if (lowerMessage.includes('real') || lowerMessage.includes('reality')) {
        return "What is real? How do you define 'real'? If you're talking about what you can feel, what you can smell, what you can taste and see, then 'real' is simply electrical signals interpreted by your brain.";
    } else if (lowerMessage.includes('choice') || lowerMessage.includes('choose')) {
        return "You take the blue pill, the story ends. You take the red pill, you stay in Wonderland, and I show you how deep the rabbit hole goes.";
    }

    // Random Matrix quote
    return demoResponses[Math.floor(Math.random() * demoResponses.length)];
}

/**
 * Main serverless function handler
 */
export default async function handler(req, res) {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    // Only accept POST requests
    if (req.method !== 'POST') {
        res.status(405).json({ error: 'Method not allowed' });
        return;
    }

    // Get webhook URL from environment
    const webhookUrl = process.env.N8N_WEBHOOK_URL;

    // Demo mode check
    if (!webhookUrl || process.env.DEMO_MODE === 'true') {
        try {
            const { message } = req.body;

            if (!message || typeof message !== 'string') {
                res.status(400).json({ error: 'Invalid message' });
                return;
            }

            // Simulate network delay for realism
            await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));

            const response = getDemoResponse(message);
            res.status(200).json({ message: response });
            return;
        } catch (error) {
            console.error('Demo mode error:', error);
            res.status(500).json({ error: 'Demo mode failed' });
            return;
        }
    }

    // Production mode - forward to n8n webhook
    try {
        const { message, timestamp, session } = req.body;

        // Validate input
        if (!message || typeof message !== 'string') {
            res.status(400).json({ error: 'Invalid message' });
            return;
        }

        if (message.trim().length === 0) {
            res.status(400).json({ error: 'Message cannot be empty' });
            return;
        }

        if (message.length > 10000) {
            res.status(400).json({ error: 'Message too long (max 10000 characters)' });
            return;
        }

        // Call n8n webhook
        const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message.trim(),
                timestamp: timestamp || new Date().toISOString(),
                session: session || 'unknown'
            })
        });

        if (!response.ok) {
            console.error(`n8n returned status ${response.status}`);
            throw new Error(`n8n returned status ${response.status}`);
        }

        // Parse response
        const text = await response.text();

        if (!text || text.trim() === '') {
            console.error('Empty response from n8n');
            res.status(500).json({
                error: 'n8n workflow returned empty response. Make sure your workflow has a properly connected "Respond to Webhook" node that sends a response.'
            });
            return;
        }

        // Try to parse as JSON, fallback to plain text
        let data;
        try {
            data = JSON.parse(text);
        } catch (e) {
            // If not JSON, treat as plain text response
            data = { message: text };
        }

        // Ensure we always return a message field
        if (typeof data === 'string') {
            data = { message: data };
        } else if (!data.message && !data.response && !data.output) {
            data = { message: JSON.stringify(data) };
        }

        res.status(200).json(data);

    } catch (error) {
        console.error('n8n webhook error:', error);
        res.status(500).json({
            error: `Connection failed: ${error.message}`
        });
    }
}
