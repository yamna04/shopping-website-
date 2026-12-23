import {
    db,
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc
} from "./firebase.js";
/* ==========================================
   SHOPOHOLICS - COMPLETE JAVASCRIPT
========================================== */

// Add your business WhatsApp number here later.
// Pakistan format: 923001234567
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
        category: "Clothing",
        image: "https://placehold.co/300x220?text=Dress"
    },
    {
        id: 2,
        name: "Stylish Shoes",
        description: "Comfortable and fashionable shoes suitable for everyday use.",
        price: 3500,
        quantity: 10,
        category: "Shoes",
        image: "https://placehold.co/300x220?text=Shoes"
    },
    {
        id: 3,
        name: "Beautiful Handbag",
        description: "A beautiful handbag for carrying your everyday essentials.",
        price: 2000,
        quantity: 10,
        category: "Bags",
        image: "https://placehold.co/300x220?text=Handbag"
    },
    {
        id: 4,
        name: "Luxury Watch",
        description: "A stylish watch that adds a finishing touch to your outfit.",
        price: 1800,
        quantity: 10,
        category: "Accessories",
        image: "https://placehold.co/300x220?text=Watch"
    },
    {
        id: 5,
        name: "Jewellery Set",
        description: "A lovely jewellery set for parties and special occasions.",
        price: 1500,
        quantity: 10,
        category: "Accessories",
        image: "https://placehold.co/300x220?text=Jewellery"
    },
    {
        id: 6,
        name: "Headphones",
        description: "Everyday headphones for music, videos and entertainment.",
        price: 2200,
        quantity: 10,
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
    products = products.map(product => ({
        ...product,
        quantity: Math.max(0, Number(product.quantity ?? 10)),
        description: product.description || "",
        image: product.image || "https://placehold.co/300x220?text=Product"
    }));
}

saveData(PRODUCT_KEY, products);

let cart = loadData(CART_KEY, []);
if (!Array.isArray(cart)) cart = [];

let orders = loadData(ORDER_KEY, []);
if (!Array.isArray(orders)) orders = [];

let selectedCategory = "All";

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function formatPrice(price) {
    return Number(price || 0).toLocaleString("en-PK");
}

function getProduct(id) {
    return products.find(product =>
        String(product.id) === String(id)
    );
}

function getStock(product) {
    return Math.max(0, Number(product.quantity) || 0);
}

function getCartQuantity(id) {
    return cart.filter(item =>
        String(item.id) === String(id)
    ).length;
}

function getStockStatus(product) {
    return getStock(product) > 0 ? "In Stock" : "Out of Stock";
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function getImage(product) {
    return product.image ||
        "https://placehold.co/300x220?text=Product";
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
        const available = getStock(product) > 0;

        const card = document.createElement("div");
        card.className = "product-card";

        card.innerHTML = `
            <img
                src="${escapeHTML(getImage(product))}"
                alt="${escapeHTML(product.name)}"
                class="product-image"
            >

            <div class="product-content">

                <p class="product-category">
                    ${escapeHTML(product.category)}
                </p>

                <h3>${escapeHTML(product.name)}</h3>

                <p class="product-price">
                    Rs. ${formatPrice(product.price)}
                </p>

                <p class="card-description">
                    ${escapeHTML(product.description || "No description available.")}
                </p>

                <p class="stock-status ${available ? "in-stock" : "out-of-stock"}">
                    ${available
                        ? "In Stock (" + getStock(product) + " available)"
                        : "Out of Stock"}
                </p>

                <div class="card-actions">

                    <button type="button" class="outline-button view-details">
                        View Details
                    </button>

                    <button
                        type="button"
                        class="primary-button add-product"
                        ${available ? "" : "disabled"}
                    >
                        Add to Cart
                    </button>

                </div>
            </div>
        `;

        card.querySelector(".view-details").addEventListener("click", () => {
            window.location.href =
                "product.html?id=" + encodeURIComponent(product.id);
        });

        card.querySelector(".add-product").addEventListener("click", () => {
            addToCart(product.id, 1);
        });

        const image = card.querySelector(".product-image");
        image.onerror = function () {
            this.onerror = null;
            this.src = "https://placehold.co/300x220?text=No+Image";
        };

        list.appendChild(card);
    });
}

