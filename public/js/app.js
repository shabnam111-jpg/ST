// Main Application JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize tooltips
    var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });

    // Initialize popovers
    var popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
    var popoverList = popoverTriggerList.map(function (popoverTriggerEl) {
        return new bootstrap.Popover(popoverTriggerEl);
    });

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Auto-hide alerts
    setTimeout(() => {
        const alerts = document.querySelectorAll('.alert:not(.alert-permanent)');
        alerts.forEach(alert => {
            if (alert.classList.contains('show')) {
                const bsAlert = new bootstrap.Alert(alert);
                bsAlert.close();
            }
        });
    }, 5000);

    // Handle logout buttons
    document.querySelectorAll('[data-action="logout"]').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                AuthModule.logout();
            }
        });
    });
});

// Global utility functions
window.showAlert = function(type, message, containerId = 'alert-container') {
    const container = document.getElementById(containerId);
    if (!container) return;

    const alertClass = type === 'error' ? 'alert-danger' : `alert-${type}`;
    const iconClass = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    }[type] || 'fa-info-circle';

    container.innerHTML = `
        <div class="alert ${alertClass} alert-dismissible fade show" role="alert">
            <i class="fas ${iconClass} me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;

    // Auto-hide after 5 seconds
    setTimeout(() => {
        const alert = container.querySelector('.alert');
        if (alert) {
            const bsAlert = new bootstrap.Alert(alert);
            bsAlert.close();
        }
    }, 5000);
};

window.showToast = function(message, type = 'info') {
    // Create toast container if it doesn't exist
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
        toastContainer.style.zIndex = '9999';
        document.body.appendChild(toastContainer);
    }

    const toastId = 'toast-' + Date.now();
    const bgClass = {
        success: 'bg-success',
        error: 'bg-danger',
        warning: 'bg-warning',
        info: 'bg-info'
    }[type] || 'bg-info';

    const toastHtml = `
        <div id="${toastId}" class="toast ${bgClass} text-white" role="alert">
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;

    toastContainer.insertAdjacentHTML('beforeend', toastHtml);
    
    const toastElement = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElement, { delay: 4000 });
    toast.show();

    // Remove from DOM after hiding
    toastElement.addEventListener('hidden.bs.toast', () => {
        toastElement.remove();
    });
};

window.showModal = function(modalId, data = {}) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    // Fill modal with data if provided
    Object.keys(data).forEach(key => {
        const element = modal.querySelector(`[data-field="${key}"]`);
        if (element) {
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                element.value = data[key];
            } else {
                element.textContent = data[key];
            }
        }
    });

    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
};

window.hideModal = function(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    const bsModal = bootstrap.Modal.getInstance(modal);
    if (bsModal) {
        bsModal.hide();
    }
};

window.confirmAction = function(message, callback) {
    if (confirm(message)) {
        callback();
    }
};

window.formatCurrency = function(amount, currency = 'USD') {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency
    }).format(amount);
};

window.copyToClipboard = function(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('Copied to clipboard!', 'success');
    }).catch(() => {
        showToast('Failed to copy to clipboard', 'error');
    });
};

// Form validation helper
window.validateForm = function(formId, rules = {}) {
    const form = document.getElementById(formId);
    if (!form) return false;

    let isValid = true;
    
    // Clear previous validation
    form.querySelectorAll('.is-invalid').forEach(el => {
        el.classList.remove('is-invalid');
    });

    // Apply validation rules
    Object.keys(rules).forEach(fieldName => {
        const field = form.querySelector(`[name="${fieldName}"]`);
        const rule = rules[fieldName];
        
        if (!field) return;

        let fieldValid = true;
        let errorMessage = '';

        // Required validation
        if (rule.required && !field.value.trim()) {
            fieldValid = false;
            errorMessage = rule.requiredMessage || `${fieldName} is required`;
        }

        // Email validation
        if (fieldValid && rule.email && field.value && !utils.isValidEmail(field.value)) {
            fieldValid = false;
            errorMessage = 'Please enter a valid email address';
        }

        // Min length validation
        if (fieldValid && rule.minLength && field.value.length < rule.minLength) {
            fieldValid = false;
            errorMessage = `Minimum ${rule.minLength} characters required`;
        }

        // Max length validation
        if (fieldValid && rule.maxLength && field.value.length > rule.maxLength) {
            fieldValid = false;
            errorMessage = `Maximum ${rule.maxLength} characters allowed`;
        }

        // Pattern validation
        if (fieldValid && rule.pattern && field.value && !rule.pattern.test(field.value)) {
            fieldValid = false;
            errorMessage = rule.patternMessage || 'Invalid format';
        }

        // Custom validation
        if (fieldValid && rule.custom) {
            const customResult = rule.custom(field.value);
            if (customResult !== true) {
                fieldValid = false;
                errorMessage = customResult;
            }
        }

        if (!fieldValid) {
            isValid = false;
            field.classList.add('is-invalid');
            
            // Show error message
            let feedback = field.parentNode.querySelector('.invalid-feedback');
            if (!feedback) {
                feedback = document.createElement('div');
                feedback.className = 'invalid-feedback';
                field.parentNode.appendChild(feedback);
            }
            feedback.textContent = errorMessage;
        }
    });

    return isValid;
};

