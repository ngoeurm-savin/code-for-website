/* ============================================
   E-commerce Website - Main JavaScript
   ============================================ */

// ============================================
// Shopping Cart Functionality
// ============================================

// Initialize cart from localStorage or create empty cart
let cart = JSON.parse(localStorage.getItem('cart')) || [];

/**
 * Add product to cart
 * @param {number} productId - The ID of the product
 * @param {string} productName - The name of the product
 * @param {number} price - The price of the product
 * @param {string} image - The image URL of the product
 * @param {number} quantity - The quantity to add (default: 1)
 */
function addToCart(productId, productName, price, image, quantity = 1) {
    // Check if product already exists in cart
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        // Update quantity if product already exists
        existingItem.quantity += quantity;
    } else {
        // Add new product to cart
        cart.push({
            id: productId,
            name: productName,
            price: price,
            image: image,
            quantity: quantity
        });
    }
    
    // Save to localStorage
    saveCart();
    
    // Update cart UI if on cart page
    if (document.getElementById('cart-items')) {
        displayCart();
    }
    
    // Show success message
    showNotification('Product added to cart!', 'success');
}

/**
 * Remove product from cart
 * @param {number} productId - The ID of the product to remove
 */
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    
    // Update cart UI
    if (document.getElementById('cart-items')) {
        displayCart();
    }
    
    showNotification('Product removed from cart!', 'info');
}

/**
 * Update product quantity in cart
 * @param {number} productId - The ID of the product
 * @param {number} quantity - The new quantity
 */
function updateCartQuantity(productId, quantity) {
    if (quantity <= 0) {
        removeFromCart(productId);
        return;
    }
    
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = quantity;
        saveCart();
        displayCart();
    }
}

/**
 * Save cart to localStorage
 */
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

/**
 * Get cart total
 * @returns {number} The total price of all items in cart
 */
function getCartTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

/**
 * Get cart item count
 * @returns {number} The total number of items in cart
 */
function getCartItemCount() {
    return cart.reduce((count, item) => count + item.quantity, 0);
}

/**
 * Display cart items on cart page
 */
