/**
 * Typewriter Animation with Cursor Effect
 * Creates a dynamic typing and deleting animation for hero text
 */

class TypewriterAnimation {
    constructor(element, texts, options = {}) {
        this.element = element;
        this.texts = texts;
        this.currentTextIndex = 0;
        this.currentCharIndex = 0;
        this.isDeleting = false;
        this.isWaiting = false;
        
        // Animation settings
        this.typeSpeed = options.typeSpeed || 100;
        this.deleteSpeed = options.deleteSpeed || 50;
        this.pauseTime = options.pauseTime || 2000;
        this.startDelay = options.startDelay || 500;
        
        this.init();
    }
    
    init() {
        // Start animation after initial delay
        setTimeout(() => {
            this.animate();
        }, this.startDelay);
    }
    
    animate() {
        const currentText = this.texts[this.currentTextIndex];
        
        if (!this.isDeleting) {
            // Typing animation
            if (this.currentCharIndex < currentText.length) {
                this.element.textContent = currentText.substring(0, this.currentCharIndex + 1);
                this.currentCharIndex++;
                setTimeout(() => this.animate(), this.typeSpeed);
            } else {
                // Finished typing, wait then start deleting
                this.isWaiting = true;
                setTimeout(() => {
                    this.isWaiting = false;
                    this.isDeleting = true;
                    this.animate();
                }, this.pauseTime);
            }
        } else {
            // Deleting animation
            if (this.currentCharIndex > 0) {
                this.element.textContent = currentText.substring(0, this.currentCharIndex - 1);
                this.currentCharIndex--;
                setTimeout(() => this.animate(), this.deleteSpeed);
            } else {
                // Finished deleting, move to next text
                this.isDeleting = false;
                this.currentTextIndex = (this.currentTextIndex + 1) % this.texts.length;
                setTimeout(() => this.animate(), this.typeSpeed);
            }
        }
    }
}

// Initialize typewriter when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    const typewriterElement = document.getElementById('typewriter');
    
    if (typewriterElement) {
        // Array of texts to cycle through
        const texts = [
            "🎯 Connect students and teachers seamlessly through smart appointment booking",
            "📅 Schedule meetings, send messages, and manage your academic calendar with ease",
            "⚡ Experience the future of academic communication and scheduling",
            "🌟 Boost productivity with our intelligent appointment management system",
            "🚀 Join thousands of students and teachers already using our platform"
        ];
        
        // Initialize typewriter animation
        const typewriter = new TypewriterAnimation(typewriterElement, texts, {
            typeSpeed: 80,
            deleteSpeed: 40,
            pauseTime: 3000,
            startDelay: 1000
        });
    }
    
    // Add cursor blinking animation
    const cursor = document.querySelector('.cursor');
    if (cursor) {
        setInterval(() => {
            cursor.style.opacity = cursor.style.opacity === '0' ? '1' : '0';
        }, 500);
    }
});

// Additional hero enhancements
document.addEventListener('DOMContentLoaded', function() {
    // Add gradient text animation to main title
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
        // Add rainbow gradient animation
        heroTitle.style.background = 'linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4, #ffeaa7, #fd79a8)';
        heroTitle.style.backgroundSize = '400% 400%';
        heroTitle.style.webkitBackgroundClip = 'text';
        heroTitle.style.webkitTextFillColor = 'transparent';
        heroTitle.style.backgroundClip = 'text';
        heroTitle.style.animation = 'gradientShift 3s ease infinite';
    }
    
    // Add floating particles effect
    createFloatingParticles();
});

// Create floating particles for background effect
function createFloatingParticles() {
    const heroSection = document.querySelector('.hero-section');
    if (!heroSection) return;
    
    const particleContainer = document.createElement('div');
    particleContainer.className = 'particle-container';
    particleContainer.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 1;
    `;
    
    heroSection.appendChild(particleContainer);
    
    // Create multiple floating particles
    for (let i = 0; i < 15; i++) {
        createParticle(particleContainer, i);
    }
}

function createParticle(container, index) {
    const particle = document.createElement('div');
    particle.className = 'floating-particle';
    
    // Random properties
    const size = Math.random() * 6 + 4;
    const left = Math.random() * 100;
    const animationDuration = Math.random() * 10 + 10;
    const delay = Math.random() * 5;
    
    particle.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        background: rgba(255, 255, 255, 0.6);
        border-radius: 50%;
        left: ${left}%;
        bottom: -10px;
        animation: floatUp ${animationDuration}s linear ${delay}s infinite;
        box-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
    `;
    
    container.appendChild(particle);
}

// Add CSS animations via JavaScript
const style = document.createElement('style');
style.textContent = `
    @keyframes gradientShift {
        0% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
    }
    
    @keyframes floatUp {
        0% {
            transform: translateY(0) rotate(0deg);
            opacity: 0;
        }
        10% {
            opacity: 1;
        }
        90% {
            opacity: 1;
        }
        100% {
            transform: translateY(-100vh) rotate(360deg);
            opacity: 0;
        }
    }
    
    .typewriter-text {
        font-weight: 500;
        color: #fff;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
    }
    
    .cursor {
        font-weight: bold;
        color: #ffd700;
        text-shadow: 0 0 10px #ffd700;
        animation: cursorBlink 1s infinite;
    }
    
    @keyframes cursorBlink {
        0%, 50% { opacity: 1; }
        51%, 100% { opacity: 0; }
    }
    
    .hero-title {
        text-shadow: 0 4px 8px rgba(0, 0, 0, 0.4) !important;
        animation: titlePulse 2s ease-in-out infinite alternate;
    }
    
    @keyframes titlePulse {
        0% { transform: scale(1); }
        100% { transform: scale(1.02); }
    }
    
    .hero-subtitle {
        min-height: 60px;
        display: flex;
        align-items: center;
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(10px);
        padding: 15px 20px;
        border-radius: 15px;
        border: 1px solid rgba(255, 255, 255, 0.2);
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
    }
    
    .floating-particle {
        pointer-events: none;
    }
    
    /* Enhanced hero section styling */
    .hero-section {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
        position: relative;
        overflow: hidden;
    }
    
    .hero-section::after {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><filter id="noiseFilter"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(%23noiseFilter)" opacity="0.4"/></pattern></defs><rect width="100%" height="100%" fill="url(%23grain)"/></svg>');
        opacity: 0.1;
        z-index: 1;
    }
    
    .hero-content {
        position: relative;
        z-index: 3;
    }
`;
document.head.appendChild(style);
