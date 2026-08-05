// Chai & Co. Application Logic

document.addEventListener("DOMContentLoaded", () => {
  // State
  let currentCategory = "all";
  let searchQuery = "";
  let cart = JSON.parse(localStorage.getItem("chai_cart")) || [];
  let appliedDiscount = 0;

  // DOM Elements
  const menuGrid = document.getElementById("menuGrid");
  const tabBtns = document.querySelectorAll(".tab-btn");
  const navLinks = document.querySelectorAll(".nav-link");
  const searchInput = document.getElementById("searchInput");
  const cartBtn = document.getElementById("cartBtn");
  const cartBadgeCount = document.getElementById("cartBadgeCount");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartBackdrop = document.getElementById("cartBackdrop");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartItemsContainer = document.getElementById("cartItemsContainer");
  const subtotalAmount = document.getElementById("subtotalAmount");
  const taxAmount = document.getElementById("taxAmount");
  const discountRow = document.getElementById("discountRow");
  const discountAmount = document.getElementById("discountAmount");
  const totalAmount = document.getElementById("totalAmount");
  const promoInput = document.getElementById("promoInput");
  const applyPromoBtn = document.getElementById("applyPromoBtn");
  const promoMessage = document.getElementById("promoMessage");
  const checkoutBtn = document.getElementById("checkoutBtn");

  // Checkout Modal
  const checkoutModal = document.getElementById("checkoutModal");
  const closeCheckoutBtn = document.getElementById("closeCheckoutBtn");
  const orderForm = document.getElementById("orderForm");
  const checkoutStepForm = document.getElementById("checkoutStepForm");
  const trackingStep = document.getElementById("trackingStep");
  const orderIdText = document.getElementById("orderIdText");
  const finishTrackingBtn = document.getElementById("finishTrackingBtn");

  // Brew Builder Elements
  const brewForm = document.getElementById("brewForm");
  const summaryBase = document.getElementById("summaryBase");
  const summaryMilk = document.getElementById("summaryMilk");
  const summarySweetener = document.getElementById("summarySweetener");
  const summarySpices = document.getElementById("summarySpices");
  const summaryVessel = document.getElementById("summaryVessel");
  const customBrewPrice = document.getElementById("customBrewPrice");
  const addCustomBrewBtn = document.getElementById("addCustomBrewBtn");

  // Initialize
  renderMenu();
  updateCartUI();
  initBrewCustomizer();

  // --- Category Filtering ---
  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      tabBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentCategory = btn.dataset.category;
      renderMenu();
    });
  });

  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      if (link.dataset.tab) {
        currentCategory = link.dataset.tab;
        tabBtns.forEach(b => {
          if (b.dataset.category === currentCategory) b.classList.add("active");
          else b.classList.remove("active");
        });
        renderMenu();
      }
    });
  });

  // --- Search Input ---
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.toLowerCase().trim();
    renderMenu();
  });

  // --- Render Menu Items ---
  function renderMenu() {
    menuGrid.innerHTML = "";

    const filtered = menuData.filter(item => {
      const matchCat = currentCategory === "all" || item.category === currentCategory;
      const matchSearch = item.name.toLowerCase().includes(searchQuery) ||
                          item.description.toLowerCase().includes(searchQuery) ||
                          item.tags.some(t => t.toLowerCase().includes(searchQuery));
      return matchCat && matchSearch;
    });

    if (filtered.length === 0) {
      menuGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; color: var(--text-muted);">
          <i class="fas fa-mug-hot" style="font-size: 3rem; color: var(--primary-amber); margin-bottom: 16px;"></i>
          <h3>No chai or snacks found matching your search.</h3>
          <p>Try searching for "Masala", "Samosa", or "Bun Maska".</p>
        </div>
      `;
      return;
    }

    filtered.forEach(item => {
      const card = document.createElement("div");
      card.className = "menu-card";
      card.innerHTML = `
        <div class="card-img-wrap">
          <img src="${item.image}" alt="${item.name}" loading="lazy" />
          ${item.badge ? `<span class="badge-tag">${item.badge}</span>` : ""}
        </div>
        <div class="card-body">
          <div class="card-meta">
            <span class="card-rating"><i class="fas fa-star"></i> ${item.rating} (${item.reviews})</span>
            <span class="spice-tag">${item.spiceLevel} Spice</span>
          </div>
          <h3 class="card-title">${item.name}</h3>
          <p class="card-desc">${item.description}</p>
          <div class="card-footer">
            <div class="price-group">
              <span class="curr-price">₹${item.price}</span>
              <span class="orig-price">₹${item.originalPrice}</span>
            </div>
            <button class="add-cart-btn" onclick="addToCart('${item.id}')">
              <i class="fas fa-plus"></i> Add
            </button>
          </div>
        </div>
      `;
      menuGrid.appendChild(card);
    });
  }

  // --- Cart Drawer Logic ---
  cartBtn.addEventListener("click", openCartDrawer);
  closeCartBtn.addEventListener("click", closeCartDrawer);
  cartBackdrop.addEventListener("click", closeCartDrawer);

  function openCartDrawer() {
    cartDrawer.classList.add("open");
    cartBackdrop.classList.add("open");
  }

  function closeCartDrawer() {
    cartDrawer.classList.remove("open");
    cartBackdrop.classList.remove("open");
  }

  window.addToCart = function(itemId) {
    const item = menuData.find(m => m.id === itemId);
    if (!item) return;

    const existing = cart.find(c => c.id === itemId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: item.id, name: item.name, price: item.price, qty: 1 });
    }
    saveCart();
    updateCartUI();
    openCartDrawer();
  };

  function updateCartUI() {
    const totalQty = cart.reduce((acc, i) => acc + i.qty, 0);
    cartBadgeCount.textContent = totalQty;

    cartItemsContainer.innerHTML = "";
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div style="text-align: center; padding: 40px 10px; color: var(--text-muted);">
          <i class="fas fa-shopping-bag" style="font-size: 2.5rem; margin-bottom: 12px; color: var(--primary-amber);"></i>
          <p>Your cart is empty.</p>
        </div>
      `;
    } else {
      cart.forEach((item, index) => {
        const itemEl = document.createElement("div");
        itemEl.className = "cart-item";
        itemEl.innerHTML = `
          <div class="cart-item-info">
            <h4>${item.name}</h4>
            <p>₹${item.price * item.qty}</p>
          </div>
          <div class="qty-controls">
            <button class="qty-btn" onclick="changeQty(${index}, -1)">-</button>
            <span style="font-weight: 700; font-size: 0.9rem;">${item.qty}</span>
            <button class="qty-btn" onclick="changeQty(${index}, 1)">+</button>
          </div>
        `;
        cartItemsContainer.appendChild(itemEl);
      });
    }

    // Calculations
    const subtotal = cart.reduce((acc, i) => acc + (i.price * i.qty), 0);
    const taxes = subtotal > 0 ? 15 : 0;
    const discount = Math.round(subtotal * appliedDiscount);
    const total = Math.max(0, subtotal + taxes - discount);

    subtotalAmount.textContent = `₹${subtotal}`;
    taxAmount.textContent = `₹${taxes}`;
    if (appliedDiscount > 0) {
      discountRow.style.display = "flex";
      discountAmount.textContent = `-₹${discount}`;
    } else {
      discountRow.style.display = "none";
    }
    totalAmount.textContent = `₹${total}`;
  }

  window.changeQty = function(index, change) {
    cart[index].qty += change;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    }
    saveCart();
    updateCartUI();
  };

  function saveCart() {
    localStorage.setItem("chai_cart", JSON.stringify(cart));
  }

  // --- Promo Code ---
  applyPromoBtn.addEventListener("click", () => {
    const code = promoInput.value.trim().toUpperCase();
    if (code === "CHAI10") {
      appliedDiscount = 0.10;
      promoMessage.className = "promo-msg success";
      promoMessage.textContent = "Coupon CHAI10 applied! 10% discount added.";
    } else {
      appliedDiscount = 0;
      promoMessage.className = "promo-msg error";
      promoMessage.textContent = "Invalid promo code. Try CHAI10";
    }
    updateCartUI();
  });

  // --- Brew Customizer Logic ---
  function initBrewCustomizer() {
    brewForm.addEventListener("change", updateBrewSummary);
    updateBrewSummary();

    addCustomBrewBtn.addEventListener("click", () => {
      const base = document.querySelector('input[name="teaBase"]:checked').value;
      const milk = document.querySelector('input[name="milkType"]:checked').value;
      const sweetener = document.querySelector('input[name="sweetener"]:checked').value;
      const vessel = document.querySelector('input[name="vessel"]:checked').value;
      const price = calculateBrewPrice();

      const customItem = {
        id: `custom-brew-${Date.now()}`,
        name: `Custom Chai (${base.split(' ')[0]}, ${vessel.split(' ')[1] || 'Kulhad'})`,
        price: price,
        qty: 1
      };

      cart.push(customItem);
      saveCart();
      updateCartUI();
      openCartDrawer();
    });
  }

  function calculateBrewPrice() {
    let basePrice = 49;
    const milk = document.querySelector('input[name="milkType"]:checked').value;
    if (milk.includes("Oat")) basePrice += 15;
    if (milk.includes("Almond")) basePrice += 20;

    const checkedSpices = Array.from(document.querySelectorAll('input[name="spice"]:checked')).map(c => c.value);
    if (checkedSpices.includes("Saffron Strands")) basePrice += 25;

    const vessel = document.querySelector('input[name="vessel"]:checked').value;
    if (vessel.includes("Flask")) basePrice += 40;

    return basePrice;
  }

  function updateBrewSummary() {
    const base = document.querySelector('input[name="teaBase"]:checked').value;
    const milk = document.querySelector('input[name="milkType"]:checked').value;
    const sweetener = document.querySelector('input[name="sweetener"]:checked').value;
    const vessel = document.querySelector('input[name="vessel"]:checked').value;

    const checkedSpices = Array.from(document.querySelectorAll('input[name="spice"]:checked')).map(c => c.value);

    summaryBase.textContent = base;
    summaryMilk.textContent = milk;
    summarySweetener.textContent = sweetener;
    summarySpices.textContent = checkedSpices.length > 0 ? checkedSpices.join(", ") : "None";
    summaryVessel.textContent = vessel;

    const calculatedPrice = calculateBrewPrice();
    customBrewPrice.textContent = `₹${calculatedPrice}`;

    // Highlight radio cards
    document.querySelectorAll('.radio-card').forEach(card => {
      const radio = card.querySelector('input[type="radio"]');
      if (radio && radio.checked) card.classList.add('active');
      else card.classList.remove('active');
    });
  }

  // --- Checkout Modal & Order Tracking ---
  checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) {
      alert("Your cart is empty! Add some chai before checking out.");
      return;
    }
    closeCartDrawer();
    checkoutModal.classList.add("open");
    checkoutStepForm.style.display = "block";
    trackingStep.style.display = "none";
  });

  closeCheckoutBtn.addEventListener("click", () => {
    checkoutModal.classList.remove("open");
  });

  orderForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const randomId = Math.floor(10000 + Math.random() * 90000);
    orderIdText.textContent = `Order ID: #CHAI-${randomId}`;

    checkoutStepForm.style.display = "none";
    trackingStep.style.display = "block";

    // Clear Cart
    cart = [];
    saveCart();
    updateCartUI();

    // Simulate Live Tracking Timeline
    setTimeout(() => {
      document.getElementById("stepBrewing").className = "timeline-step done";
      document.getElementById("stepDelivery").className = "timeline-step active";
    }, 4000);

    setTimeout(() => {
      document.getElementById("stepDelivery").className = "timeline-step done";
      document.getElementById("stepDelivered").className = "timeline-step done";
    }, 9000);
  });

  finishTrackingBtn.addEventListener("click", () => {
    checkoutModal.classList.remove("open");
  });
});
