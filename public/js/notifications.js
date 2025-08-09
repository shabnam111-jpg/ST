/**
 * Enhanced Notification System
 * Provides beautiful, animated notifications for user feedback
 */

class NotificationSystem {
    constructor() {
        this.container = null;
        this.init();
    }

    init() {
        // Create notification container if it doesn't exist
        this.container = document.getElementById('notification-container');
        if (!this.container) {
            this.createContainer();
        }
        
        // Add CSS styles
        this.addStyles();
    }

    createContainer() {
        this.container = document.createElement('div');
        this.container.id = 'notification-container';
        this.container.className = 'notification-container';
        document.body.appendChild(this.container);
    }

    addStyles() {
        // Check if styles already exist
        if (document.getElementById('notification-styles')) return;

        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification-container {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10000;
                max-width: 400px;
                pointer-events: none;
            }

            .notification {
                background: white;
                border-radius: 12px;
                padding: 16px 20px;
                margin-bottom: 12px;
                box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
                border-left: 4px solid #667eea;
                transform: translateX(100%);
                opacity: 0;
                transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                pointer-events: auto;
                position: relative;
                overflow: hidden;
                animation: slideInRight 0.4s ease-out forwards;
            }

            .notification::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
                transform: translateX(-100%);
                transition: transform 0.6s;
            }

            .notification:hover::before {
                transform: translateX(100%);
            }

            .notification-show {
                transform: translateX(0);
                opacity: 1;
            }