// ==========================================
// PRODUCT DETAILS PAGE
// ==========================================

function renderProductDetails() {
    const container = document.getElementById("product-detail");
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const productId = params.get("id");

    const product = getProduct(productId);

    if (!product) {
        container.innerHTML = "<p>Product not found.</p>";
        return;
    }

    const stock = getStock(product);
    const available = stock > 0;

    container.innerHTML = `
        <img
            src="${escapeHTML(getImage(product))}"
            alt="${escapeHTML(product.name)}"
            class="detail-image"
        >

        <div class="detail-info">

            <p class="product-category">
                ${escapeHTML(product.category)}
            </p>

            <h2>${escapeHTML(product.name)}</h2>

            <p class="detail-price">
                Rs. ${formatPrice(product.price)}
            </p>

            <p class="detail-description">
                ${escapeHTML(product.description || "No description available.")}
            </p>

            <p class="stock-status ${available ? "in-stock" : "out-of-stock"}">
                ${available ? stock + " items available" : "Out of Stock"}
            </p>

            <div class="quantity-selection">
                <label for="detail-quantity">
                    Select Quantity:
                </label>

                <input
                    type="number"
                    id="detail-quantity"
                    min="1"
                    max="${stock}"
                    value="1"
                    ${available ? "" : "disabled"}
                >
            </div>

            <div class="detail-actions">

                <button
                    type="button"
                    id="detail-add-cart"
                    class="primary-button"
                    ${available ? "" : "disabled"}
                >
                    Add to Cart
                </button>

                <button
                    type="button"
                    id="detail-whatsapp"
                    class="whatsapp-btn"
                    ${available ? "" : "disabled"}
                >
                    Order on WhatsApp
                </button>

            </div>

        </div>
    `;

    const image = container.querySelector(".detail-image");

    image.onerror = function () {
        this.onerror = null;
        this.src = "https://placehold.co/300x220?text=No+Image";
    };

    const quantityInput = document.getElementById("detail-quantity");

    document.getElementById("detail-add-cart")
        .addEventListener("click", () => {
            const quantity = Number(quantityInput.value);

            if (!Number.isInteger(quantity) || quantity < 1) {
                alert("Please enter a valid quantity.");
                return;
            }

            addToCart(product.id, quantity);
        });

    document.getElementById("detail-whatsapp")
        .addEventListener("click", () => {
            const quantity = Number(quantityInput.value);

            if (!Number.isInteger(quantity) || quantity < 1) {
                alert("Please enter a valid quantity.");
                return;
            }

            if (quantity > getStock(product)) {
                alert("Only " + getStock(product) + " items are available.");
                return;
            }

            orderSingleProductOnWhatsApp(product, quantity);
        });
}

// ==========================================
// ADD PRODUCTS TO CART
// ==========================================

function addToCart(id, quantity = 1) {
    const product = getProduct(id);

    if (!product) {
        alert("Product not found.");
        return;
    }

    quantity = Number(quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
        alert("Please select a valid quantity.");
        return;
    }

    const availableStock = getStock(product);
    const alreadyInCart = getCartQuantity(id);

    if (availableStock === 0) {
        alert("Sorry! This product is Out of Stock.");
        return;
    }

    if (alreadyInCart + quantity > availableStock) {
        alert(
            "Only " + (availableStock - alreadyInCart) +
            " more item(s) can be added."
        );
        return;
    }

    // Keep one cart entry per unit for compatibility.
    for (let i = 0; i < quantity; i++) {
        cart.push({ ...product });
    }

    saveData(CART_KEY, cart);

    renderCart();
    renderProducts();

    alert(quantity + " x " + product.name + " added to your cart!");
}

// ==========================================
// CART PAGE
// ==========================================

