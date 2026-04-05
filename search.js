// search.js - COMPLETE FIXED VERSION
document.addEventListener("DOMContentLoaded", () => {
    // COMPLETE PRODUCTS ARRAY (ALL 16 PRODUCTS WITH FULL DETAILS)
    const products = [
        { id: 1, name: "Grey Shoes Men Velour Collection", price: 2000, image: "images/card-image1 (1).jpg" },
        { id: 2, name: "Leather Black Handbag Velour Collection", price: 4200, image: "images/card-image2.jpg" },
        { id: 3, name: "Grey Overcoat Velour Collection", price: 4000, image: "images/card-image3.jpg" },
        { id: 4, name: "Black Overcoat Velour Collection", price: 6000, image: "images/card-image4.jpg" },
        { id: 5, name: "Bagpack 20L Sovereign Collection", price: 3700, image: "images/card-image5.jpg" },
        { id: 6, name: "Folding Umbrella Sovereign Collection", price: 2000, image: "images/card-image6.jpg" },
        { id: 7, name: "Braided Leather Bracelet Sovereign Collection", price: 2000, image: "images/card-image7 (1).jpg" },
        { id: 8, name: "Luxury Suspenders / Braces", price: 2000, image: "images/card-image8.jpg" },
        { id: 9, name: "Grey Boots Women Midnight Vault", price: 3500, image: "images/card-image9.jpg" },
        { id: 10, name: "Grey Handbag Midnight Vault", price: 5500, image: "images/card-image10.jpg" },
        { id: 11, name: "Black Leather Bagpack Midnight Vault", price: 3800, image: "images/card-image11.jpg" },
        { id: 12, name: "Green Casual Overshirt", price: 2500, image: "images/card-image12.jpg" },
        { id: 13, name: "Women's Aurora Gold Mesh Watch", price: 9500, image: "images/card-13.jpg" },
        { id: 14, name: "Bluewave Classic Hoodie", price: 3000, image: "images/card-14.jpg" },
        { id: 15, name: "Earthline Utility Jacket", price: 4800, image: "images/card-15.jpg" },
        { id: 16, name: "Desert Beige Utility Pants", price: 2500, image: "images/card-16.jpg" }
    ];

    const input = document.getElementById("searchInput");
    const btn = document.getElementById("searchBtn");
    const results = document.getElementById("searchResults");

    // LOADING STATE
    function showLoading(query = '') {
        results.innerHTML = `
            <div class="loading" style="grid-column: 1/-1; text-align: center; padding: 4rem;">
                <div style="width: 40px; height: 40px; border: 3px solid #f3f3f3; border-top: 3px solid var(--primary-clr); border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 1rem;"></div>
                <p>Searching for "${query}"...</p>
            </div>
        `;
    }

    // EMPTY STATE
    function showEmpty(query = '') {
        results.innerHTML = `
            <div class="empty-state" style="grid-column: 1/-1; text-align: center; padding: 4rem 1rem;">
                <i class="fa-solid fa-magnifying-glass" style="font-size: 4rem; color: #d1d5db; margin-bottom: 1rem;"></i>
                <h3 style="font-size: 1.4rem; margin-bottom: 0.5rem;">No products found</h3>
                <p>${query ? `for "${query}"` : 'Try "shoes", "bag", "jacket"'}</p>
                <a href="index.php" style="margin-top: 1.5rem; padding: 0.8rem 2rem; background: var(--primary-clr); color: white; text-decoration: none; border-radius: 8px; display: inline-block;">Browse All Products</a>
            </div>
        `;
    }

    // MAIN SEARCH FUNCTION
    function performSearch() {
        const query = input.value.trim();
        
        if (!query) {
            showEmpty();
            return;
        }

        showLoading(query);

        // FAKE API DELAY (realistic)
        setTimeout(() => {
            // SEARCH BY PRODUCT NAME
            const filtered = products.filter(product => 
                product.name.toLowerCase().includes(query.toLowerCase())
            );

            if (filtered.length === 0) {
                showEmpty(query);
                return;
            }

            // CREATE PERFECTLY SIZED CARDS
            results.innerHTML = '';
            filtered.forEach(product => {
                const card = document.createElement('div');
                card.className = 'card search-card'; // BOTH CLASSES
                card.innerHTML = `
                    <img src="${product.image}" alt="${product.name}" loading="lazy">
                    <div class="card-content search-card-content">
                        <p class="title">${product.name}</p>
                        <span class="amount search-price">₹${product.price.toLocaleString('en-IN')}</span>
                        <button class="add-to-cart-search search-add-btn" data-product='${JSON.stringify(product).replace(/'/g, "\\'")}'>
                            <i class="fa-solid fa-cart-plus"></i> Add to Cart
                        </button>
                    </div>
                `;

                // ADD TO CART - WORKS WITH OR WITHOUT cart-utils.js
                const addBtn = card.querySelector('.add-to-cart-search');
                addBtn.addEventListener('click', function() {
                    const productData = JSON.parse(this.dataset.product);
                    
                    // TRY GLOBAL addToCart FIRST
                    if (typeof addToCart === 'function') {
                        addToCart(productData);
                    } else {
                        // FALLBACK LOCALSTORAGE CART
                        let cart = JSON.parse(localStorage.getItem('cart') || '[]');
                        const exists = cart.find(item => item.id === productData.id);
                        if (!exists) {
                            cart.push(productData);
                            localStorage.setItem('cart', JSON.stringify(cart));
                        }
                    }
                    
                    // UPDATE BUTTON VISUAL
                    this.innerHTML = '<i class="fa-solid fa-check"></i> Added!';
                    this.style.background = 'var(--tag-clr)';
                    this.disabled = true;
                    
                    setTimeout(() => {
                        this.innerHTML = '<i class="fa-solid fa-cart-plus"></i> Add to Cart';
                        this.style.background = 'var(--primary-clr)';
                        this.disabled = false;
                    }, 1500);
                });

                results.appendChild(card);
            });
        }, 600);
    }

    // EVENT LISTENERS
    btn?.addEventListener('click', performSearch);
    input?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') performSearch();
    });

    // REAL-TIME SEARCH (as you type)
    let searchTimeout;
    input?.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        const query = input.value.trim();
        if (query.length >= 2) { // Only search after 2+ chars
            searchTimeout = setTimeout(performSearch, 400);
        } else if (!query) {
            results.innerHTML = '';
        }
    });
});
