
// ==========================================
// SHOPOHOLICS - MAIN JAVASCRIPT
// ==========================================

// Add your business WhatsApp number later.
// Format: 923001234567 (without +, spaces or dashes)
const WHATSAPP_NUMBER = "";

// Local storage keys
const PRODUCT_KEY = "shopoholics-products";
const CART_KEY = "shopoholics-cart";
const ORDER_KEY = "shopoholics-orders";

// ==========================================
// DEFAULT PRODUCTS
// ==========================================

const defaultProducts = [
    {
        id: 1,
        name: "Fashion Dress",
        description: "A stylish and comfortable fashion dress for everyday wear and special occasions.",
        price: 2500,
        quantity: 10,
        stockStatus: "In Stock",
        category: "Clothing",
        image: "https://placehold.co/300x220?text=Dress"
    },
    {
        id: 2,
        name: "Stylish Shoes",
        description: "Comfortable and fashionable shoes suitable for everyday use.",
        price: 3500,
        quantity: 10,
        stockStatus: "In Stock",
        category: "Shoes",
        image: "https://placehold.co/300x220?text=Shoes"
    },
    {
        id: 3,
        name: "Beautiful Handbag",
        description: "A beautiful handbag for carrying your everyday essentials.",
        price: 2000,
        quantity: 10,
        stockStatus: "In Stock",
        category: "Bags",
        image: "https://placehold.co/300x220?text=Handbag"
    },
    {
        id: 4,
        name: "Luxury Watch",
        description: "A stylish watch that adds a finishing touch to your outfit.",
        price: 1800,
        quantity: 10,
        stockStatus: "In Stock",
        category: "Accessories",
        image: "https://placehold.co/300x220?text=Watch"
    },
    {
        id: 5,
        name: "Jewellery Set",
        description: "A lovely jewellery set for parties and special occasions.",
        price: 1500,
        quantity: 10,
        stockStatus: "In Stock",
        category: "Accessories",
        image: "https://placehold.co/300x220?text=Jewellery"
    },
    {
        id: 6,
        name: "Headphones",
        description: "Everyday headphones for music, videos and entertainment.",
        price: 2200,
        quantity: 10,
        stockStatus: "In Stock",
        category: "Electronics",
        image: "https://placehold.co/300x220?text=Headphones"
    }
];

// ==========================================
// LOCAL STORAGE
// ==========================================

