
/* ==========================================================
   MOKO Kitchen: ui.js

   Handles:
   - Menu category tabs
   - Menu item cards
   - Add-to-cart buttons
   - Item quantity controls
   - Cart drawer
   - Cart item rendering
   - Cart totals and floating cart bar
   - Toast notifications

   Needs:
   - menu-data.js
   - cart.js

   Exposes:
   - MOKO_UI

   ========================================================== */

(function () {
  "use strict";

  /* ========================================================
     1. GET HTML ELEMENTS
     ======================================================== */

  const menuTabs = document.getElementById("menuTabs");
  const menuGrid = document.getElementById("menuGrid");

  const cartOpenBtn = document.getElementById("cartOpenBtn");
  const cartCount = document.getElementById("cartCount");

  const cartBar = document.getElementById("cartBar");
  const cartBarCount = document.getElementById("cartBarCount");
  const cartBarTotal = document.getElementById("cartBarTotal");

  const drawer = document.getElementById("drawer");
  const drawerOverlay = document.getElementById("drawerOverlay");
  const drawerClose = document.getElementById("drawerClose");
  const drawerBack = document.getElementById("drawerBack");
  const drawerTitle = document.getElementById("drawerTitle");

  const cartView = document.getElementById("cartView");
  const checkoutView = document.getElementById("checkoutView");

  const cartList = document.getElementById("cartList");
  const cartEmpty = document.getElementById("cartEmpty");
  const cartSummary = document.getElementById("cartSummary");

  const subtotalValue = document.getElementById("subtotalValue");
  const deliveryRow = document.getElementById("deliveryRow");
  const deliveryValue = document.getElementById("deliveryValue");
  const totalValue = document.getElementById("totalValue");

  const browseMenuBtn = document.getElementById("browseMenuBtn");
  const toCheckoutBtn = document.getElementById("toCheckoutBtn");
  const clearCartBtn = document.getElementById("clearCartBtn");

  const toast = document.getElementById("toast");

  /* Stop safely if essential elements are missing. */

  if (
    !menuTabs ||
    !menuGrid ||
    !drawer ||
    !cartList ||
    !cartView ||
    !checkoutView
  ) {
    console.error(
      "MOKO UI: One or more required HTML elements are missing."
    );
    return;
  }

  if (typeof Cart === "undefined") {
    console.error("MOKO UI: Cart.js must load before ui.js.");
    return;
  }

  /* ========================================================
     2. INTERNAL STATE
     ======================================================== */

  let activeCategory = MOKO_CATEGORIES[0].id;
  let toastTimeout = null;
  let drawerIsOpen = false;

  /* ========================================================
     3. SMALL HELPER FUNCTIONS
     ======================================================== */

  /**
   * Escape text before placing it inside HTML.
   */

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      };

      return entities[char];
    });
  }

  /**
   * Format Rand values.
   * Uses the helper from menu-data.js.
   */

  function money(amount) {
    return formatRand(amount);
  }

  /**
   * Find a menu item.
   */

  function findItem(id) {
    return getMenuItem(id);
  }

  /* ========================================================
     4. TOAST NOTIFICATIONS
     ======================================================== */

  function showToast(message) {
    if (!toast) return;

    clearTimeout(toastTimeout);

    toast.textContent = message;
    toast.hidden = false;

    toast.classList.add("is-visible");

    toastTimeout = setTimeout(function () {
      toast.classList.remove("is-visible");

      setTimeout(function () {
        toast.hidden = true;
      }, 250);

    }, 2400);
  }

  /* ========================================================
     5. MENU CATEGORY TABS
     ======================================================== */

  function renderCategoryTabs() {
    menuTabs.innerHTML = MOKO_CATEGORIES.map(function (category) {
      const active = category.id === activeCategory;

      return `
        <button
          type="button"
          class="menu-tab ${active ? "is-active" : ""}"
          data-category="${escapeHTML(category.id)}"
          role="tab"
          aria-selected="${active}"
        >
          ${escapeHTML(category.label)}
        </button>
      `;
    }).join("");
  }

  /* ========================================================
     6. MENU ITEM CARDS
     ======================================================== */

  function renderMenu() {
    const items = getItemsByCategory(activeCategory);

    if (!items.length) {
      menuGrid.innerHTML = `
        <p class="muted">No menu items found in this category.</p>
      `;
      return;
    }

    menuGrid.innerHTML = items.map(function (item) {
      const quantity = Cart.getQty(item.id);

      const quantityControl = quantity > 0
        ? `
          <div class="qty-control">

            <button
              type="button"
              class="qty-btn"
              data-action="decrease"
              data-id="${escapeHTML(item.id)}"
              aria-label="Remove one ${escapeHTML(item.name)}"
            >
              −
            </button>

            <span class="qty-value">${quantity}</span>

            <button
              type="button"
              class="qty-btn"
              data-action="increase"
              data-id="${escapeHTML(item.id)}"
              aria-label="Add one ${escapeHTML(item.name)}"
            >
              +
            </button>

          </div>
        `
        : `
          <button
            type="button"
            class="add-btn"
            data-action="add"
            data-id="${escapeHTML(item.id)}"
          >
            Add +
          </button>
        `;

      return `
        <article class="menu-card">

          <div class="menu-card-img">

            <img
              src="${escapeHTML(item.image)}"
              alt="${escapeHTML(item.name)}"
              loading="lazy"
            >

          </div>

          <div class="menu-card-body">

            <h3 class="menu-card-name">
              ${escapeHTML(item.name)}
            </h3>

            <p class="menu-card-desc">
              ${escapeHTML(item.description)}
            </p>

            <div class="menu-card-foot">

              <span class="menu-card-price">
                ${money(item.price)}
              </span>

              ${quantityControl}

            </div>

          </div>

        </article>
      `;
    }).join("");

    /* Handle failed menu images. */

    const images = menuGrid.querySelectorAll("img");

    images.forEach(function (img) {
      img.addEventListener("error", function () {
        const imageContainer = img.closest(".menu-card-img");

        if (imageContainer) {
          imageContainer.classList.add("img-failed");
        }
      }, { once: true });
    });
  }

  /* Change active category when a tab is clicked. */

  menuTabs.addEventListener("click", function (event) {
    const button = event.target.closest("[data-category]");

    if (!button) return;

    activeCategory = button.dataset.category;

    renderCategoryTabs();
    renderMenu();
  });

  /* ========================================================
     7. MENU CARD BUTTONS
     ======================================================== */

  menuGrid.addEventListener("click", function (event) {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    const item = findItem(id);

    if (!item) return;

    if (action === "add") {
      Cart.add(id);
      showToast(item.name + " added to your cart.");
    }

    if (action === "increase") {
      Cart.increase(id);
    }

    if (action === "decrease") {
      Cart.decrease(id);
    }
  });

  /* ========================================================
     8. CART DRAWER OPEN / CLOSE
     ======================================================== */

  function openDrawer() {
    if (drawerIsOpen) return;

    drawerIsOpen = true;

    drawerOverlay.hidden = false;

    drawer.classList.add("is-open");
    drawerOverlay.classList.add("is-open");

    drawer.setAttribute("aria-hidden", "false");

    document.body.classList.add("no-scroll");

    showCartView();

    if (drawerClose) {
      drawerClose.focus();
    }
  }

  function closeDrawer() {
    if (!drawerIsOpen) return;

    drawerIsOpen = false;

    drawer.classList.remove("is-open");
    drawerOverlay.classList.remove("is-open");

    drawer.setAttribute("aria-hidden", "true");

    document.body.classList.remove("no-scroll");

    setTimeout(function () {
      if (!drawerIsOpen) {
        drawerOverlay.hidden = true;
      }
    }, 350);

    if (cartOpenBtn) {
      cartOpenBtn.focus();
    }
  }

  if (cartOpenBtn) {
    cartOpenBtn.addEventListener("click", openDrawer);
  }

  if (cartBar) {
    cartBar.addEventListener("click", openDrawer);
  }

  if (drawerClose) {
    drawerClose.addEventListener("click", closeDrawer);
  }

  if (drawerOverlay) {
    drawerOverlay.addEventListener("click", closeDrawer);
  }

  /* Close drawer with Escape. */

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && drawerIsOpen) {
      closeDrawer();
    }
  });

  /* ========================================================
     9. CART / CHECKOUT VIEW SWITCHING
     ======================================================== */

  function showCartView() {
    cartView.hidden = false;
    checkoutView.hidden = true;

    if (drawerTitle) {
      drawerTitle.textContent = "Your cart";
    }

    if (drawerBack) {
      drawerBack.hidden = true;
    }
  }

  function showCheckoutView() {
    if (Cart.isEmpty()) {
      showToast("Your cart is empty.");
      return;
    }

    cartView.hidden = true;
    checkoutView.hidden = false;

    if (drawerTitle) {
      drawerTitle.textContent = "Checkout";
    }

    if (drawerBack) {
      drawerBack.hidden = false;
    }
  }

  if (drawerBack) {
    drawerBack.addEventListener("click", showCartView);
  }

  if (toCheckoutBtn) {
    toCheckoutBtn.addEventListener("click", showCheckoutView);
  }

  if (browseMenuBtn) {
    browseMenuBtn.addEventListener("click", function () {
      closeDrawer();

      const menuSection = document.getElementById("menu");

      if (menuSection) {
        menuSection.scrollIntoView({
          behavior: "smooth"
        });
      }
    });
  }

  /* ========================================================
     10. CART ITEM RENDERING
     ======================================================== */

  function renderCartItems() {
    const lines = Cart.getLines();

    if (lines.length === 0) {
      cartList.innerHTML = "";
      cartEmpty.hidden = false;
      cartSummary.hidden = true;
      return;
    }

    cartEmpty.hidden = true;
    cartSummary.hidden = false;

    cartList.innerHTML = lines.map(function (line) {
      const item = line.item;

      return `
        <li class="cart-item">

          <div class="cart-item-info">

            <h3 class="cart-item-name">
              ${escapeHTML(item.name)}
            </h3>

            <p class="cart-item-unit">
              ${money(item.price)} each
            </p>

            <div class="qty-control">

              <button
                type="button"
                class="qty-btn"
                data-cart-action="decrease"
                data-id="${escapeHTML(item.id)}"
                aria-label="Remove one ${escapeHTML(item.name)}"
              >
                −
              </button>

              <span class="qty-value">
                ${line.qty}
              </span>

              <button
                type="button"
                class="qty-btn"
                data-cart-action="increase"
                data-id="${escapeHTML(item.id)}"
                aria-label="Add one ${escapeHTML(item.name)}"
              >
                +
              </button>

            </div>

          </div>

          <div class="cart-item-side">

            <span class="cart-item-line">
              ${money(line.lineTotal)}
            </span>

            <button
              type="button"
              class="cart-item-remove"
              data-cart-action="remove"
              data-id="${escapeHTML(item.id)}"
            >
              Remove
            </button>

          </div>

        </li>
      `;
    }).join("");
  }

  /* Handle cart item buttons. */

  cartList.addEventListener("click", function (event) {
    const button = event.target.closest("[data-cart-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.cartAction;

    if (!findItem(id)) return;

    if (action === "increase") {
      Cart.increase(id);
    }

    if (action === "decrease") {
      Cart.decrease(id);
    }

    if (action === "remove") {
      Cart.remove(id);
      showToast("Item removed from your cart.");
    }
  });

  /* ========================================================
     11. CART TOTALS
     ======================================================== */

  function renderCartTotals() {
    const subtotal = Cart.getSubtotal();
    const delivery = Cart.getDeliveryFee();
    const total = Cart.getTotal();

    if (subtotalValue) {
      subtotalValue.textContent = money(subtotal);
    }

    if (deliveryValue) {
      deliveryValue.textContent = money(delivery);
    }

    if (totalValue) {
      totalValue.textContent = money(total);
    }

    if (deliveryRow) {
      deliveryRow.hidden = delivery <= 0;
    }
  }

  /* ========================================================
     12. HEADER CART COUNT + FLOATING CART BAR
     ======================================================== */

  function renderCartIndicators() {
    const count = Cart.getCount();
    const total = Cart.getTotal();

    if (cartCount) {
      cartCount.textContent = count;
      cartCount.hidden = count === 0;
    }

    if (cartBar) {
      cartBar.hidden = count === 0;
    }

    if (cartBarCount) {
      cartBarCount.textContent =
        count + (count === 1 ? " item" : " items");
    }

    if (cartBarTotal) {
      cartBarTotal.textContent = money(total);
    }
  }

  /* ========================================================
     13. CLEAR CART
     ======================================================== */

  if (clearCartBtn) {
    clearCartBtn.addEventListener("click", function () {
      if (Cart.isEmpty()) return;

      const confirmed = window.confirm(
        "Are you sure you want to clear your cart?"
      );

      if (!confirmed) return;

      Cart.clear();

      showCartView();

      showToast("Your cart has been cleared.");
    });
  }

  /* ========================================================
     14. UPDATE THE WHOLE UI
     ======================================================== */

  function renderCart() {
    renderMenu();
    renderCartItems();
    renderCartTotals();
    renderCartIndicators();
  }

  /* ========================================================
     15. INITIALISE
     ======================================================== */

  function init() {
    renderCategoryTabs();
    renderMenu();

    renderCartItems();
    renderCartTotals();
    renderCartIndicators();

    /* Listen for changes from cart.js. */

    Cart.subscribe(renderCart);
  }

  /* ========================================================
     16. PUBLIC UI FUNCTIONS
     ======================================================== */

  window.MOKO_UI = {
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,

    showCartView: showCartView,
    showCheckoutView: showCheckoutView,

    showToast: showToast,

    renderMenu: renderMenu,
    renderCart: renderCart,

    getActiveCategory: function () {
      return activeCategory;
    }
  };

  /* Start the UI. */

  init();

})();
