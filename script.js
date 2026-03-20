document.addEventListener('DOMContentLoaded', () => {

    /* =========================================
       1. Tab Navigation Routing (SPA logic)
       ========================================= */
    const navLinks = document.querySelectorAll('.main-nav a');
    const pageSections = document.querySelectorAll('.page-section');
    const exploreBtn = document.getElementById('goto-shop');

    const switchTab = (targetId) => {
        navLinks.forEach(nav => nav.classList.remove('active'));
        pageSections.forEach(section => section.classList.remove('active'));
        const activeLink = document.querySelector(`.main-nav a[href="#${targetId}"]`);
        if(activeLink) activeLink.classList.add('active');
        document.getElementById(targetId).classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    navLinks.forEach(link => {
        link.addEventListener('click', function(event) {
            event.preventDefault();
            switchTab(this.getAttribute('href').substring(1));
        });
    });

    if (exploreBtn) exploreBtn.addEventListener('click', () => switchTab('shop'));

    /* =========================================
       2. Sticky Header Logic
       ========================================= */
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            header.classList.add('is-sticky');
        } else {
            header.classList.remove('is-sticky');
        }
    });

    /* =========================================
       3. Image Gallery & Zoom
       ========================================= */
    const featuredImage = document.getElementById('featured-image');
    const thumbnails = document.querySelectorAll('.thumb');
    const zoomContainer = document.getElementById('zoom-container');

    thumbnails.forEach(thumb => {
        thumb.addEventListener('click', function() {
            featuredImage.src = this.src;
            document.querySelector('.thumb.active').classList.remove('active');
            this.classList.add('active');
        });
    });

    zoomContainer.addEventListener('mousemove', function(e) {
        const rect = this.getBoundingClientRect();
        const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
        const yPercent = ((e.clientY - rect.top) / rect.height) * 100;
        featuredImage.style.transformOrigin = `${xPercent}% ${yPercent}%`;
    });
    zoomContainer.addEventListener('mouseleave', () => featuredImage.style.transformOrigin = 'center');

    /* =========================================
       4. Search Functionality
       ========================================= */
    const searchInput = document.getElementById('searchInput');
    const searchableProducts = document.querySelectorAll('.searchable-product');
    const noResultsMsg = document.getElementById('noResultsMsg');

    searchInput.addEventListener('input', function() {
        // Automatically switch to shop tab if searching from home/about
        switchTab('shop'); 
        
        const searchTerm = this.value.toLowerCase().trim();
        let visibleCount = 0;

        searchableProducts.forEach(product => {
            const title = product.getAttribute('data-title').toLowerCase();
            if (title.includes(searchTerm)) {
                product.style.display = ''; // Show
                visibleCount++;
            } else {
                product.style.display = 'none'; // Hide
            }
        });

        // Show/hide "No results" message
        noResultsMsg.style.display = (visibleCount === 0) ? 'block' : 'none';
    });


    /* =========================================
       5. Shopping Cart Logic
       ========================================= */
    let cart = [];
    
    // UI Elements
    const cartToggleBtn = document.getElementById('cartToggle');
    const cartSidebar = document.getElementById('cartSidebar');
    const cartOverlay = document.getElementById('cartOverlay');
    const closeCartBtn = document.getElementById('closeCart');
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const cartCountBadge = document.getElementById('cartCount');
    const cartTotalAmount = document.getElementById('cartTotalAmount');
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');

    // Toggle Cart Visibility
    const openCart = () => {
        cartSidebar.classList.add('open');
        cartOverlay.classList.add('show');
    };
    const closeCart = () => {
        cartSidebar.classList.remove('open');
        cartOverlay.classList.remove('show');
    };

    cartToggleBtn.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);

    // Add to Cart Function
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function() {
            const product = {
                id: this.getAttribute('data-id'),
                title: this.getAttribute('data-title'),
                price: parseFloat(this.getAttribute('data-price')),
                img: this.getAttribute('data-img'),
                quantity: 1
            };

            // Check if item already exists in cart
            const existingItem = cart.find(item => item.id === product.id);
            if (existingItem) {
                existingItem.quantity++;
            } else {
                cart.push(product);
            }

            updateCartUI();
            openCart(); // Open cart automatically when item added
        });
    });

    // Render Cart Function
    function updateCartUI() {
        cartItemsContainer.innerHTML = ''; // Clear current UI
        let totalItems = 0;
        let totalPrice = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart-msg">Your cart is empty.</p>';
        } else {
            cart.forEach(item => {
                totalItems += item.quantity;
                totalPrice += (item.price * item.quantity);

                // Create cart item HTML element dynamically
                const itemEl = document.createElement('div');
                itemEl.className = 'cart-item';
                itemEl.innerHTML = `
                    <img src="${item.img}" alt="${item.title}">
                    <div class="cart-item-details">
                        <div class="cart-item-title">${item.title}</div>
                        <div style="color: #666; font-size: 0.9rem;">$${item.price.toFixed(2)}</div>
                        <div class="cart-item-controls">
                            <button class="qty-btn" onclick="changeQty('${item.id}', -1)">-</button>
                            <span>${item.quantity}</span>
                            <button class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
                        </div>
                    </div>
                `;
                cartItemsContainer.appendChild(itemEl);
            });
        }

        // Update Badges and Totals
        cartCountBadge.innerText = totalItems;
        cartTotalAmount.innerText = `$${totalPrice.toFixed(2)}`;
    }

    // Global function to handle quantity changes from inline onclick
    window.changeQty = function(id, change) {
        const item = cart.find(i => i.id === id);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                // Remove item if quantity goes to 0
                cart = cart.filter(i => i.id !== id);
            }
            updateCartUI();
        }
    };
});