function loadData(key, fallback) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch (error) {
        return fallback;
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

let products = loadData(PRODUCT_KEY, null);

if (!Array.isArray(products) || products.length === 0) {
    products = defaultProducts.map(product => ({ ...product }));
} else {
    // Keep existing products and add stock fields safely.
    products = products.map(product => {
        const oldDefault = defaultProducts.find(
            item => String(item.id) === String(product.id)
        );

        const quantity = Number.isInteger(Number(product.quantity))
            ? Math.max(0, Number(product.quantity))
            : 10;

        return {
            ...product,
            description: product.description ||
                (oldDefault ? oldDefault.description : "Contact the store for product details."),
            quantity: quantity,
            stockStatus: quantity > 0 ? "In Stock" : "Out of Stock",
            image: product.image ||
                (oldDefault ? oldDefault.image : "https://placehold.co/300x220?text=Product")
        };
    });
}

saveData(PRODUCT_KEY, products);

let cart = loadData(CART_KEY, []);
if (!Array.isArray(cart)) cart = [];

let orders = loadData(ORDER_KEY, []);
if (!Array.isArray(orders)) orders = [];

let selectedCategory = "All";

// ==========================================
// PRICE AND PRODUCT HELPERS
// ==========================================

function formatPrice(price) {
    return Number(price || 0).toLocaleString("en-PK");
}

function getProduct(id) {
    return products.find(product =>
        String(product.id) === String(id)
    );
}

function getCartQuantity(id) {
    return cart.filter(item =>
        String(item.id) === String(id)
    ).length;
}

function getStock(product) {
    return Math.max(0, Number(product.quantity) || 0);
}

function getStockStatus(product) {
    return getStock(product) > 0 ? "In Stock" : "Out of Stock";
}

// ==========================================
// HOME PAGE - DISPLAY PRODUCTS
// ==========================================

function renderProducts() {
    const list = document.getElementById("product-list");
    if (!list) return;

    const searchInput = document.getElementById("search");
    const search = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

    list.innerHTML = "";

    const filtered = products.filter(product => {
        const searchableText = (
            product.name + " " +
            product.category + " " +
            (product.description || "")
        ).toLowerCase();

        return searchableText.includes(search) &&
            (
                selectedCategory === "All" ||
                product.category === selectedCategory
            );
    });

    const noProducts = document.getElementById("no-products");

    if (noProducts) {
        noProducts.hidden = filtered.length > 0;
    }

    filtered.forEach(product => {
        const stock = Number(product.quantity ?? 0);
        const available = stock > 0 &&
            product.stockStatus !== "Out of Stock";

        const card = document.createElement("div");
        card.className = "product-card";

        card.innerHTML = `
            <img
                src="${product.image || 'https://placehold.co/300x220?text=Product'}"
                alt="${product.name}"
                class="product-image"
            >

            <div class="product-content">
                <p class="product-category">${product.category}</p>

                <h3>${product.name}</h3>

                <p class="product-price">
                    Rs. ${Number(product.price).toLocaleString("en-PK")}
                </p>

                <p class="card-description">
                    ${product.description || "No description available."}
                </p>

                <p class="stock-status">
                    ${available ? "In Stock (" + stock + " available)" : "Out of Stock"}
                </p>

                <div class="card-actions">
                    <button
                        class="outline-button"
                        onclick="window.location.href='product.html?id=${product.id}'"
                    >
                        View Details
                    </button>

                    <button
                        class="primary-button"
                        onclick="addToCart('${product.id}', 1)"
                        ${available ? "" : "disabled"}
                    >
                        Add to Cart
                    </button>
                </div>
            </div>
        `;

        list.appendChild(card);
    });
}


    filtered.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-box";

        const img = document.createElement("img");
        img.src = product.image;
        img.alt = product.name;

        img.onerror = function () {
            this.onerror = null;
            this.src = "https://placehold.co/300x220?text=No+Image";
        };

        const name = document.createElement("h3");
        name.textContent = product.name;

        const category = document.createElement("p");
        category.className = "product-category";
        category.textContent = product.category;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent = "Rs. " + formatPrice(product.price);

        const description = document.createElement("p");
        description.className = "card-description";
        description.textContent = product.description || "";

        const stock = document.createElement("p");
        stock.className = "stock-status";
        stock.textContent = getStockStatus(product) +
            " — " + getStock(product) + " available";

        if (getStock(product) === 0) {
            stock.classList.add("out-of-stock");
        }

        const addButton = document.createElement("button");
        addButton.type = "button";

        if (getStock(product) === 0) {
            addButton.textContent = "Out of Stock";
            addButton.disabled = true;
            addButton.classList.add("disabled-button");
        } else {
            addButton.textContent = "Add to Cart";
            addButton.addEventListener("click", () => {
                addToCart(product.id);
            });
        }

        card.append(
            img,
            name,
            category,
            price,
            description,
            stock,
            addButton
        );

        list.appendChild(card);
    });
}

// ==========================================
// SHOPPING CART
// ==========================================

function addToCart(id) {
    const product = getProduct(id);

    if (!product) {
        alert("Product not found.");
        return;
    }

    const availableStock = getStock(product);
    const alreadyInCart = getCartQuantity(id);

    if (availableStock <= 0) {
        alert("Sorry! This product is Out of Stock.");
        return;
    }

    if (alreadyInCart >= availableStock) {
        alert("Only " + availableStock +
            " item(s) are available in stock.");
        return;
    }

    // Keep the existing cart format: one product entry per unit.
    cart.push({ ...product });

    saveData(CART_KEY, cart);

    renderCart();
    renderProducts();

    alert(product.name + " added to your cart!");
}

