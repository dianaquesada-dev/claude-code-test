import Config from './config.js';

class TypingAnimator {
    constructor() {
        this.isTyping = false;
        this.currentAnimation = null;
    }

    /**
     * Animate text character by character
     * @param {HTMLElement} element - Target element
     * @param {string} text - Text to animate
     * @param {Function} onComplete - Callback when complete
     */
    async type(element, text, onComplete) {
        if (this.isTyping) {
            this.stop();
        }

        this.isTyping = true;
        element.textContent = '';

        // Add typing cursor
        const cursor = document.createElement('span');
        cursor.className = 'typing-cursor';
        element.appendChild(cursor);

        // Type each character
        for (let i = 0; i < text.length; i++) {
            if (!this.isTyping) break;

            // Insert character before cursor
            const textNode = document.createTextNode(text[i]);
            element.insertBefore(textNode, cursor);

            // Variable speed for natural feel
            const delay = Config.typingSpeed +
                         (Math.random() * Config.typingSpeedVariation) -
                         (Config.typingSpeedVariation / 2);

            await this.sleep(delay);
        }

        // Remove cursor
        cursor.remove();
        this.isTyping = false;

        if (onComplete) {
            onComplete();
        }
    }

    /**
     * Stop current animation
     */
    stop() {
        this.isTyping = false;
    }

    /**
     * Sleep utility
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

export default TypingAnimator;
