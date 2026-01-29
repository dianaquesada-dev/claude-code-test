# Matrix Terminal - n8n Chatbot Interface

A Matrix-style terminal interface for interacting with an n8n chatbot. Features authentic CRT effects, typing animations, and a command-line interface aesthetic.

## Features

- **Matrix Aesthetic**: Green monospace text on black background with CRT effects
- **Visual Effects**: Scanlines, screen flicker, text glow, and vignette
- **Typing Animation**: Bot responses appear character-by-character
- **Demo Mode**: Works immediately with Matrix-themed mock responses
- **n8n Integration**: Easy webhook configuration for real chatbot connection
- **Command History**: Navigate previous commands with arrow keys
- **No Build Process**: Pure HTML/CSS/JS - works instantly

## Quick Start

### Option 1: Demo Mode (Local)

1. Open `index.html` in your browser (or use a local server)
2. Start chatting! The terminal runs in demo mode with Matrix-themed responses
3. No configuration needed

### Option 2: Deploy to Vercel (Recommended for Production)

1. Fork or clone this repository
2. Push to GitHub
3. Import to Vercel and set environment variable `N8N_WEBHOOK_URL`
4. Your chatbot is live with secure n8n integration!

## Built-in Commands

- `help` - Display available commands
- `clear` - Clear terminal output
- `history` - Show command history
- `status` - Display connection status and session info

All other input is sent to your chatbot.

## Deployment to Vercel

This application is designed for secure deployment to Vercel with n8n webhook integration.

### Prerequisites
- GitHub account
- Vercel account (free tier works)
- n8n webhook URL

### Deployment Steps

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Matrix terminal chatbot"
   git remote add origin <your-github-repo-url>
   git branch -M main
   git push -u origin main
   ```

2. **Deploy to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New Project"
   - Import your GitHub repository
   - Framework Preset: "Other" (no framework needed)
   - Leave build settings empty

3. **Set Environment Variable**:
   - In Vercel dashboard, go to Settings → Environment Variables
   - Add variable:
     - **Key**: `N8N_WEBHOOK_URL`
     - **Value**: Your n8n webhook URL
     - **Environment**: Production, Preview, Development (all three)

4. **Deploy**:
   - Click "Deploy"
   - Wait for deployment to complete
   - Your chatbot is live!

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `N8N_WEBHOOK_URL` | Yes | Your n8n webhook endpoint URL |
| `DEMO_MODE` | No | Set to `true` to force demo mode |

### Local Development with Vercel

To test locally with Vercel's serverless functions:

```bash
# Create .env.local file
echo "N8N_WEBHOOK_URL=https://your-webhook-url" > .env.local

# Install Vercel CLI
npm i -g vercel

# Run dev server
vercel dev

# Access at http://localhost:3000
```

Note: `.env.local` is in `.gitignore` and will never be committed.

### Security Features

- Webhook URL stored server-side (never exposed to client)
- No secrets committed to Git
- Serverless function validates all inputs
- CORS properly configured
- Demo mode fallback if env var not set

## n8n Webhook Setup

### Request Format

Your n8n webhook will receive POST requests with this JSON structure:

```json
{
  "message": "user message text",
  "timestamp": "2026-01-29T10:00:00.000Z",
  "session": "session_1706526000000_abc123"
}
```

### Response Format

Your n8n workflow should return responses in one of these formats:

**Simple string:**
```json
"Bot response text"
```

**JSON object with message field:**
```json
{
  "message": "Bot response text"
}
```

**JSON object with response field:**
```json
{
  "response": "Bot response text"
}
```

**JSON object with output field:**
```json
{
  "output": "Bot response text"
}
```

### Important Notes

- **No CORS Configuration Needed**: When deployed to Vercel, your n8n webhook does NOT need CORS headers because requests come from the serverless function (server-to-server), not from the browser.
- **Webhook Response**: Ensure your n8n workflow has a properly connected "Respond to Webhook" node that returns a response.
- **Response Format**: The serverless function handles multiple response formats automatically (see above).

## File Structure

```
ClaudeCodeTest/
├── index.html              # Main entry point
├── css/
│   ├── matrix.css         # Core theme and layout
│   └── effects.css        # CRT effects and animations
├── js/
│   ├── config.js          # Configuration management
│   ├── n8n-client.js      # API client (calls serverless functions)
│   ├── typing-animator.js # Character-by-character typing
│   └── terminal.js        # Main controller
├── api/
│   ├── chat.js            # Serverless function (proxies to n8n)
│   └── status.js          # Health check endpoint
├── vercel.json            # Vercel deployment configuration
├── .gitignore             # Prevents committing secrets
├── .env.example           # Environment variable template
├── README.md              # This file
└── CLAUDE.md              # Claude Code guidance
```

## Customization

### Changing Colors

Edit CSS custom properties in `css/matrix.css`:

```css
:root {
    --matrix-green: #00FF00;      /* Main text color */
    --matrix-dark-green: #008F11; /* Secondary color */
    --matrix-black: #0D0208;      /* Background color */
}
```

### Adjusting Typing Speed

Edit `js/config.js`:

```javascript
typingSpeed: 30,           // Base speed (ms per character)
typingSpeedVariation: 20,  // Random variation (±ms)
```

### Modifying Effects

Edit `css/effects.css` to adjust:
- Scanline speed and intensity
- Screen flicker frequency
- Text glow strength
- Vignette darkness

## Browser Compatibility

Works in all modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

Requires ES6 module support (all browsers since ~2020).

## Deployment

### Local Usage
Simply open `index.html` in your browser.

### Static Hosting
Upload all files to any static hosting service:
- GitHub Pages
- Netlify
- Vercel
- Any web server

No server-side processing required!

### Single File Option
For maximum portability, you can inline all CSS and JS into `index.html`.

## Troubleshooting

### Bot not responding
- Check browser console for errors (F12 → Console)
- Verify webhook URL is correct
- Ensure n8n webhook is running and accessible
- Check CORS headers are configured in n8n

### Typing animation too fast/slow
- Edit `typingSpeed` in `js/config.js`
- Reduce for faster, increase for slower

### Visual effects too intense
- Edit `css/effects.css`
- Reduce opacity values
- Adjust animation timing

### Cursor position incorrect
- This can happen with custom fonts
- Ensure monospace font is loading correctly
- Check browser zoom is at 100%

## Development

The code is organized into modular ES6 files:

- **config.js**: Manages localStorage and settings
- **n8n-client.js**: Handles webhook communication and demo mode
- **typing-animator.js**: Character-by-character animation engine
- **terminal.js**: Main controller coordinating all components

All code is vanilla JavaScript with no dependencies or build process.

## License

This project is open source and available for any use.

## Credits

Inspired by The Matrix (1999) and classic terminal interfaces.
