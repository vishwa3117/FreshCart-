// =====================================
// FRESHCART - ONLINE GROCERY SHOPPING
// =====================================

const MARKET_ORDER = [
    "Fruits",
    "Vegetables",
    "Dairy",
    "Grains",
    "Snacks",
    "Essentials"
];

const MARKET_META = {
    Fruits: { title: "Fresh Fruits Market", icon: "🍎" },
    Vegetables: { title: "Vegetables Market", icon: "🥕" },
    Dairy: { title: "Dairy Market", icon: "🥛" },
    Grains: { title: "Rice & Grains Market", icon: "🌾" },
    Snacks: { title: "Snacks Market", icon: "🍿" },
    Essentials: { title: "Daily Essentials Market", icon: "🛒" }
};

// PRODUCT DATABASE (Separated by Market Category with Prices)
const products = [
    {
        id: 1,
        name: "Fresh Apples",
        category: "Fruits",
        price: 120,
        mrp: 150,
        unit: "1 kg",
        image: "apples.jpg"
    },
    {
        id: 2,
        name: "Bananas",
        category: "Fruits",
        price: 50,
        mrp: 60,
        unit: "1 dozen",
        image: "bananas.jpg"
    },
    {
        id: 3,
        name: "Fresh Oranges",
        category: "Fruits",
        price: 80,
        mrp: 95,
        unit: "1 kg",
        image: "oranges.jpg"
    },
    {
        id: 4,
        name: "Fresh Tomatoes",
        category: "Vegetables",
        price: 40,
        mrp: 50,
        unit: "1 kg",
        image: "tomatoes.jpg"
    },
    {
        id: 5,
        name: "Fresh Carrots",
        category: "Vegetables",
        price: 60,
        mrp: 75,
        unit: "1 kg",
        image: "carrots.jpg"
    },
    {
        id: 6,
        name: "Green Broccoli",
        category: "Vegetables",
        price: 90,
        mrp: 110,
        unit: "1 piece",
        image: "broccoli.jpg"
    },
    {
        id: 7,
        name: "Fresh Milk",
        category: "Dairy",
        price: 30,
        mrp: 35,
        unit: "500 ml",
        image: "milk.jpg"
    },
    {
        id: 8,
        name: "Butter",
        category: "Dairy",
        price: 55,
        mrp: 65,
        unit: "100 g",
        image: "butter.jpg"
    },
    {
        id: 13,
        name: "Fresh Paneer",
        category: "Dairy",
        price: 95,
        mrp: 115,
        unit: "200 g",
        image: "paneer.jpg"
    },
    {
        id: 9,
        name: "White Rice",
        category: "Grains",
        price: 65,
        mrp: 80,
        unit: "1 kg",
        image: "rice.jpg"
    },
    {
        id: 10,
        name: "Wheat Flour",
        category: "Grains",
        price: 45,
        mrp: 55,
        unit: "1 kg",
        image: "wheat-flour.jpg"
    },
    {
        id: 14,
        name: "Toor Dal",
        category: "Grains",
        price: 135,
        mrp: 160,
        unit: "1 kg",
        image: "toor-dal.jpg"
    },
    {
        id: 11,
        name: "Potato Chips",
        category: "Snacks",
        price: 20,
        mrp: 25,
        unit: "1 pack",
        image: "chips.jpg"
    },
    {
        id: 15,
        name: "Roasted Almonds",
        category: "Snacks",
        price: 180,
        mrp: 220,
        unit: "200 g",
        image: "almonds.jpg"
    },
    {
        id: 12,
        name: "Cooking Oil",
        category: "Essentials",
        price: 150,
        mrp: 175,
        unit: "1 litre",
        image: "cooking-oil.jpg"
    },
    {
        id: 16,
        name: "Organic Honey",
        category: "Essentials",
        price: 195,
        mrp: 240,
        unit: "250 g",
        image: "honey.jpg"
    }
];

// STATE
let cart = JSON.parse(localStorage.getItem("freshCart")) || [];
let users = JSON.parse(localStorage.getItem("freshUsers")) || [];
let currentUser = JSON.parse(localStorage.getItem("freshCurrentUser")) || null;
let activeCoupon = localStorage.getItem("freshCoupon") || "";
let currentCategory = "All";
let pendingCheckoutAfterAuth = false;
let currentReceiptOrder = null;