// Loading overlay functions
window.showLoadingOverlay = function(message = 'Loading...') {
    let overlay = document.getElementById('loading-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'loading-overlay';
        overlay.className = 'position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center';
        overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
        overlay.style.zIndex = '9999';
        overlay.innerHTML = `
            <div class="bg-white p-4 rounded shadow text-center">
                <div class="spinner-border text-primary mb-3" role="status"></div>
                <div>${message}</div>
            </div>
        `;
        document.body.appendChild(overlay);
    }
    overlay.style.display = 'flex';
};

window.hideLoadingOverlay = function() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.style.display = 'none';
    }
};

// Data table helper
window.createDataTable = function(containerId, data, columns, options = {}) {
    const container = document.getElementById(containerId);
    if (!container || !data.length) return;

    const table = document.createElement('table');
    table.className = 'table table-hover';

    // Create header
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    columns.forEach(col => {
        const th = document.createElement('th');
        th.textContent = col.title;
        headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    table.appendChild(thead);

    // Create body
    const tbody = document.createElement('tbody');
    data.forEach(row => {
        const tr = document.createElement('tr');
        columns.forEach(col => {
            const td = document.createElement('td');
            if (col.render) {
                td.innerHTML = col.render(row[col.key], row);
            } else {
                td.textContent = row[col.key] || '';
            }
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
    });
    table.appendChild(tbody);

    container.innerHTML = '';
    container.appendChild(table);
};

// Pagination helper
window.createPagination = function(containerId, currentPage, totalPages, onPageChange) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const nav = document.createElement('nav');
    const ul = document.createElement('ul');
    ul.className = 'pagination justify-content-center';

    // Previous button
    const prevLi = document.createElement('li');
    prevLi.className = `page-item ${currentPage === 1 ? 'disabled' : ''}`;
    prevLi.innerHTML = '<a class="page-link" href="#" data-page="prev">Previous</a>';
    ul.appendChild(prevLi);

    // Page numbers
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);

    for (let i = startPage; i <= endPage; i++) {
        const li = document.createElement('li');
        li.className = `page-item ${i === currentPage ? 'active' : ''}`;
        li.innerHTML = `<a class="page-link" href="#" data-page="${i}">${i}</a>`;
        ul.appendChild(li);
    }

    // Next button
    const nextLi = document.createElement('li');
    nextLi.className = `page-item ${currentPage === totalPages ? 'disabled' : ''}`;
    nextLi.innerHTML = '<a class="page-link" href="#" data-page="next">Next</a>';
    ul.appendChild(nextLi);

    nav.appendChild(ul);
    container.innerHTML = '';
    container.appendChild(nav);

    // Add click handlers
    container.addEventListener('click', function(e) {
        e.preventDefault();
        const link = e.target.closest('a[data-page]');
        if (!link || link.parentNode.classList.contains('disabled')) return;

        const page = link.dataset.page;
        let newPage = currentPage;

        if (page === 'prev') {
            newPage = Math.max(1, currentPage - 1);
        } else if (page === 'next') {
            newPage = Math.min(totalPages, currentPage + 1);
        } else {
            newPage = parseInt(page);
        }

        if (newPage !== currentPage) {
            onPageChange(newPage);
        }
    });
};

// Search with debounce
window.createSearchInput = function(inputId, onSearch, delay = 300) {
    const input = document.getElementById(inputId);
    if (!input) return;

    const debouncedSearch = utils.debounce(onSearch, delay);
    
    input.addEventListener('input', function() {
        debouncedSearch(this.value.trim());
    });
};

// Auto-save form data to localStorage
window.enableAutoSave = function(formId, key) {
    const form = document.getElementById(formId);
    if (!form) return;

    // Load saved data
    const savedData = localStorage.getItem(`autosave_${key}`);
    if (savedData) {
        try {
            const data = JSON.parse(savedData);
            Object.keys(data).forEach(fieldName => {
                const field = form.querySelector(`[name="${fieldName}"]`);
                if (field) {
                    field.value = data[fieldName];
                }
            });
        } catch (e) {
            console.error('Error loading autosave data:', e);
        }
    }

    // Save data on change
    form.addEventListener('input', utils.debounce(() => {
        const formData = new FormData(form);
        const data = {};
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }
        localStorage.setItem(`autosave_${key}`, JSON.stringify(data));
    }, 1000));

    // Clear autosave on successful submit
    form.addEventListener('submit', () => {
        localStorage.removeItem(`autosave_${key}`);
    });
};

// Handle network status
window.addEventListener('online', () => {
    showToast('Connection restored', 'success');
});

window.addEventListener('offline', () => {
    showToast('No internet connection', 'warning');
});

// Global error handler
window.addEventListener('error', function(e) {
    console.error('Global error:', e.error);
    if (process.env.NODE_ENV !== 'production') {
        showToast('An error occurred. Check console for details.', 'error');
    }
});

// Service worker registration (for future PWA features)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}