function displayCart() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total');
    const cartCountElement = document.getElementById('cart-count');
    
    if (!cartItemsContainer) return;
    
    // Update cart count in navbar
    if (cartCountElement) {
        const itemCount = getCartItemCount();
        cartCountElement.textContent = itemCount;
        cartCountElement.style.display = itemCount > 0 ? 'inline-block' : 'none';
    }
    
    // Clear cart container
    cartItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="text-center py-5">
                <h4>Your cart is empty</h4>
                <p class="text-muted">Add some products to get started!</p>
                <a href="products.html" class="btn btn-primary mt-3">Browse Products</a>
            </div>
        `;
        if (cartTotalElement) {
            cartTotalElement.textContent = '$0.00';
        }
        return;
    }
    
    // Display each cart item
    cart.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item';
        itemElement.innerHTML = `
            <div class="row">
                <div class="col-md-2">
                    <img src="${item.image}" alt="${item.name}" class="img-fluid">
                </div>
                <div class="col-md-4">
                    <h5>${item.name}</h5>
                    <p class="text-muted">Price: $${item.price.toFixed(2)}</p>
                </div>
                <div class="col-md-3">
                    <label class="form-label">Quantity:</label>
                    <div class="quantity-selector">
                        <button class="btn btn-sm btn-outline-secondary" onclick="updateCartQuantity(${item.id}, ${item.quantity - 1})">-</button>
                        <input type="number" class="form-control" value="${item.quantity}" min="1" 
                               onchange="updateCartQuantity(${item.id}, parseInt(this.value))">
                        <button class="btn btn-sm btn-outline-secondary" onclick="updateCartQuantity(${item.id}, ${item.quantity + 1})">+</button>
                    </div>
                </div>
                <div class="col-md-2">
                    <p class="fw-bold">$${(item.price * item.quantity).toFixed(2)}</p>
                </div>
                <div class="col-md-1">
                    <button class="btn btn-danger btn-sm" onclick="removeFromCart(${item.id})">
                        <i class="bi bi-trash"></i> Remove
                    </button>
                </div>
            </div>
        `;
        cartItemsContainer.appendChild(itemElement);
    });
    
    // Update total
    if (cartTotalElement) {
        cartTotalElement.textContent = '$' + getCartTotal().toFixed(2);
    }
    
    // Update summary if it exists
    updateCartSummary();
}

/**
 * Update cart summary in checkout page
 */
function updateCartSummary() {
    const summaryItems = document.getElementById('order-summary-items');
    const subtotalElement = document.getElementById('order-subtotal');
    const taxElement = document.getElementById('order-tax');
    const shippingElement = document.getElementById('order-shipping');
    const totalElement = document.getElementById('order-total');
    
    if (summaryItems) {
        summaryItems.innerHTML = '';
        let subtotal = 0;
        
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;
            
            const summaryItem = document.createElement('div');
            summaryItem.className = 'order-summary-item';
            summaryItem.innerHTML = `
                <div>
                    <strong>${item.name}</strong><br>
                    <small class="text-muted">Qty: ${item.quantity} x $${item.price.toFixed(2)}</small>
                </div>
                <div>$${itemTotal.toFixed(2)}</div>
            `;
            summaryItems.appendChild(summaryItem);
        });
        
        const tax = subtotal * 0.1; // 10% tax
        const shipping = subtotal > 100 ? 0 : 10; // Free shipping over $100
        const total = subtotal + tax + shipping;
        
        if (subtotalElement) {
            subtotalElement.textContent = '$' + subtotal.toFixed(2);
        }
        
        if (taxElement) {
            taxElement.textContent = '$' + tax.toFixed(2);
        }
        
        if (shippingElement) {
            shippingElement.textContent = shipping === 0 ? 'FREE' : '$' + shipping.toFixed(2);
        }
        
        if (totalElement) {
            totalElement.textContent = '$' + total.toFixed(2);
        }
    }
}

// ============================================
// Form Validation
// ============================================

/**
 * Validate email format
 * @param {string} email - The email to validate
 * @returns {boolean} True if valid, false otherwise
 */
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate login form
 * @param {Event} event - The form submit event
 */
function validateLoginForm(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const emailError = document.getElementById('email-error');
    const passwordError = document.getElementById('password-error');
    
    let isValid = true;
    
    // Validate email
    if (!email) {
        emailError.textContent = 'Email is required';
        document.getElementById('email').classList.add('is-invalid');
        isValid = false;
    } else if (!validateEmail(email)) {
        emailError.textContent = 'Please enter a valid email address';
        document.getElementById('email').classList.add('is-invalid');
        isValid = false;
    } else {
        emailError.textContent = '';
        document.getElementById('email').classList.remove('is-invalid');
    }
    
    // Validate password
    if (!password) {
        passwordError.textContent = 'Password is required';
        document.getElementById('password').classList.add('is-invalid');
        isValid = false;
    } else if (password.length < 6) {
        passwordError.textContent = 'Password must be at least 6 characters';
        document.getElementById('password').classList.add('is-invalid');
        isValid = false;
    } else {
        passwordError.textContent = '';
        document.getElementById('password').classList.remove('is-invalid');
    }
    
    if (isValid) {
        // Store user session (in a real app, this would be handled by a backend)
        localStorage.setItem('userLoggedIn', 'true');
        localStorage.setItem('userEmail', email);
        showNotification('Login successful! Redirecting...', 'success');
        setTimeout(() => {
            window.location.href = 'profile.html';
        }, 1500);
    }
}

/**
 * Validate registration form
 * @param {Event} event - The form submit event
 */
function validateRegisterForm(event) {
    event.preventDefault();
    
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const phone = document.getElementById('phone').value.trim();
    
    let isValid = true;
    
    // Validate name
    if (!name || name.length < 2) {
        document.getElementById('name-error').textContent = 'Name must be at least 2 characters';
        document.getElementById('name').classList.add('is-invalid');
        isValid = false;
    } else {
        document.getElementById('name-error').textContent = '';
        document.getElementById('name').classList.remove('is-invalid');
    }
    
    // Validate email
    if (!email) {
        document.getElementById('email-error').textContent = 'Email is required';
        document.getElementById('email').classList.add('is-invalid');
        isValid = false;
    } else if (!validateEmail(email)) {
        document.getElementById('email-error').textContent = 'Please enter a valid email address';
        document.getElementById('email').classList.add('is-invalid');
        isValid = false;
    } else {
        document.getElementById('email-error').textContent = '';
        document.getElementById('email').classList.remove('is-invalid');
    }
    
    // Validate password
    if (!password) {
        document.getElementById('password-error').textContent = 'Password is required';
        document.getElementById('password').classList.add('is-invalid');
        isValid = false;
    } else if (password.length < 6) {
        document.getElementById('password-error').textContent = 'Password must be at least 6 characters';
        document.getElementById('password').classList.add('is-invalid');
        isValid = false;
    } else {
        document.getElementById('password-error').textContent = '';
        document.getElementById('password').classList.remove('is-invalid');
    }
    
    // Validate confirm password
    if (!confirmPassword) {
        document.getElementById('confirm-password-error').textContent = 'Please confirm your password';
        document.getElementById('confirm-password').classList.add('is-invalid');
        isValid = false;
    } else if (password !== confirmPassword) {
        document.getElementById('confirm-password-error').textContent = 'Passwords do not match';
        document.getElementById('confirm-password').classList.add('is-invalid');
        isValid = false;
    } else {
        document.getElementById('confirm-password-error').textContent = '';
        document.getElementById('confirm-password').classList.remove('is-invalid');
    }
    
    // Validate phone (optional but if provided, should be valid)
    if (phone && !/^\d{10,15}$/.test(phone)) {
        document.getElementById('phone-error').textContent = 'Please enter a valid phone number';
        document.getElementById('phone').classList.add('is-invalid');
        isValid = false;
    } else {
        document.getElementById('phone-error').textContent = '';
        document.getElementById('phone').classList.remove('is-invalid');
    }
    
    if (isValid) {
        // Store user data (in a real app, this would be sent to a backend)
        localStorage.setItem('userLoggedIn', 'true');
        localStorage.setItem('userEmail', email);
        localStorage.setItem('userName', name);
        showNotification('Registration successful! Redirecting...', 'success');
        setTimeout(() => {
            window.location.href = 'profile.html';
        }, 1500);
    }
}

/**
 * Validate checkout form
 * @param {Event} event - The form submit event
 */
function validateCheckoutForm(event) {
    event.preventDefault();
    
    // Check if cart is empty
    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'danger');
        return;
    }
    
    const requiredFields = [
        'billing-name', 'billing-email', 'billing-phone',
        'billing-address', 'billing-city', 'billing-zip',
        'shipping-name', 'shipping-address', 'shipping-city', 'shipping-zip'
    ];
    
    let isValid = true;
    
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        const errorElement = document.getElementById(fieldId + '-error');
        
        if (!field.value.trim()) {
            if (errorElement) {
                errorElement.textContent = 'This field is required';
            }
            field.classList.add('is-invalid');
            isValid = false;
        } else {
            if (errorElement) {
                errorElement.textContent = '';
            }
            field.classList.remove('is-invalid');
        }
    });
    
    // Validate email
    const billingEmail = document.getElementById('billing-email').value.trim();
    if (billingEmail && !validateEmail(billingEmail)) {
        document.getElementById('billing-email-error').textContent = 'Please enter a valid email';
        document.getElementById('billing-email').classList.add('is-invalid');
        isValid = false;
    }
    
    // Check if payment method is selected
    const selectedPayment = document.querySelector('input[name="payment-method"]:checked');
    if (!selectedPayment) {
        showNotification('Please select a payment method', 'danger');
        isValid = false;
    }
    
    if (isValid) {
        // Clear cart
        cart = [];
        saveCart();
        
        showNotification('Order placed successfully! Thank you for your purchase.', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
    }
}

/**
 * Validate contact form
 * @param {Event} event - The form submit event
 */
function validateContactForm(event) {
    event.preventDefault();
    
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();
    
    let isValid = true;
    
    // Validate name
    if (!name) {
        document.getElementById('name-error').textContent = 'Name is required';
        document.getElementById('name').classList.add('is-invalid');
        isValid = false;
    } else {
        document.getElementById('name-error').textContent = '';
        document.getElementById('name').classList.remove('is-invalid');
    }
    
    // Validate email
    if (!email) {
        document.getElementById('email-error').textContent = 'Email is required';
        document.getElementById('email').classList.add('is-invalid');
        isValid = false;
    } else if (!validateEmail(email)) {
        document.getElementById('email-error').textContent = 'Please enter a valid email address';
        document.getElementById('email').classList.add('is-invalid');
        isValid = false;
    } else {
        document.getElementById('email-error').textContent = '';
        document.getElementById('email').classList.remove('is-invalid');
    }
    
    // Validate message
    if (!message) {
        document.getElementById('message-error').textContent = 'Message is required';
        document.getElementById('message').classList.add('is-invalid');
        isValid = false;
    } else if (message.length < 10) {
        document.getElementById('message-error').textContent = 'Message must be at least 10 characters';
        document.getElementById('message').classList.add('is-invalid');
        isValid = false;
    } else {
        document.getElementById('message-error').textContent = '';
        document.getElementById('message').classList.remove('is-invalid');
    }
    
    if (isValid) {
        showNotification('Thank you for your message! We will get back to you soon.', 'success');
        event.target.reset();
    }
}

// ============================================
// Utility Functions
// ============================================

/**
 * Show notification message
 * @param {string} message - The message to display
 * @param {string} type - The type of notification (success, error, info, danger)
 */
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show`;
    notification.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