            .notification-success {
                border-left-color: #48bb78;
                background: linear-gradient(135deg, #f0fff4 0%, #c6f6d5 100%);
            }

            .notification-error {
                border-left-color: #f56565;
                background: linear-gradient(135deg, #fff5f5 0%, #fed7d7 100%);
            }

            .notification-warning {
                border-left-color: #ed8936;
                background: linear-gradient(135deg, #fffaf0 0%, #feebc8 100%);
            }

            .notification-info {
                border-left-color: #4299e1;
                background: linear-gradient(135deg, #ebf8ff 0%, #bee3f8 100%);
            }

            .notification-content {
                display: flex;
                align-items: flex-start;
                gap: 12px;
            }

            .notification-icon {
                flex-shrink: 0;
                width: 24px;
                height: 24px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 14px;
                color: white;
                font-weight: bold;
            }

            .notification-success .notification-icon {
                background: #48bb78;
            }

            .notification-error .notification-icon {
                background: #f56565;
            }

            .notification-warning .notification-icon {
                background: #ed8936;
            }

            .notification-info .notification-icon {
                background: #4299e1;
            }

            .notification-body {
                flex: 1;
                min-width: 0;
            }

            .notification-title {
                font-weight: 600;
                font-size: 14px;
                color: #2d3748;
                margin-bottom: 4px;
            }

            .notification-message {
                font-size: 13px;
                color: #4a5568;
                line-height: 1.4;
                word-wrap: break-word;
            }

            .notification-close {
                position: absolute;
                top: 8px;
                right: 8px;
                background: none;
                border: none;
                font-size: 18px;
                color: #a0aec0;
                cursor: pointer;
                padding: 4px;
                border-radius: 4px;
                transition: all 0.2s ease;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .notification-close:hover {
                background: rgba(0, 0, 0, 0.1);
                color: #2d3748;
                transform: scale(1.1);
            }

            .notification-progress {
                position: absolute;
                bottom: 0;
                left: 0;
                height: 3px;
                background: rgba(0, 0, 0, 0.1);
                transition: width linear;
            }

            .notification-success .notification-progress {
                background: #48bb78;
            }

            .notification-error .notification-progress {
                background: #f56565;
            }

            .notification-warning .notification-progress {
                background: #ed8936;
            }

            .notification-info .notification-progress {
                background: #4299e1;
            }

            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }

            @keyframes slideOutRight {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }

            .notification-exit {
                animation: slideOutRight 0.3s ease-in forwards;
            }

            /* Mobile responsive */
            @media (max-width: 768px) {
                .notification-container {
                    top: 10px;
                    right: 10px;
                    left: 10px;
                    max-width: none;
                }

                .notification {
                    transform: translateY(-100%);
                }

                .notification-show {
                    transform: translateY(0);
                }

                @keyframes slideInRight {
                    from {
                        transform: translateY(-100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateY(0);
                        opacity: 1;
                    }
                }

                @keyframes slideOutRight {
                    from {
                        transform: translateY(0);
                        opacity: 1;
                    }
                    to {
                        transform: translateY(-100%);
                        opacity: 0;
                    }
                }
            }

            /* Dark mode support */
            @media (prefers-color-scheme: dark) {
                .notification {
                    background: #2d3748;
                    color: #e2e8f0;
                    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
                }

                .notification-title {
                    color: #e2e8f0;
                }

                .notification-message {
                    color: #cbd5e0;
                }

                .notification-success {
                    background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
                }

                .notification-error {
                    background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
                }

                .notification-warning {
                    background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
                }

                .notification-info {
                    background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
                }
            }
        `;
        document.head.appendChild(styles);
    }

    getIcon(type) {
        const icons = {
            success: '✓',
            error: '✕',
            warning: '!',
            info: 'i'
        };
        return icons[type] || icons.info;
    }

    getTitle(type) {
        const titles = {
            success: 'Success',
            error: 'Error',
            warning: 'Warning',
            info: 'Information'
        };
        return titles[type] || titles.info;
    }

    show(message, type = 'success', options = {}) {
        const {
            title = this.getTitle(type),
            duration = 5000,
            persistent = false,
            showProgress = true
        } = options;

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        
        // Create notification content
        const content = `
            <div class="notification-content">
                <div class="notification-icon">${this.getIcon(type)}</div>
                <div class="notification-body">
                    <div class="notification-title">${title}</div>
                    <div class="notification-message">${message}</div>
                </div>
            </div>
            <button class="notification-close" onclick="this.parentElement.remove()">×</button>
            ${showProgress && !persistent ? '<div class="notification-progress"></div>' : ''}
        `;
        
        notification.innerHTML = content;

        // Add to container
        this.container.appendChild(notification);

        // Trigger show animation
        setTimeout(() => {
            notification.classList.add('notification-show');
        }, 10);

        // Auto remove (if not persistent)
        if (!persistent && duration > 0) {
            const progressBar = notification.querySelector('.notification-progress');
            
            if (progressBar && showProgress) {
                // Animate progress bar
                setTimeout(() => {
                    progressBar.style.width = '100%';
                    progressBar.style.transition = `width ${duration}ms linear`;
                }, 100);
            }

            setTimeout(() => {
                this.remove(notification);
            }, duration);
        }

        return notification;
    }

    remove(notification) {
        if (!notification || !notification.parentElement) return;

        notification.classList.add('notification-exit');
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 300);
    }

    success(message, options = {}) {
        return this.show(message, 'success', options);
    }

    error(message, options = {}) {
        return this.show(message, 'error', options);
    }

    warning(message, options = {}) {
        return this.show(message, 'warning', options);
    }

    info(message, options = {}) {
        return this.show(message, 'info', options);
    }

    clear() {
        if (this.container) {
            this.container.innerHTML = '';
        }
    }
}

// Initialize notification system
const notifications = new NotificationSystem();

// Global functions for backward compatibility
function showNotification(message, type = 'success', options = {}) {
    return notifications.show(message, type, options);
}

function showSuccess(message, options = {}) {
    return notifications.success(message, options);
}

function showError(message, options = {}) {
    return notifications.error(message, options);
}

function showWarning(message, options = {}) {
    return notifications.warning(message, options);
}

function showInfo(message, options = {}) {
    return notifications.info(message, options);
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { NotificationSystem, notifications };
}
