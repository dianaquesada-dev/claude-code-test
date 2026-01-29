# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Matrix Terminal is a web-based chatbot interface with a Matrix movie-inspired terminal aesthetic. It provides a frontend for an n8n chatbot webhook, featuring CRT effects (scanlines, screen flicker, text glow), character-by-character typing animations, and a command-line interface.

The project runs in demo mode by default (with Matrix-themed mock responses) and can be easily configured to connect to a real n8n webhook.

## Development Commands

This is a vanilla HTML/CSS/JS project with no build process or dependencies.

- **Run locally**: Open [index.html](index.html) in a browser (or use a local server)
- **Test**: Manual testing - open [index.html](index.html) and interact with the terminal
- **Deploy**: Upload all files to any static hosting service (no build needed)

## Architecture

### File Structure
- [index.html](index.html) - Main entry point with terminal HTML structure
- [css/matrix.css](css/matrix.css) - Core Matrix theme, layout, and responsive design
- [css/effects.css](css/effects.css) - CRT visual effects (scanlines, flicker, glow, vignette)
- [js/config.js](js/config.js) - Configuration management (localStorage for webhook URL)
- [js/n8n-client.js](js/n8n-client.js) - Webhook communication with demo mode fallback
- [js/typing-animator.js](js/typing-animator.js) - Character-by-character typing animation
- [js/terminal.js](js/terminal.js) - Main controller coordinating all components

### Key Components

**Terminal Controller** ([js/terminal.js](js/terminal.js)):
- Orchestrates all terminal functionality
- Handles user input and command processing
- Manages command history (arrow key navigation)
- Built-in commands: help, config, clear, history, status
- Updates UI and status indicator

**n8n Client** ([js/n8n-client.js](js/n8n-client.js)):
- Dual mode: demo (Matrix quotes) and webhook (real n8n connection)
- Demo mode provides 20+ context-aware Matrix-themed responses
- Webhook mode sends POST requests with message, timestamp, session
- Flexible response parsing (handles multiple JSON formats)
- Session ID tracking for conversation continuity

**Typing Animator** ([js/typing-animator.js](js/typing-animator.js)):
- Character-by-character text reveal
- Variable timing (30ms ± 20ms) for natural feel
- Visible typing cursor during animation
- Non-blocking async implementation

**Configuration** ([js/config.js](js/config.js)):
- Manages webhook URL via localStorage
- Typing speed settings (customizable)
- Command history size limit (50 commands)

### Design Decisions

1. **No Build Process**: Vanilla JS with ES6 modules for simplicity and instant deployment
2. **Demo Mode First**: Works immediately without configuration for easy testing/showcase
3. **Flexible n8n Integration**: Parses multiple response formats for n8n compatibility
4. **Pure CSS Effects**: All visual effects use CSS animations (no canvas/WebGL) for performance
5. **Modular Architecture**: Each JS file has single responsibility for maintainability
6. **localStorage**: Webhook URL persists across sessions
7. **sessionStorage**: Session ID tracks conversations within browser session

### Visual Effects

All CRT effects are implemented in [css/effects.css](css/effects.css):
- **Scanlines**: Linear gradient animated vertically (4px pattern, 8s cycle)
- **Screen Flicker**: Opacity animation (97-100%, 5s irregular cycle)
- **Text Glow**: Multiple text-shadow layers with Matrix green
- **Vignette**: Radial gradient darkening edges
- **Power-on Animation**: Terminal "boots up" with vertical expansion (0.5s)

### n8n Webhook Requirements

**Expected Request Format**:
```json
{
  "message": "user message text",
  "timestamp": "2026-01-29T10:00:00.000Z",
  "session": "session_1706526000000_abc123"
}
```

**Expected Response Format** (any of these):
- String: `"Bot response"`
- JSON: `{"message": "Bot response"}`
- JSON: `{"response": "Bot response"}`
- JSON: `{"output": "Bot response"}`

**CORS**: Webhook must include CORS headers (Access-Control-Allow-Origin: *)

### Customization

- **Colors**: Edit CSS custom properties in [css/matrix.css](css/matrix.css) (lines 2-7)
- **Typing Speed**: Edit Config object in [js/config.js](js/config.js) (lines 5-6)
- **Demo Responses**: Edit demoResponses array in [js/n8n-client.js](js/n8n-client.js) (lines 7-28)
- **Effects Intensity**: Adjust animations in [css/effects.css](css/effects.css)