function renderCart() {
    const list = document.getElementById("cart-items");

    if (list) {
        list.innerHTML = "";

        if (cart.length === 0) {
            list.innerHTML = "<p>Your cart is empty.</p>";
        }

        let total = 0;
        let hasStockProblem = false;

        cart.forEach((item, index) => {
            const currentProduct = getProduct(item.id);
            const product = currentProduct || item;

            const row = document.createElement("div");
            row.className = "cart-item";

            const details = document.createElement("div");

            const name = document.createElement("h3");
            name.textContent = product.name;

            const price = document.createElement("p");
            price.textContent =
                "Unit Price: Rs. " + formatPrice(product.price);

            const quantity = document.createElement("p");
            const sameProductInCart = getCartQuantity(item.id);
            quantity.textContent = "Quantity in cart: " + sameProductInCart;

            const subtotal = document.createElement("strong");
            subtotal.textContent =
                "Subtotal: Rs. " +
                formatPrice(Number(product.price) * sameProductInCart);

            const stock = document.createElement("p");
            const available = currentProduct ? getStock(currentProduct) : 0;

            if (sameProductInCart > available) {
                stock.textContent = "Stock limit exceeded. Please remove extra items.";
                stock.className = "out-of-stock";
                hasStockProblem = true;
            } else if (available === 0) {
                stock.textContent = "Out of Stock";
                stock.className = "out-of-stock";
                hasStockProblem = true;
            } else {
                stock.textContent = "Available stock: " + available;
            }

            details.append(name, price, quantity, subtotal, stock);

            const remove = document.createElement("button");
            remove.type = "button";
            remove.textContent = "Remove";
            remove.className = "remove-cart";

            remove.addEventListener("click", () => {
                cart.splice(index, 1);
                saveData(CART_KEY, cart);
                renderCart();
                renderProducts();
            });

            row.append(details, remove);
            list.appendChild(row);

            total += Number(product.price) || 0;
        });

        const cartTotal = document.getElementById("cart-total");

        if (cartTotal) {
            cartTotal.textContent = formatPrice(total);
        }

        const orderButton = document.getElementById("whatsapp-order");

        if (orderButton) {
            orderButton.disabled = cart.length === 0 || hasStockProblem;
        }
    }

    // Update navigation cart count.
    const count = document.getElementById("nav-count");
    if (count) count.textContent = cart.length;

    document.querySelectorAll(".nav-count").forEach(element => {
        element.textContent = cart.length;
    });

    const cartCount = document.getElementById("cart-count");
    if (cartCount) cartCount.textContent = cart.length;
}

// ==========================================
// CLEAR CART
// ==========================================

function clearCart() {
    if (cart.length === 0) {
        alert("Your cart is already empty!");
        return;
    }

    if (!confirm("Are you sure you want to clear your cart?")) {
        return;
    }

    cart = [];
    saveData(CART_KEY, cart);

    renderCart();
    renderProducts();
}

// ==========================================
// ORDER THROUGH WHATSAPP
// ==========================================

function orderOnWhatsApp() {
    if (cart.length === 0) {
        alert("Your cart is empty! Please add products first.");
        return;
    }

    if (!WHATSAPP_NUMBER) {
        alert(
            "WhatsApp ordering is not connected yet. " +
            "Add your business number in script.js later."
        );
        return;
    }

    const groupedItems = {};

    for (const item of cart) {
        const product = getProduct(item.id);

        if (!product || getStock(product) <= 0) {
            alert("One of your products is no longer available.");
            return;
        }

        const key = String(product.id);

        if (!groupedItems[key]) {
            groupedItems[key] = {
                product: product,
                quantity: 0
            };
        }

        groupedItems[key].quantity++;
    }

    let total = 0;
    let message =
        "Hello SHOPOHOLICS!\n" +
        "I would like to place an order.\n\n";

    for (const item of Object.values(groupedItems)) {
        const product = item.product;

        if (item.quantity > getStock(product)) {
            alert(
                "Only " + getStock(product) +
                " unit(s) of " + product.name + " are available."
            );
            return;
        }

        const subtotal = Number(product.price) * item.quantity;
        total += subtotal;

        message +=
            product.name +
            " x " + item.quantity +
            " = Rs. " + formatPrice(subtotal) + "\n";
    }

    message +=
        "\nTotal Amount: Rs. " + formatPrice(total) +
        "\n\nPlease confirm my order. Thank you!";

    const whatsappURL =
        "https://wa.me/" +
        WHATSAPP_NUMBER +
        "?text=" +
        encodeURIComponent(message);

    window.open(whatsappURL, "_blank");
}

