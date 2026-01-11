const API_URL = 'https://fakestoreapi.com/products';
let products = [];

async function initAdmin() {

    const storedProducts = localStorage.getItem('products');

    if (storedProducts) {
        products = JSON.parse(storedProducts);
    } else {

        const res = await fetch(API_URL);
        products = await res.json();
        localStorage.setItem('products', JSON.stringify(products));
    }
    
    renderAdminTable();
    updateStats();
}

function renderAdminTable() {
    const tbody = document.getElementById('admin-product-list');
    tbody.innerHTML = products.map((p, index) => `
        <tr>
            <td>${p.id}</td>
            <td><img src="${p.image || 'https://via.placeholder.com/40'}" width="40" height="40" style="object-fit:contain"></td>
            <td>${p.title.substring(0, 40)}...</td>
            <td>$${parseFloat(p.price).toFixed(2)}</td>
            <td>
                <button class="action-btn" onclick="deleteProduct(${index})">Delete</button>
            </td>
        </tr>
    `).join('');
}

function updateStats() {
    document.getElementById('stat-total-products').innerText = products.length;
}

function addProduct() {
    const title = document.getElementById('new-title').value;
    const price = parseFloat(document.getElementById('new-price').value);
    const img = document.getElementById('new-img').value;

    if (title && price) {
        const newProduct = {
            id: Date.now(),
            title: title,
            price: price,
            image: img || 'https://via.placeholder.com/150',
            description: "New product added by admin"
        };
        
    
        products.unshift(newProduct); 
        localStorage.setItem('products', JSON.stringify(products));
        document.getElementById('new-title').value = "";
        document.getElementById('new-price').value = "";
        document.getElementById('new-img').value = "";
        
        renderAdminTable();
        updateStats();
        alert("Product Added Successfully!");
    } else {
        alert("Please enter title and price");
    }
}

function deleteProduct(index) {
    if(confirm("Are you sure you want to remove this item? This will remove it from the shop page.")) {
        products.splice(index, 1);
        localStorage.setItem('products', JSON.stringify(products));
        
        renderAdminTable();
        updateStats();
    }
}

initAdmin();