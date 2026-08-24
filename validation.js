/**
 * validation.js
 * Generic form validation utility to handle honeypots, required fields,
 * validation types, and display user-friendly error messages dynamically.
 */

window.validation = {
  handleFormSubmit: function(event, config) {
    event.preventDefault();
    const form = event.target;
    
    // 1. Honeypot check for spam bots
    if (config.honeypot) {
      const hpField = form.querySelector(`#${config.honeypot}`);
      if (hpField && hpField.value) {
        console.warn("Form submission ignored: potential spam detected.");
        return; // Silent fail
      }
    }
    
    // 2. Validate fields
    let isValid = true;
    const data = {};
    
    config.fields.forEach(field => {
      const input = form.querySelector(`#${field.id}`);
      if (!input) return;
      
      const value = input.value.trim();
      let isFieldValid = true;
      let errorMessage = "";
      
      // Check required
      if (field.required && !value) {
        isFieldValid = false;
        errorMessage = `${field.label} is required.`;
      }
      
      // Check specific types
      if (isFieldValid && value) {
        if (field.type === 'email') {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value)) {
            isFieldValid = false;
            errorMessage = "Please enter a valid email address.";
          }
        } else if (field.type === 'phone') {
          // Allow digits, spaces, hyphens, plus sign, minimum 7 digits
          const phoneRegex = /^\+?[0-9\s\-]{7,20}$/;
          if (!phoneRegex.test(value)) {
            isFieldValid = false;
            errorMessage = "Please enter a valid phone/WhatsApp number.";
          }
        }
      }
      
      // Update DOM with error or clear it
      const parent = input.parentElement;
      let errorLabel = parent.querySelector('.error-msg');
      
      if (!isFieldValid) {
        isValid = false;
        input.style.borderColor = "#c53030"; // Red borders for errors
        
        if (!errorLabel) {
          errorLabel = document.createElement('span');
          errorLabel.className = 'error-msg';
          errorLabel.style.color = '#c53030';
          errorLabel.style.fontSize = '0.75rem';
          errorLabel.style.marginTop = '0.3rem';
          errorLabel.style.display = 'block';
          parent.appendChild(errorLabel);
        }
        errorLabel.textContent = errorMessage;
      } else {
        input.style.borderColor = ""; // Reset border color
        if (errorLabel) {
          errorLabel.remove();
        }
        data[field.id] = value;
      }
    });
    
    // 3. Handle success submission callback
    if (isValid) {
      config.onSubmit(data);
    }
  }
};