// =====================================
// HELPERS
// =====================================

function escapeHtml(text) {
    return String(text ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function getCartQty(productId) {
    const item = cart.find(entry => entry.id === productId);
    return item ? item.quantity : 0;
}

function calculateTotals() {
    const subtotal = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    const discount = activeCoupon === "FRESH20"
        ? Math.round(subtotal * 0.2)
        : 0;

    const discountedSubtotal = Math.max(0, subtotal - discount);
    const delivery = subtotal === 0 || discountedSubtotal >= 499 ? 0 : 40;
    const total = discountedSubtotal + delivery;

    return {
        subtotal,
        discount,
        delivery,
        total,
        coupon: activeCoupon
    };
}

// =====================================
// DISPLAY SEPARATED MARKET ITEMS & PRICES
// =====================================

function displayProducts(productList) {
    const productContainer = document.getElementById("product-list");
    const noProducts = document.getElementById("no-products");

    productContainer.innerHTML = "";

    if (productList.length === 0) {
        noProducts.hidden = false;
        return;
    }

    noProducts.hidden = true;

    MARKET_ORDER.forEach(category => {
        const items = productList.filter(p => p.category === category);
        if (items.length === 0) return;

        const prices = items.map(item => item.price);
        const minPrice = Math.min(...prices);
        const maxPrice = Math.max(...prices);
        const meta = MARKET_META[category] || { title: category, icon: "🛍" };

        const section = document.createElement("section");
        section.className = "market-section";

        const header = document.createElement("div");
        header.className = "market-header";
        header.innerHTML = `
            <div class="market-title-group">
                <h3>${meta.icon} ${meta.title}</h3>
                <span class="market-badge">${items.length} item${items.length > 1 ? "s" : ""}</span>
            </div>
            <div class="market-price-range">
                Price Range: ₹${minPrice}${minPrice !== maxPrice ? ` – ₹${maxPrice}` : ""}
            </div>
        `;

        const grid = document.createElement("div");
        grid.className = "product-grid";

        items.forEach(product => {
            const qtyInCart = getCartQty(product.id);
            const card = document.createElement("div");
            card.className = "product-card";

            card.innerHTML = `
                ${qtyInCart > 0 ? `<span class="in-cart-badge">In Cart: ${qtyInCart}</span>` : ""}
                <img src="${product.image}" alt="${escapeHtml(product.name)}"
                     onerror="this.src='fallback.svg'">

                <p class="product-category">${escapeHtml(product.category)}</p>

                <h3>${escapeHtml(product.name)}</h3>

                <div class="product-price">
                    <span>₹${product.price}</span>
                    ${product.mrp && product.mrp > product.price ? `<span class="product-mrp">₹${product.mrp}</span>` : ""}
                    <small>/ ${escapeHtml(product.unit)}</small>
                </div>

                <button class="add-cart-btn" onclick="addToCart(${product.id})">
                    ${qtyInCart > 0 ? `+ Add More (${qtyInCart})` : "+ Add to Cart"}
                </button>
            `;

            grid.appendChild(card);
        });

        section.appendChild(header);
        section.appendChild(grid);
        productContainer.appendChild(section);
    });
}

// =====================================
// CATEGORY FILTER, SEARCH & PRICE SORT
// =====================================

function applyProductFilters() {
    const searchValue = document.getElementById("searchInput")
        .value.toLowerCase().trim();
    const sortValue = document.getElementById("sortPrice").value;

    let filteredProducts = [...products];

    if (currentCategory !== "All") {
        filteredProducts = filteredProducts.filter(
            product => product.category === currentCategory
        );
    }

    if (searchValue) {
        filteredProducts = filteredProducts.filter(product =>
            product.name.toLowerCase().includes(searchValue) ||
            product.category.toLowerCase().includes(searchValue)
        );
    }

    if (sortValue === "low-high") {
        filteredProducts.sort((a, b) => a.price - b.price);
    } else if (sortValue === "high-low") {
        filteredProducts.sort((a, b) => b.price - a.price);
    }

    displayProducts(filteredProducts);
}

function filterCategory(category, clickedButton) {
    currentCategory = category;

    const buttons = document.querySelectorAll(".filter-btn");
    buttons.forEach(button => button.classList.remove("active"));

    if (clickedButton) {
        clickedButton.classList.add("active");
    } else {
        const expectedLabel = category === "All" ? "All Markets" : category;
        buttons.forEach(button => {
            if (button.textContent.trim() === expectedLabel) {
                button.classList.add("active");
            }
        });
    }

    applyProductFilters();
}

function selectCategoryFromCard(category) {
    filterCategory(category);
    document.getElementById("products").scrollIntoView({ behavior: "smooth" });
}

function searchProducts() {
    applyProductFilters();
}

document.getElementById("searchInput")
    .addEventListener("input", applyProductFilters);

// =====================================
// CART & COUPON LOGIC
// =====================================

function addToCart(productId) {
    const product = products.find(item => item.id === productId);
    if (!product) return;

    const existingProduct = cart.find(item => item.id === productId);
    if (existingProduct) {
        existingProduct.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    saveCart();
    showToast(product.name + " added to cart!");
}

function saveCart() {
    localStorage.setItem("freshCart", JSON.stringify(cart));
    updateCart();
    applyProductFilters();
}

function applyCoupon() {
    const input = document.getElementById("couponInput");
    const feedback = document.getElementById("couponFeedback");
    const code = input.value.trim().toUpperCase();

    if (!code) {
        activeCoupon = "";
        localStorage.removeItem("freshCoupon");
        feedback.hidden = true;
        updateCart();
        return;
    }

    if (code === "FRESH20") {
        activeCoupon = "FRESH20";
        localStorage.setItem("freshCoupon", activeCoupon);
        feedback.textContent = "Coupon FRESH20 applied (20% OFF)!";
        feedback.classList.remove("error");
        feedback.hidden = false;
        showToast("20% OFF coupon applied!");
    } else {
        activeCoupon = "";
        localStorage.removeItem("freshCoupon");
        feedback.textContent = "Invalid coupon. Try FRESH20.";
        feedback.classList.add("error");
        feedback.hidden = false;
    }

    updateCart();
}

function updateCart() {
    const cartItems = document.getElementById("cart-items");
    const cartCount = document.getElementById("cart-count");

    cartItems.innerHTML = "";

    let itemCount = 0;

    cart.forEach(item => {
        itemCount += item.quantity;
        const lineTotal = item.price * item.quantity;

        const div = document.createElement("div");
        div.className = "cart-item";

        div.innerHTML = `
            <img src="${item.image}" alt="${escapeHtml(item.name)}"
                 onerror="this.src='fallback.svg'">

            <div class="cart-item-info">
                <h4>${escapeHtml(item.name)}</h4>
                <p>₹${item.price} / ${escapeHtml(item.unit)}</p>

                <div class="quantity-controls">
                    <button onclick="changeQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="changeQuantity(${item.id}, 1)">+</button>
                </div>
            </div>

            <span class="cart-item-line-total">₹${lineTotal}</span>

            <button class="remove-btn" onclick="removeFromCart(${item.id})" title="Remove item">
                🗑
            </button>
        `;

        cartItems.appendChild(div);
    });

    cartCount.textContent = itemCount;

    const totals = calculateTotals();

    document.getElementById("subtotal").textContent = "₹" + totals.subtotal;
    document.getElementById("delivery").textContent =
        totals.delivery === 0 ? "FREE" : "₹" + totals.delivery;
    document.getElementById("total").textContent = "₹" + totals.total;
    document.getElementById("checkoutTotal").textContent = "₹" + totals.total;

    const discountRow = document.getElementById("discountRow");
    if (totals.discount > 0) {
        discountRow.hidden = false;
        document.getElementById("discountCode").textContent = totals.coupon;
        document.getElementById("discountAmount").textContent = "-₹" + totals.discount;
    } else {
        discountRow.hidden = true;
    }

    const couponInput = document.getElementById("couponInput");
    if (couponInput && activeCoupon && !couponInput.value) {
        couponInput.value = activeCoupon;
    }

    if (cart.length === 0) {
        cartItems.innerHTML =
            "<p class='empty-message'>Your cart is empty! 🛒</p>";
    }
}

function changeQuantity(productId, amount) {
    const product = cart.find(item => item.id === productId);
    if (!product) return;

    product.quantity += amount;

    if (product.quantity <= 0) {
        cart = cart.filter(item => item.id !== productId);
    }

    saveCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    showToast("Product removed from cart");
}

function openCart() {
    document.getElementById("cartSidebar").classList.add("open");
    document.getElementById("overlay").classList.add("show");
}

function closeCart() {
    document.getElementById("cartSidebar").classList.remove("open");
    document.getElementById("overlay").classList.remove("show");
}

// =====================================
// LOGIN & REGISTER AUTHENTICATION
// =====================================

function renderAuthHeader() {
    const authActions = document.getElementById("authActions");

    if (currentUser) {
        const firstName = escapeHtml(currentUser.name.split(" ")[0]);
        authActions.innerHTML = `
            <span class="user-pill">👤 ${firstName}</span>
            <button class="auth-btn" onclick="openOrdersModal()">📦 Orders</button>
            <button class="auth-btn" onclick="logoutUser()">Logout</button>
        `;
    } else {
        authActions.innerHTML = `
            <button class="auth-btn" onclick="openAuthModal('login')">Login</button>
            <button class="auth-btn auth-btn-primary" onclick="openAuthModal('register')">Register</button>
        `;
    }
}

function openAuthModal(tab = "login", notice = "") {
    switchAuthTab(tab);

    const noticeEl = document.getElementById("authNotice");
    if (notice) {
        noticeEl.textContent = notice;
        noticeEl.hidden = false;
    } else {
        noticeEl.hidden = true;
    }

    document.getElementById("authModal").classList.add("show");
}

function closeAuthModal() {
    document.getElementById("authModal").classList.remove("show");
    pendingCheckoutAfterAuth = false;
}

function switchAuthTab(tab) {
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const loginTabBtn = document.getElementById("loginTabBtn");
    const registerTabBtn = document.getElementById("registerTabBtn");

    if (tab === "register") {
        loginForm.hidden = true;
        registerForm.hidden = false;
        loginTabBtn.classList.remove("active");
        registerTabBtn.classList.add("active");
    } else {
        loginForm.hidden = false;
        registerForm.hidden = true;
        loginTabBtn.classList.add("active");
        registerTabBtn.classList.remove("active");
    }
}

function openAccountOrAuth() {
    if (currentUser) {
        openOrdersModal();
    } else {
        openAuthModal("login", "Login or register to manage your account and orders.");
    }
}

function logoutUser() {
    currentUser = null;
    localStorage.removeItem("freshCurrentUser");
    renderAuthHeader();
    showToast("Logged out successfully");
}

document.getElementById("registerForm")
    .addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("regName").value.trim();
        const phone = document.getElementById("regPhone").value.trim();
        const email = document.getElementById("regEmail").value.trim().toLowerCase();
        const address = document.getElementById("regAddress").value.trim();
        const password = document.getElementById("regPassword").value;
        const confirmPassword = document.getElementById("regConfirmPassword").value;

        if (password !== confirmPassword) {
            showToast("Passwords do not match!");
            return;
        }

        const existingUser = users.find(
            u => u.email === email || u.phone === phone
        );

        if (existingUser) {
            showToast("Account with this email or mobile already exists. Please login.");
            switchAuthTab("login");
            return;
        }

        const newUser = {
            id: "USR" + Date.now(),
            name,
            phone,
            email,
            address,
            password
        };

        users.push(newUser);
        localStorage.setItem("freshUsers", JSON.stringify(users));

        currentUser = {
            id: newUser.id,
            name: newUser.name,
            phone: newUser.phone,
            email: newUser.email,
            address: newUser.address
        };
        localStorage.setItem("freshCurrentUser", JSON.stringify(currentUser));

        this.reset();
        renderAuthHeader();

        const resumeCheckout = pendingCheckoutAfterAuth;
        closeAuthModal();
        showToast("Welcome, " + currentUser.name + "! Account registered.");

        if (resumeCheckout && cart.length > 0) {
            openCheckout();
        }
    });

document.getElementById("loginForm")
    .addEventListener("submit", function(event) {
        event.preventDefault();

        const identifier = document.getElementById("loginIdentifier").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;

        const user = users.find(
            u => (u.email === identifier || u.phone === identifier) && u.password === password
        );

        if (!user) {
            showToast("Invalid email/mobile or password!");
            return;
        }

        currentUser = {
            id: user.id,
            name: user.name,
            phone: user.phone,
            email: user.email,
            address: user.address
        };
        localStorage.setItem("freshCurrentUser", JSON.stringify(currentUser));

        this.reset();
        renderAuthHeader();

        const resumeCheckout = pendingCheckoutAfterAuth;
        closeAuthModal();
        showToast("Welcome back, " + currentUser.name + "!");

        if (resumeCheckout && cart.length > 0) {
            openCheckout();
        }
    });

// =====================================
// CHECKOUT & ORDER FORMAT PREVIEW
// =====================================

function renderCheckoutPreview() {
    const preview = document.getElementById("checkoutItemsPreview");
    const totals = calculateTotals();

    const rows = cart.map(item => `
        <div class="checkout-preview-row">
            <span>${escapeHtml(item.name)} (${item.quantity} × ₹${item.price} / ${escapeHtml(item.unit)})</span>
            <strong>₹${item.price * item.quantity}</strong>
        </div>
    `).join("");

    preview.innerHTML = `
        ${rows}
        <div class="checkout-preview-row summary">
            <span>Subtotal</span>
            <span>₹${totals.subtotal}</span>
        </div>
        ${totals.discount > 0 ? `
        <div class="checkout-preview-row summary">
            <span>Coupon (${escapeHtml(totals.coupon)})</span>
            <span>-₹${totals.discount}</span>
        </div>` : ""}
        <div class="checkout-preview-row summary">
            <span>Delivery Charge</span>
            <span>${totals.delivery === 0 ? "FREE" : "₹" + totals.delivery}</span>
        </div>
        <div class="checkout-preview-row summary">
            <span>Grand Total</span>
            <span>₹${totals.total}</span>
        </div>
    `;
}

function togglePaymentDetails() {
    const method = document.getElementById("paymentMethod").value;
    const upiBox = document.getElementById("upiDetails");
    const cardBox = document.getElementById("cardDetails");
    const upiInput = document.getElementById("upiId");
    const cardInput = document.getElementById("cardLast4");

    upiBox.hidden = method !== "UPI";
    cardBox.hidden = method !== "CARD";

    upiInput.required = method === "UPI";
    cardInput.required = method === "CARD";
}

function openCheckout() {
    if (cart.length === 0) {
        showToast("Please add products to your cart!");
        return;
    }

    closeCart();

    if (!currentUser) {
        pendingCheckoutAfterAuth = true;
        openAuthModal(
            "login",
            "Please login or register to proceed with your shopping order."
        );
        return;
    }

    document.getElementById("customerName").value = currentUser.name || "";
    document.getElementById("customerPhone").value = currentUser.phone || "";
    document.getElementById("customerEmail").value = currentUser.email || "";
    document.getElementById("customerAddress").value = currentUser.address || "";

    renderCheckoutPreview();
    togglePaymentDetails();
    document.getElementById("checkoutModal").classList.add("show");
}

function closeCheckout() {
    document.getElementById("checkoutModal").classList.remove("show");
}

// =====================================
// PLACE ORDER & ORDER FORMAT RECEIPT
// =====================================

document.getElementById("checkoutForm")
    .addEventListener("submit", function(event) {
        event.preventDefault();

        if (cart.length === 0) {
            showToast("Your cart is empty!");
            return;
        }

        const paymentMethod = document.getElementById("paymentMethod").value;
        let paymentDetail = "Cash on Delivery";
        let paymentStatus = "Pay on Delivery";

        if (paymentMethod === "UPI") {
            const upiId = document.getElementById("upiId").value.trim();
            if (!upiId.includes("@")) {
                showToast("Please enter a valid UPI ID (e.g. name@okaxis)");
                return;
            }
            paymentDetail = "UPI (" + upiId + ")";
            paymentStatus = "Paid (UPI Demo)";
        } else if (paymentMethod === "CARD") {
            const rawCard = document.getElementById("cardLast4").value.replace(/\s+/g, "");
            if (rawCard.length < 4) {
                showToast("Please enter card digits for demo checkout");
                return;
            }
            paymentDetail = "Card (•••• " + rawCard.slice(-4) + ")";
            paymentStatus = "Paid (Card Demo)";
        }

        const totals = calculateTotals();

        const order = {
            orderId: "FC" + Date.now(),
            userId: currentUser ? currentUser.id : "guest",
            customer: {
                name: document.getElementById("customerName").value.trim(),
                phone: document.getElementById("customerPhone").value.trim(),
                email: document.getElementById("customerEmail").value.trim(),
                address: document.getElementById("customerAddress").value.trim()
            },
            deliverySlot: document.getElementById("deliverySlot").value,
            products: cart.map(item => ({
                id: item.id,
                name: item.name,
                category: item.category,
                unit: item.unit,
                price: item.price,
                quantity: item.quantity,
                lineTotal: item.price * item.quantity
            })),
            subtotal: totals.subtotal,
            couponCode: totals.coupon,
            discount: totals.discount,
            delivery: totals.delivery,
            total: totals.total,
            paymentMethod: paymentDetail,
            paymentStatus: paymentStatus,
            status: "Order Placed",
            date: new Date().toLocaleString()
        };

        const orders = JSON.parse(localStorage.getItem("freshOrders")) || [];
        orders.unshift(order);
        localStorage.setItem("freshOrders", JSON.stringify(orders));

        cart = [];
        activeCoupon = "";
        localStorage.removeItem("freshCoupon");
        const couponInput = document.getElementById("couponInput");
        if (couponInput) couponInput.value = "";
        const feedback = document.getElementById("couponFeedback");
        if (feedback) feedback.hidden = true;

        saveCart();
        this.reset();
        closeCheckout();

        showOrderReceipt(order);
        showToast("Order placed! ID: " + order.orderId);
    });

function showOrderReceipt(order) {
    currentReceiptOrder = order;
    const body = document.getElementById("orderReceiptBody");

    const itemRows = order.products.map(item => `
        <tr>
            <td>${escapeHtml(item.name)} <small>(${escapeHtml(item.unit)})</small></td>
            <td>₹${item.price}</td>
            <td>${item.quantity}</td>
            <td>₹${item.lineTotal}</td>
        </tr>
    `).join("");

    body.innerHTML = `
        <div class="receipt-box">
            <div class="receipt-header">
                <div>
                    <h3>🥬 FreshCart — Shopping Order Format</h3>
                    <p class="receipt-subtitle">Order ID: <strong>${escapeHtml(order.orderId)}</strong> • ${escapeHtml(order.date)}</p>
                </div>
                <span class="status-badge">${escapeHtml(order.status)}</span>
            </div>

            <div class="receipt-meta-grid">
                <div>
                    <strong>Customer Details</strong><br>
                    Name: ${escapeHtml(order.customer.name)}<br>
                    Mobile: ${escapeHtml(order.customer.phone)}<br>
                    Email: ${escapeHtml(order.customer.email)}
                </div>
                <div>
                    <strong>Delivery &amp; Payment</strong><br>
                    Address: ${escapeHtml(order.customer.address)}<br>
                    Slot: ${escapeHtml(order.deliverySlot || "Standard Delivery")}<br>
                    Payment: ${escapeHtml(order.paymentMethod)} (${escapeHtml(order.paymentStatus || "Confirmed")})
                </div>
            </div>

            <table class="receipt-table">
                <thead>
                    <tr>
                        <th>Market Item</th>
                        <th>Unit Price</th>
                        <th>Qty</th>
                        <th>Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemRows}
                </tbody>
            </table>

            <div class="receipt-totals">
                <p><span>Subtotal</span><strong>₹${order.subtotal}</strong></p>
                ${order.discount > 0 ? `<p><span>Coupon Discount (${escapeHtml(order.couponCode)})</span><strong>-₹${order.discount}</strong></p>` : ""}
                <p><span>Delivery Charge</span><strong>${order.delivery === 0 ? "FREE" : "₹" + order.delivery}</strong></p>
                <p class="receipt-grand-total"><span>Grand Total</span><strong>₹${order.total}</strong></p>
            </div>
        </div>
    `;

    document.getElementById("orderReceiptModal").classList.add("show");
}

function closeOrderReceipt() {
    document.getElementById("orderReceiptModal").classList.remove("show");
}

function buildOrderFormatText(order) {
    const lines = [
        "=========================================",
        "       FRESHCART - SHOPPING ORDER        ",
        "=========================================",
        `Order ID      : ${order.orderId}`,
        `Date          : ${order.date}`,
        `Status        : ${order.status}`,
        `Customer Name : ${order.customer.name}`,
        `Mobile        : ${order.customer.phone}`,
        `Email         : ${order.customer.email}`,
        `Address       : ${order.customer.address}`,
        `Delivery Slot : ${order.deliverySlot || "Standard"}`,
        `Payment       : ${order.paymentMethod} (${order.paymentStatus || "Confirmed"})`,
        "-----------------------------------------",
        "ITEMS ORDERED:"
    ];

    order.products.forEach((item, index) => {
        lines.push(
            `${index + 1}. ${item.name} (${item.unit}) - ₹${item.price} x ${item.quantity} = ₹${item.lineTotal}`
        );
    });

    lines.push("-----------------------------------------");
    lines.push(`Subtotal      : ₹${order.subtotal}`);
    if (order.discount > 0) {
        lines.push(`Discount (${order.couponCode}) : -₹${order.discount}`);
    }
    lines.push(`Delivery      : ${order.delivery === 0 ? "FREE" : "₹" + order.delivery}`);
    lines.push(`GRAND TOTAL   : ₹${order.total}`);
    lines.push("=========================================");

    return lines.join("\n");
}

function copyOrderFormat() {
    if (!currentReceiptOrder) return;
    const text = buildOrderFormatText(currentReceiptOrder);

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text)
            .then(() => showToast("Order format copied to clipboard!"))
            .catch(() => showToast("Could not copy automatically."));
    } else {
        showToast("Clipboard API unavailable in this browser.");
    }
}

