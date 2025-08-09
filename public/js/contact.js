/**
 * Contact Form Handler
 * Enhanced contact form with validation and notifications
 */

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('contactForm');
    
    if (!form) {
        console.error('Contact form not found!');
        return;
    }

    // Form validation and submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const formData = {
            firstName: document.getElementById('firstName')?.value?.trim() || '',
            lastName: document.getElementById('lastName')?.value?.trim() || '',
            email: document.getElementById('email')?.value?.trim() || '',
            phone: document.getElementById('phone')?.value?.trim() || '',
            subject: document.getElementById('subject')?.value?.trim() || '',
            message: document.getElementById('message')?.value?.trim() || ''
        };

        // Validate required fields
        const requiredFields = ['firstName', 'email', 'subject', 'message'];
        let isValid = true;
        
        requiredFields.forEach(field => {
            const input = document.getElementById(field);
            const value = formData[field];
            
            if (!value) {
                input?.classList.add('is-invalid');
                isValid = false;
            } else {
                input?.classList.remove('is-invalid');
                input?.classList.add('is-valid');
            }
        });

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const emailInput = document.getElementById('email');
        if (formData.email && !emailRegex.test(formData.email)) {
            emailInput?.classList.add('is-invalid');
            isValid = false;
        }

        if (!isValid) {
            if (typeof showError === 'function') {
                showError('Please fill in all required fields correctly.', {
                    title: 'Validation Error',
                    duration: 4000
                });
            } else {
                alert('Please fill in all required fields correctly.');
            }
            return;
        }

        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn?.innerHTML || 'Send Message';
        
        if (submitBtn) {
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Sending Message...';
            submitBtn.disabled = true;
        }

        // Simulate form submission (replace with actual API call)
        setTimeout(() => {
            // Reset form
            form.reset();
            
            // Remove validation classes
            form.querySelectorAll('.is-valid, .is-invalid').forEach(el => {
                el.classList.remove('is-valid', 'is-invalid');
            });
            
            // Reset button
            if (submitBtn) {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
            
            // Show success notification
            if (typeof showSuccess === 'function') {
                showSuccess(
                    `Thank you ${formData.firstName}! Your message has been sent successfully. We'll get back to you within 24 hours.`,
                    {
                        title: 'Message Sent!',
                        duration: 6000
                    }
                );
            } else {
                alert(`Thank you ${formData.firstName}! Your message has been sent successfully.`);
            }
            
            console.log('Form submitted:', formData);
        }, 1500);
    });

    // Real-time validation
    const inputs = form.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.hasAttribute('required') && !this.value.trim()) {
                this.classList.add('is-invalid');
                this.classList.remove('is-valid');
            } else if (this.value.trim()) {
                // Email specific validation
                if (this.type === 'email') {
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (emailRegex.test(this.value)) {
                        this.classList.add('is-valid');
                        this.classList.remove('is-invalid');
                    } else {
                        this.classList.add('is-invalid');
                        this.classList.remove('is-valid');
                    }
                } else {
                    this.classList.add('is-valid');
                    this.classList.remove('is-invalid');
                }
            }
        });

        // Clear validation on input
        input.addEventListener('input', function() {
            if (this.classList.contains('is-invalid')) {
                this.classList.remove('is-invalid');
            }
        });
    });

    // Test notification button (for development)
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        const testBtn = document.createElement('button');
        testBtn.textContent = 'Test Notifications';
        testBtn.className = 'btn btn-outline-primary btn-sm position-fixed';
        testBtn.style.cssText = 'bottom: 20px; left: 20px; z-index: 9999;';
        testBtn.onclick = function() {
            if (typeof showSuccess === 'function') {
                showSuccess('This is a success notification!');
                setTimeout(() => showError('This is an error notification!'), 1000);
                setTimeout(() => showWarning('This is a warning notification!'), 2000);
                setTimeout(() => showInfo('This is an info notification!'), 3000);
            }
        };
        document.body.appendChild(testBtn);
    }

    console.log('Contact form handler initialized');
});