// ==========================================
// ADMIN - ADD AND EDIT PRODUCTS
// ==========================================

function setupAdmin() {
    const form = document.getElementById("product-form");
    if (!form) return;

    const stockSelect = document.getElementById("product-stock");
    const quantityInput = document.getElementById("product-quantity");

    // Selecting Out of Stock sets quantity to zero.
    if (stockSelect && quantityInput) {
        stockSelect.addEventListener("change", function () {
            if (this.value === "Out of Stock") {
                quantityInput.value = 0;
            } else if (Number(quantityInput.value) <= 0) {
                quantityInput.value = 10;
            }
        });

        quantityInput.addEventListener("input", function () {
            if (Number(this.value) <= 0) {
                stockSelect.value = "Out of Stock";
            } else {
                stockSelect.value = "In Stock";
            }
        });
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const id = document.getElementById("edit-id").value;
        const name = document.getElementById("product-name").value.trim();
        const description =
            document.getElementById("product-description").value.trim();
        const price =
            Number(document.getElementById("product-price").value);
        const quantity =
            Number(document.getElementById("product-quantity").value);
        const stockStatus =
            document.getElementById("product-stock").value;
        const category =
            document.getElementById("product-category").value;
        const image =
            document.getElementById("product-image").value.trim();

        if (
            !name ||
            !description ||
            !category ||
            !Number.isFinite(price) ||
            price <= 0 ||
            !Number.isInteger(quantity) ||
            quantity < 0
        ) {
            alert("Please enter valid product details and quantity.");
            return;
        }

        if (stockStatus === "In Stock" && quantity === 0) {
            alert("Please enter a quantity greater than zero for an In Stock product.");
            return;
        }

        const oldProduct = id ? getProduct(id) : null;

        const finalQuantity =
            stockStatus === "Out of Stock" ? 0 : quantity;

        const newProduct = {
            id: oldProduct ? oldProduct.id : Date.now(),
            name: name,
            description: description,
            price: price,
            quantity: finalQuantity,
            stockStatus: finalQuantity > 0 ? "In Stock" : "Out of Stock",
            category: category,
            image: image || (
                oldProduct
                    ? oldProduct.image
                    : "https://placehold.co/300x220?text=Product"
            )
        };

        if (oldProduct) {
            products = products.map(product =>
                String(product.id) === String(oldProduct.id)
                    ? newProduct
                    : product
            );
        } else {
            products.push(newProduct);
        }

        saveData(PRODUCT_KEY, products);

        resetForm();
        refreshWebsite();

        alert(oldProduct
            ? "Product updated successfully!"
            : "Product added successfully!");
    });

    const cancel = document.getElementById("cancel-edit");

    if (cancel) {
        cancel.addEventListener("click", resetForm);
    }

    renderAdminProducts();
    renderAdminOrders();
}

// ==========================================
// ADMIN - DISPLAY PRODUCTS
// ==========================================

function renderAdminProducts() {
    const list = document.getElementById("admin-products");
    if (!list) return;

    list.innerHTML = "";

    if (products.length === 0) {
        list.textContent = "No products available.";
        return;
    }

    products.forEach(product => {
        const row = document.createElement("div");
        row.className = "admin-product";

        const img = document.createElement("img");
        img.src = product.image;
        img.alt = product.name;

        img.onerror = function () {
            this.onerror = null;
            this.src = "https://placehold.co/300x220?text=No+Image";
        };

        const details = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.textContent =
            "Price: Rs. " + formatPrice(product.price);

        const quantity = document.createElement("p");
        quantity.textContent =
            "Available Quantity: " + getStock(product);

        const status = document.createElement("p");
        status.textContent = "Status: " + getStockStatus(product);
        status.className = getStock(product) > 0
            ? "stock-status"
            : "stock-status out-of-stock";

        details.append(name, price, quantity, status);

        const edit = document.createElement("button");
        edit.type = "button";
        edit.textContent = "Edit";
        edit.className = "edit-btn";

        edit.addEventListener("click", () => {
            editProduct(product.id);
        });

        const del = document.createElement("button");
        del.type = "button";
        del.textContent = "Delete";
        del.className = "delete-btn";

        del.addEventListener("click", () => {
            deleteProduct(product.id);
        });

        row.append(img, details, edit, del);
        list.appendChild(row);
    });
}