/**
 * Initialize cart count in navbar
 */
function initCartCount() {
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
        const itemCount = getCartItemCount();
        cartCountElement.textContent = itemCount;
        cartCountElement.style.display = itemCount > 0 ? 'inline-block' : 'none';
    }
}

/**
 * Check if user is logged in
 * @returns {boolean} True if user is logged in
 */
function isUserLoggedIn() {
    return localStorage.getItem('userLoggedIn') === 'true';
}

/**
 * Logout user
 */
function logout() {
    localStorage.removeItem('userLoggedIn');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userName');
    showNotification('Logged out successfully!', 'info');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

/**
 * Initialize page
 */
function initPage() {
    // Initialize cart count
    initCartCount();
    
    // Display cart if on cart page
    if (document.getElementById('cart-items')) {
        displayCart();
    }
    
    // Update cart summary if on checkout page
    if (document.getElementById('order-summary-items')) {
        updateCartSummary();
    }
    
    // Set up payment method selection
    document.querySelectorAll('input[name="payment-method"]').forEach(radio => {
        radio.addEventListener('change', function() {
            document.querySelectorAll('.payment-method').forEach(method => {
                method.classList.remove('active');
            });
            if (this.checked) {
                this.closest('.payment-method').classList.add('active');
            }
        });
    });
    
    // Set up same as billing checkbox
    const sameAsBilling = document.getElementById('same-as-billing');
    if (sameAsBilling) {
        sameAsBilling.addEventListener('change', function() {
            const shippingFields = ['shipping-name', 'shipping-address', 'shipping-city', 'shipping-state', 'shipping-zip'];
            const billingFields = ['billing-name', 'billing-address', 'billing-city', 'billing-state', 'billing-zip'];
            
            shippingFields.forEach((shippingField, index) => {
                const shippingElement = document.getElementById(shippingField);
                const billingElement = document.getElementById(billingFields[index]);
                
                if (shippingElement && billingElement) {
                    shippingElement.disabled = this.checked;
                    if (this.checked) {
                        shippingElement.value = billingElement.value;
                    } else {
                        shippingElement.value = '';
                    }
                }
            });
        });
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initPage);

