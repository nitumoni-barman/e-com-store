const API_URL = 'https://fakestoreapi.com/products';
let products = [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];

async function init() {
    const storedProducts = localStorage.getItem('products');

    if (storedProducts) {
        products = JSON.parse(storedProducts);
    } else {
        try {
            const res = await fetch(API_URL);
            products = await res.json();
            localStorage.setItem('products', JSON.stringify(products));
        } catch (err) {
            console.error("Error fetching products:", err);
        }
    }
    renderProducts();
    updateCartUI();
}


function renderProducts() {
    const container = document.getElementById('product-list');
    
    if (products.length === 0) {
        container.innerHTML = '<p>No products found.</p>';
        return;
    }

    container.innerHTML = products.map(product => `
        <div class="card">
            <img src="${product.image || 'https://via.placeholder.com/150'}" alt="${product.title}">
            <div>
                <h3>${product.title.substring(0, 30)}${product.title.length > 30 ? '...' : ''}</h3>
                <p class="price">$${parseFloat(product.price).toFixed(2)}</p>
            </div>
            <button class="btn-add" onclick="addToCart(${product.id})">
                Add to Cart
            </button>
        </div>
    `).join('');
}

function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.qty++;
    } else {
        cart.push({ ...product, qty: 1 });
    }

    saveCart();
    showToast("Item added to cart!");
    if(document.body.classList.contains('cart-open')) renderCartItems();
}

function updateQty(id, change) {
    const itemIndex = cart.findIndex(item => item.id === id);
    if (itemIndex > -1) {
        cart[itemIndex].qty += change;
        if (cart[itemIndex].qty <= 0) {
            cart.splice(itemIndex, 1);
        }
        saveCart();
        renderCartItems();
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
}

function updateCartUI() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    document.getElementById('cart-count').innerText = count;
}

function toggleCart() {
    const body = document.body;
    const container = document.getElementById('cart-container');
    
    if (body.classList.contains('cart-open')) {
        body.classList.remove('cart-open');
        container.classList.remove('cart-open');
    } else {
        body.classList.add('cart-open');
        container.classList.add('cart-open');
        renderCartItems();
    }
}

function renderCartItems() {
    const cartList = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total');
    
    if (cart.length === 0) {
        cartList.innerHTML = `<p style="text-align:center; color:#888; margin-top:20px;">Your cart is empty.</p>`;
        totalEl.innerText = "$0.00";
        return;
    }

    let total = 0;
    cartList.innerHTML = cart.map(item => {
        const itemTotal = item.price * item.qty;
        total += itemTotal;
        return `
        <div class="cart-item">
            <img src="${item.image || 'https://via.placeholder.com/50'}" alt="${item.title}">
            <div class="cart-item-details">
                <div class="cart-item-title">${item.title.substring(0, 20)}...</div>
                <div>$${item.price} x ${item.qty}</div>
                <div class="cart-controls">
                    <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
                    <span>${item.qty}</span>
                    <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
                </div>
            </div>
            <div>$${itemTotal.toFixed(2)}</div>
        </div>`;
    }).join('');

    totalEl.innerText = "$" + total.toFixed(2);
}

function checkout() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }
   
    if(confirm(`Proceed to checkout? Total: $${document.getElementById('cart-total').innerText}`)) {
        showToast("Order placed successfully! 🎉");
        cart = [];
        saveCart();
        toggleCart();
    }
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.className = "show";
    toast.innerText = message;
    setTimeout(function(){ toast.className = toast.className.replace("show", ""); }, 3000);
}

init();