function renderCart() {
    const list = document.getElementById("cart-items");

    updateCartCount();

    if (!list) return;

    list.innerHTML = "";

    const groupedItems = {};

    cart.forEach(item => {
        const key = String(item.id);

        if (!groupedItems[key]) {
            groupedItems[key] = {
                product: getProduct(item.id) || item,
                quantity: 0
            };
        }

        groupedItems[key].quantity++;
    });

    const entries = Object.entries(groupedItems);

    const emptyMessage = document.getElementById("cart-empty");
    const summary = document.getElementById("cart-summary");

    if (emptyMessage) {
        emptyMessage.hidden = entries.length > 0;
    }

    if (summary) {
        summary.hidden = entries.length === 0;
    }

    let total = 0;
    let totalQuantity = 0;
    let hasStockProblem = false;

    entries.forEach(([id, item]) => {
        const product = item.product;
        const quantity = item.quantity;
        const stock = getStock(product);

        const subtotal = Number(product.price) * quantity;

        total += subtotal;
        totalQuantity += quantity;

        if (quantity > stock) {
            hasStockProblem = true;
        }

        const row = document.createElement("div");
        row.className = "cart-item";

        row.innerHTML = `
            <img
                src="${escapeHTML(getImage(product))}"
                alt="${escapeHTML(product.name)}"
                class="cart-image"
            >

            <div class="cart-details">

                <h3>${escapeHTML(product.name)}</h3>

                <p>Unit Price: Rs. ${formatPrice(product.price)}</p>

                <p>Available Stock: ${stock}</p>

                <p class="cart-subtotal">
                    Subtotal: Rs. ${formatPrice(subtotal)}
                </p>

                <div class="quantity-controls">

                    <button
                        type="button"
                        class="decrease-quantity"
                        data-id="${escapeHTML(id)}"
                        ${quantity <= 1 ? "disabled" : ""}
                    >−</button>

                    <span>${quantity}</span>

                    <button
                        type="button"
                        class="increase-quantity"
                        data-id="${escapeHTML(id)}"
                        ${quantity >= stock ? "disabled" : ""}
                    >+</button>

                </div>

                ${quantity > stock
                    ? '<p class="out-of-stock">Stock limit exceeded. Remove extra items.</p>'
                    : ""}
            </div>

            <button
                type="button"
                class="remove-button"
                data-id="${escapeHTML(id)}"
            >
                Remove
            </button>
        `;

        const image = row.querySelector(".cart-image");

        image.onerror = function () {
            this.onerror = null;
            this.src = "https://placehold.co/300x220?text=No+Image";
        };

        row.querySelector(".increase-quantity")
            .addEventListener("click", () => {
                addToCart(id, 1);
            });

        row.querySelector(".decrease-quantity")
            .addEventListener("click", () => {
                removeOneFromCart(id);
            });

        row.querySelector(".remove-button")
            .addEventListener("click", () => {
                removeProductFromCart(id);
            });

        list.appendChild(row);
    });

    const totalElement = document.getElementById("cart-total");
    const quantityElement = document.getElementById("cart-quantity");

    if (totalElement) {
        totalElement.textContent = formatPrice(total);
    }

    if (quantityElement) {
        quantityElement.textContent = totalQuantity;
    }

    const orderButton = document.getElementById("whatsapp-order");

    if (orderButton) {
        orderButton.disabled =
            cart.length === 0 || hasStockProblem;
    }
}

// ==========================================
// CART QUANTITY CONTROLS
// ==========================================

function removeOneFromCart(id) {
    const index = cart.findIndex(item =>
        String(item.id) === String(id)
    );

    if (index !== -1) {
        cart.splice(index, 1);
        saveData(CART_KEY, cart);
        renderCart();
        renderProducts();
    }
}

function removeProductFromCart(id) {
    cart = cart.filter(item =>
        String(item.id) !== String(id)
    );

    saveData(CART_KEY, cart);

    renderCart();
    renderProducts();
}

// ==========================================
// CART COUNT
// ==========================================

