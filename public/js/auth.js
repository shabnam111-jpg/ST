// Authentication module
const AuthModule = {
    // Check if user is authenticated
    isAuthenticated() {
        const token = localStorage.getItem('token');
        const user = localStorage.getItem('user');
        return !!(token && user);
    },

    // Get current user from localStorage
    getCurrentUser() {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    },

    // Get authentication token
    getToken() {
        return localStorage.getItem('token');
    },

    // Set authentication data
    setAuthData(token, user) {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        currentUser = user;
        currentUserRole = user.role;
    },

    // Clear authentication data
    clearAuthData() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        currentUser = null;
        currentUserRole = null;
    },

    // Login user
    async login(email, password) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password })
            });

            const result = await response.json();

            if (result.success) {
                this.setAuthData(result.token, result.user);
                return { success: true, user: result.user };
            } else {
                return { success: false, message: result.message };
            }
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: 'Network error. Please try again.' };
        }
    },

    // Register user
    async register(userData) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData)
            });

            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Registration error:', error);
            return { success: false, message: 'Network error. Please try again.' };
        }
    },

    // Logout user
    async logout() {
        try {
            const token = this.getToken();
            if (token) {
                await fetch(`${API_BASE_URL}/auth/logout`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    }
                });
            }
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            this.clearAuthData();
            window.location.href = '/login.html';
        }
    },

    // Get user profile
    async getProfile() {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/profile`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${this.getToken()}`,
                    'Content-Type': 'application/json',
                }
            });

            const result = await response.json();

            if (result.success) {
                // Update stored user data
                this.setAuthData(this.getToken(), result.user);
                return { success: true, user: result.user };
            } else {
                return { success: false, message: result.message };
            }
        } catch (error) {
            console.error('Profile fetch error:', error);
            return { success: false, message: 'Failed to fetch profile' };
        }
    },

    // Update user profile
    async updateProfile(profileData) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/profile`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${this.getToken()}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(profileData)
            });

            const result = await response.json();

            if (result.success) {
                // Update stored user data
                this.setAuthData(this.getToken(), result.user);
                return { success: true, user: result.user };
            } else {
                return { success: false, message: result.message };
            }
        } catch (error) {
            console.error('Profile update error:', error);
            return { success: false, message: 'Failed to update profile' };
        }
    },

    // Check if user has specific role
    hasRole(role) {
        const user = this.getCurrentUser();
        return user && user.role === role;
    },

    // Redirect based on user role
    redirectToDashboard() {
        const user = this.getCurrentUser();
        if (!user) {
            window.location.href = '/login.html';
            return;
        }

        switch (user.role) {
            case 'admin':
                window.location.href = '/admin/dashboard.html';
                break;
            case 'teacher':
                window.location.href = '/teacher/dashboard.html';
                break;
            case 'student':
                window.location.href = '/student/dashboard.html';
                break;
            default:
                window.location.href = '/dashboard.html';
        }
    },

    // Initialize authentication state
    init() {
        const user = this.getCurrentUser();
        if (user) {
            currentUser = user;
            currentUserRole = user.role;
        }
    },

    // Check if user is approved (for teachers)
    isApproved() {
        const user = this.getCurrentUser();
        return user && user.isApproved;
    },

    // Check if user is active
    isActive() {
        const user = this.getCurrentUser();
        return user && user.isActive;
    }
};

// API Helper functions
const ApiHelper = {
    // Generic API call
    async call(endpoint, options = {}) {
        const token = AuthModule.getToken();
        const defaultHeaders = {
            'Content-Type': 'application/json',
        };

        if (token) {
            defaultHeaders['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            headers: { ...defaultHeaders, ...options.headers },
            ...options
        };

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
            const result = await response.json();

            // Handle unauthorized responses
            if (response.status === 401) {
                AuthModule.clearAuthData();
                window.location.href = '/login.html';
                return { success: false, message: 'Session expired. Please login again.' };
            }

            return result;
        } catch (error) {
            console.error('API call error:', error);
            return { success: false, message: 'Network error. Please try again.' };
        }
    },

    // GET request
    async get(endpoint, params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const url = queryString ? `${endpoint}?${queryString}` : endpoint;
        return this.call(url, { method: 'GET' });
    },

    // POST request
    async post(endpoint, data = {}) {
        return this.call(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    // PUT request
    async put(endpoint, data = {}) {
        return this.call(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },

    // DELETE request
    async delete(endpoint) {
        return this.call(endpoint, { method: 'DELETE' });
    }
};

// Initialize authentication on page load
document.addEventListener('DOMContentLoaded', function() {
    AuthModule.init();
});

// Global auth functions for easy access
window.auth = AuthModule;
window.api = ApiHelper;