// ==========================================
// ADMIN - EDIT PRODUCT
// ==========================================

function editProduct(id) {
    const product = getProduct(id);
    if (!product) return;

    document.getElementById("edit-id").value = product.id;
    document.getElementById("product-name").value = product.name;
    document.getElementById("product-description").value =
        product.description || "";
    document.getElementById("product-price").value = product.price;
    document.getElementById("product-quantity").value = getStock(product);
    document.getElementById("product-stock").value = getStockStatus(product);
    document.getElementById("product-category").value = product.category;
    document.getElementById("product-image").value = product.image || "";

    document.getElementById("form-heading").textContent = "Edit Product";
    document.getElementById("save-button").textContent = "Update Product";
    document.getElementById("cancel-edit").hidden = false;

    document.getElementById("product-form").scrollIntoView({
        behavior: "smooth"
    });
}

// ==========================================
// ADMIN - DELETE PRODUCT
// ==========================================

function deleteProduct(id) {
    if (!confirm("Are you sure you want to delete this product?")) {
        return;
    }

    products = products.filter(product =>
        String(product.id) !== String(id)
    );

    cart = cart.filter(item =>
        String(item.id) !== String(id)
    );

    saveData(PRODUCT_KEY, products);
    saveData(CART_KEY, cart);

    refreshWebsite();

    alert("Product deleted successfully!");
}

// ==========================================
// ADMIN - RESET FORM
// ==========================================

function resetForm() {
    const form = document.getElementById("product-form");
    if (!form) return;

    form.reset();

    document.getElementById("edit-id").value = "";
    document.getElementById("product-quantity").value = 10;
    document.getElementById("product-stock").value = "In Stock";
    document.getElementById("form-heading").textContent = "Add New Product";
    document.getElementById("save-button").textContent = "Save Product";
    document.getElementById("cancel-edit").hidden = true;
}

// ==========================================
// ADMIN - DISPLAY PREVIOUS DEMO ORDERS
// ==========================================

function renderAdminOrders() {
    const list = document.getElementById("admin-orders");
    if (!list) return;

    list.innerHTML = "";

    if (orders.length === 0) {
        list.textContent = "No previous demo orders.";
        return;
    }

    orders.forEach(order => {
        const box = document.createElement("div");
        box.className = "admin-product";

        const details = document.createElement("p");
        details.textContent =
            (order.orderNumber || order.id || "Order") +
            " | " +
            (order.customer || "Customer") +
            " | Rs. " +
            formatPrice(order.total) +
            " | " +
            (order.status || "Pending") +
            " | " +
            (order.date || "");

        const statusButton = document.createElement("button");
        statusButton.type = "button";
        statusButton.textContent = "Mark Completed";

        statusButton.addEventListener("click", () => {
            order.status = "Completed";
            saveData(ORDER_KEY, orders);
            renderAdminOrders();
        });

        box.append(details, statusButton);
        list.appendChild(box);
    });
}

// ==========================================
// SEARCH AND CATEGORY FILTER
// ==========================================

function setupFilters() {
    const search = document.getElementById("search");

    if (search) {
        search.addEventListener("input", renderProducts);
    }

    document.querySelectorAll(".category-btn").forEach(button => {
        button.addEventListener("click", () => {
            selectedCategory = button.dataset.category;

            document.querySelectorAll(".category-btn").forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");
            renderProducts();
        });
    });
}

// ==========================================
// REFRESH WEBSITE
// ==========================================

function refreshWebsite() {
    renderProducts();
    renderCart();
    renderAdminProducts();
    renderAdminOrders();
}

// ==========================================
// START WEBSITE
// ==========================================

document.addEventListener("DOMContentLoaded", function () {
    refreshWebsite();
    setupFilters();
    setupAdmin();
});