function updateCartCount() {
    document.querySelectorAll(".nav-count").forEach(element => {
        element.textContent = cart.length;
    });

    const oldCount = document.getElementById("nav-count");
    if (oldCount) oldCount.textContent = cart.length;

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
// WHATSAPP ORDER
// ==========================================

function orderOnWhatsApp() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    if (!WHATSAPP_NUMBER) {
        alert(
            "WhatsApp ordering is not connected yet. " +
            "Add your business number in script.js."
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
                " units of " + product.name + " are available."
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

function orderSingleProductOnWhatsApp(product, quantity) {
    if (!WHATSAPP_NUMBER) {
        alert(
            "WhatsApp ordering is not connected yet. " +
            "Add your business number in script.js."
        );
        return;
    }

    const total = Number(product.price) * quantity;

    const message =
        "Hello SHOPOHOLICS!\n" +
        "I want to order:\n\n" +
        product.name + "\n" +
        "Quantity: " + quantity + "\n" +
        "Total: Rs. " + formatPrice(total) +
        "\n\nPlease confirm my order.";

    window.open(
        "https://wa.me/" + WHATSAPP_NUMBER +
        "?text=" + encodeURIComponent(message),
        "_blank"
    );
}

// ==========================================
// ADMIN - ADD AND EDIT PRODUCTS
// ==========================================

function setupAdmin() {
    const form = document.getElementById("product-form");
    if (!form) return;

    const stockSelect = document.getElementById("product-stock");
    const quantityInput = document.getElementById("product-quantity");

    if (stockSelect && quantityInput) {
        stockSelect.addEventListener("change", function () {
            if (this.value === "Out of Stock") {
                quantityInput.value = 0;
            } else if (Number(quantityInput.value) <= 0) {
                quantityInput.value = 10;
            }
        });

        quantityInput.addEventListener("input", function () {
            stockSelect.value =
                Number(this.value) <= 0 ? "Out of Stock" : "In Stock";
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
            alert("Enter a quantity greater than zero.");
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
        row.className = "admin-product-row";

        const img = document.createElement("img");
        img.src = getImage(product);
        img.alt = product.name;
        img.className = "admin-image";

        img.onerror = function () {
            this.onerror = null;
            this.src = "https://placehold.co/300x220?text=No+Image";
        };

        const details = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = "Price: Rs. " + formatPrice(product.price);

        const quantity = document.createElement("p");
        quantity.textContent = "Available Quantity: " + getStock(product);

        const status = document.createElement("p");
        status.textContent = "Status: " + getStockStatus(product);
        status.className = getStock(product) > 0
            ? "stock-status in-stock"
            : "stock-status out-of-stock";

        details.append(name, price, quantity, status);

        const actions = document.createElement("div");
        actions.className = "admin-actions";

        const edit = document.createElement("button");
        edit.type = "button";
        edit.textContent = "Edit";
        edit.className = "secondary-button";

        edit.addEventListener("click", () => {
            editProduct(product.id);
        });

        const del = document.createElement("button");
        del.type = "button";
        del.textContent = "Delete";
        del.className = "danger-button";

        del.addEventListener("click", () => {
            deleteProduct(product.id);
        });

        actions.append(edit, del);
        row.append(img, details, actions);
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
        box.className = "admin-product-row";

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
// SEARCH AND CATEGORY FILTERS
// ==========================================

function setupFilters() {
    const search = document.getElementById("search");

    if (search) {
        search.addEventListener("input", renderProducts);
    }

    const categoryButtons = document.querySelectorAll(
        ".category-button, .category-btn"
    );

    categoryButtons.forEach(button => {
        button.addEventListener("click", () => {
            selectedCategory = button.dataset.category || "All";

            categoryButtons.forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");
            renderProducts();
        });
    });
}

// ==========================================
// CART BUTTONS
// ==========================================

function setupCartButtons() {
    const clearButton = document.getElementById("clear-cart");

    if (clearButton) {
        clearButton.addEventListener("click", clearCart);
    }

    const whatsappButton = document.getElementById("whatsapp-order");

    if (whatsappButton) {
        whatsappButton.addEventListener("click", orderOnWhatsApp);
    }
}

// ==========================================
// REFRESH WEBSITE
// ==========================================

function refreshWebsite() {
    renderProducts();
    renderProductDetails();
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
    setupCartButtons();
    setupAdmin();
});