// =====================================
// MY ORDERS MODAL
// =====================================

function openOrdersModal() {
    const list = document.getElementById("ordersList");
    const allOrders = JSON.parse(localStorage.getItem("freshOrders")) || [];

    const visibleOrders = currentUser
        ? allOrders.filter(o => o.userId === currentUser.id)
        : allOrders;

    if (visibleOrders.length === 0) {
        list.innerHTML = `<p class="empty-message">No orders placed yet.</p>`;
    } else {
        list.innerHTML = visibleOrders.map(order => `
            <div class="order-history-card">
                <div class="order-history-top">
                    <strong>Order #${escapeHtml(order.orderId)}</strong>
                    <span class="status-badge">${escapeHtml(order.status)}</span>
                </div>
                <div class="order-history-meta">
                    Date: ${escapeHtml(order.date)}<br>
                    Items: ${order.products.map(p => `${escapeHtml(p.name)} × ${p.quantity}`).join(", ")}<br>
                    Payment: ${escapeHtml(order.paymentMethod)} • Total: <strong>₹${order.total}</strong>
                </div>
                <button type="button" class="secondary-btn" onclick="viewOrderById('${escapeHtml(order.orderId)}')">
                    View Order Format
                </button>
            </div>
        `).join("");
    }

    document.getElementById("ordersModal").classList.add("show");
}

function closeOrdersModal() {
    document.getElementById("ordersModal").classList.remove("show");
}

function viewOrderById(orderId) {
    const allOrders = JSON.parse(localStorage.getItem("freshOrders")) || [];
    const found = allOrders.find(o => o.orderId === orderId);
    if (!found) return;
    closeOrdersModal();
    showOrderReceipt(found);
}

// =====================================
// NEWSLETTER DEMO
// =====================================

document.getElementById("newsletterForm")
    .addEventListener("submit", function(event) {
        event.preventDefault();
        showToast("Thank you for subscribing!");
        this.reset();
    });

// =====================================
// TOAST MESSAGE
// =====================================

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// =====================================
// INITIALIZE WEBSITE
// =====================================

renderAuthHeader();
applyProductFilters();
updateCart();
