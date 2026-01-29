import Config from './config.js';
import N8nClient from './n8n-client.js';
import TypingAnimator from './typing-animator.js';

class Terminal {
    constructor() {
        this.n8nClient = new N8nClient();
        this.typingAnimator = new TypingAnimator();
        this.commandHistory = [];
        this.historyIndex = -1;

        this.elements = {
            output: document.getElementById('output'),
            input: document.getElementById('input'),
            cursor: document.querySelector('.cursor'),
            status: document.querySelector('.terminal-status')
        };

        this.init();
    }

    async init() {
        // Check demo mode from server
        const isDemoMode = await this.n8nClient.checkDemoMode();
        this.updateStatus(isDemoMode ? 'DEMO MODE' : 'CONNECTED');

        // Welcome message
        this.printWelcome();

        // Event listeners
        this.elements.input.addEventListener('keydown', this.handleKeyDown.bind(this));
        this.elements.input.addEventListener('input', this.updateCursorPosition.bind(this));

        // Focus management
        document.addEventListener('click', () => this.elements.input.focus());
        this.elements.input.focus();

        // Initial cursor position
        this.updateCursorPosition();
    }

    printWelcome() {
        const welcome = `╔═══════════════════════════════════════════════════════════╗
║                  MATRIX TERMINAL v1.0                     ║
║                                                           ║
║  Wake up, Neo...                                          ║
║  The Matrix has you...                                    ║
║  Follow the white rabbit.                                 ║
║                                                           ║
║  Type "help" for available commands                       ║
╚═══════════════════════════════════════════════════════════╝`;

        this.printSystem(welcome);

        // Show mode-specific message
        if (this.n8nClient.isDemoMode()) {
            this.printSystem('\nRunning in DEMO MODE with Matrix-themed responses.\n');
        }
    }

    handleKeyDown(event) {
        switch(event.key) {
            case 'Enter':
                event.preventDefault();
                this.processCommand();
                break;
            case 'ArrowUp':
                event.preventDefault();
                this.navigateHistory(-1);
                break;
            case 'ArrowDown':
                event.preventDefault();
                this.navigateHistory(1);
                break;
        }
    }

    async processCommand() {
        const input = this.elements.input.value.trim();

        if (!input) return;

        // Add to history
        this.commandHistory.push(input);
        if (this.commandHistory.length > Config.maxHistorySize) {
            this.commandHistory.shift();
        }
        this.historyIndex = this.commandHistory.length;

        // Print user input
        this.printUser(input);

        // Clear input
        this.elements.input.value = '';
        this.updateCursorPosition();

        // Handle built-in commands
        if (this.handleBuiltInCommand(input)) {
            return;
        }

        // Send to n8n or demo mode
        try {
            this.updateStatus(this.n8nClient.isDemoMode() ? 'THINKING...' : 'PROCESSING...');
            const response = await this.n8nClient.sendMessage(input);
            this.updateStatus(this.n8nClient.isDemoMode() ? 'DEMO MODE' : 'CONNECTED');

            // Animate bot response
            const outputLine = this.createOutputLine('bot-message');
            await this.typingAnimator.type(outputLine, response, () => {
                this.scrollToBottom();
            });

        } catch (error) {
            this.updateStatus('ERROR');
            this.printError(error.message);
        }
    }

    handleBuiltInCommand(command) {
        const cmd = command.toLowerCase();

        switch(cmd) {
            case 'help':
                this.printHelp();
                return true;

            case 'clear':
                this.clearOutput();
                return true;

            case 'history':
                this.printHistory();
                return true;

            case 'status':
                this.printStatus();
                return true;

            default:
                return false;
        }
    }

    printHelp() {
        const help = `Available Commands:
  help     - Show this help message
  clear    - Clear terminal output
  history  - Show command history
  status   - Show connection status

Everything else is sent to the chatbot.`;
        this.printSystem(help);
    }


    clearOutput() {
        this.elements.output.innerHTML = '';
    }

    printHistory() {
        if (this.commandHistory.length === 0) {
            this.printSystem('No command history');
            return;
        }

        const history = this.commandHistory
            .map((cmd, i) => `  ${i + 1}. ${cmd}`)
            .join('\n');

        this.printSystem('Command History:\n' + history);
    }

    printStatus() {
        const mode = this.n8nClient.isDemoMode() ? 'DEMO MODE' : 'CONNECTED';

        const status = `System Status:
  Mode: ${mode}
  Session ID: ${this.n8nClient.getSessionId()}
  Commands in History: ${this.commandHistory.length}`;

        this.printSystem(status);
    }

    navigateHistory(direction) {
        if (this.commandHistory.length === 0) return;

        this.historyIndex += direction;

        if (this.historyIndex < 0) {
            this.historyIndex = 0;
        } else if (this.historyIndex >= this.commandHistory.length) {
            this.historyIndex = this.commandHistory.length;
            this.elements.input.value = '';
            this.updateCursorPosition();
            return;
        }

        this.elements.input.value = this.commandHistory[this.historyIndex];
        this.updateCursorPosition();

        // Move cursor to end
        setTimeout(() => {
            this.elements.input.setSelectionRange(
                this.elements.input.value.length,
                this.elements.input.value.length
            );
        }, 0);
    }

    updateCursorPosition() {
        const input = this.elements.input;
        const prompt = document.querySelector('.terminal-input-line .prompt');

        // Calculate cursor position
        const textBeforeCursor = input.value.substring(0, input.selectionStart);
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        context.font = window.getComputedStyle(input).font;
        const textWidth = context.measureText(textBeforeCursor).width;

        const promptWidth = prompt.offsetWidth;
        const cursorPosition = promptWidth + textWidth + 8; // 8px for spacing

        this.elements.cursor.style.left = cursorPosition + 'px';
    }

    updateStatus(status) {
        this.elements.status.textContent = status;
    }

    printUser(message) {
        const line = this.createOutputLine('user-message');
        line.innerHTML = `<span class="prompt">user@matrix:~$</span> ${this.escapeHtml(message)}`;
    }

    printSystem(message) {
        const line = this.createOutputLine('system-message');
        line.textContent = message;
    }

    printError(message) {
        const line = this.createOutputLine('error-message');
        line.textContent = `ERROR: ${message}`;
    }

    createOutputLine(className) {
        const line = document.createElement('div');
        line.className = `output-line ${className}`;
        this.elements.output.appendChild(line);
        this.scrollToBottom();
        return line;
    }

    scrollToBottom() {
        this.elements.output.scrollTop = this.elements.output.scrollHeight;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize terminal when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new Terminal();
});
