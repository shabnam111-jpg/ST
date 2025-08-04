// Firebase Configuration
const firebaseConfig = {
    apiKey: "your_firebase_api_key_here",
    authDomain: "your_project_id.firebaseapp.com",
    projectId: "your_project_id_here",
    storageBucket: "your_project_id.appspot.com",
    messagingSenderId: "your_messaging_sender_id_here",
    appId: "your_app_id_here"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Firebase services
const auth = firebase.auth();
const db = firebase.firestore();

// API Configuration
const API_BASE_URL = window.location.origin + '/api';

// Utility functions
const utils = {
    // Format date for display
    formatDate(date) {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    },

    // Format time for display
    formatTime(time) {
        return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    },

    // Format datetime for display
    formatDateTime(date, time) {
        const dateTime = new Date(`${date}T${time}`);
        return dateTime.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    },

    // Get relative time (e.g., "2 hours ago")
    getRelativeTime(date) {
        const now = new Date();
        const then = new Date(date);
        const diffInSeconds = Math.floor((now - then) / 1000);

        if (diffInSeconds < 60) return 'Just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
        if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} days ago`;
        return this.formatDate(date);
    },

    // Capitalize first letter
    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    },

    // Truncate text
    truncate(text, length = 100) {
        if (text.length <= length) return text;
        return text.substr(0, length) + '...';
    },

    // Get initials from name
    getInitials(firstName, lastName) {
        return (firstName?.charAt(0) || '') + (lastName?.charAt(0) || '');
    },

    // Generate random ID
    generateId() {
        return Math.random().toString(36).substr(2, 9);
    },

    // Debounce function
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Show loading state
    showLoading(element, text = 'Loading...') {
        const originalContent = element.innerHTML;
        element.innerHTML = `
            <span class="spinner-border spinner-border-sm me-2" role="status"></span>
            ${text}
        `;
        element.disabled = true;
        return originalContent;
    },

    // Hide loading state
    hideLoading(element, originalContent) {
        element.innerHTML = originalContent;
        element.disabled = false;
    },

    // Validate email
    isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },

    // Get status badge HTML
    getStatusBadge(status) {
        const statusClasses = {
            pending: 'bg-warning text-dark',
            approved: 'bg-success',
            rejected: 'bg-danger',
            completed: 'bg-primary',
            cancelled: 'bg-secondary'
        };

        return `<span class="badge ${statusClasses[status] || 'bg-secondary'}">${this.capitalize(status)}</span>`;
    },

    // Get priority badge HTML
    getPriorityBadge(priority) {
        const priorityClasses = {
            low: 'bg-info',
            normal: 'bg-secondary',
            high: 'bg-warning text-dark'
        };

        return `<span class="badge ${priorityClasses[priority] || 'bg-secondary'}">${this.capitalize(priority)}</span>`;
    }
};

// Global variables
let currentUser = null;
let currentUserRole = null;
