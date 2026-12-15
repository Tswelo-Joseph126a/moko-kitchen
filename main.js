
/* ==========================================================
   MOKO Kitchen: main.js

   Main application controller.
   Connects the UI, cart and checkout systems.

   Requires:
   - menu-data.js
   - cart.js
   - ui.js
   - checkout.js
   ========================================================== */

(function () {
  "use strict";

  /* ---------- DOM elements ---------- */

  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  const siteHeader = document.getElementById("siteHeader");

  const cartOpenBtn = document.getElementById("cartOpenBtn");
  const drawerClose = document.getElementById("drawerClose");
  const drawerBack = document.getElementById("drawerBack");
  const drawerOverlay = document.getElementById("drawerOverlay");

  const toCheckoutBtn = document.getElementById("toCheckoutBtn");
  const browseMenuBtn = document.getElementById("browseMenuBtn");

  const yearElement = document.getElementById("year");

  const drawer = document.getElementById("drawer");


  /* ---------- Mobile navigation ---------- */

  function openMobileMenu() {
    if (!mainNav || !menuToggle) return;

    mainNav.classList.add("is-open");
    menuToggle.classList.add("is-active");

    menuToggle.setAttribute("aria-expanded", "true");
    mainNav.setAttribute("aria-hidden", "false");
  }


  function closeMobileMenu() {
    if (!mainNav || !menuToggle) return;

    mainNav.classList.remove("is-open");
    menuToggle.classList.remove("is-active");

    menuToggle.setAttribute("aria-expanded", "false");
    mainNav.setAttribute("aria-hidden", "true");
  }


  function toggleMobileMenu() {
    if (!mainNav) return;

    const isOpen = mainNav.classList.contains("is-open");

    if (isOpen) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  }


  /* ---------- Navigation links ---------- */

  function handleNavigation() {
    if (!mainNav) return;

    mainNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closeMobileMenu();
      });
    });
  }


  /* ---------- Cart drawer ---------- */

  function openCart() {
    if (
      window.MOKO_UI &&
      typeof window.MOKO_UI.openDrawer === "function"
    ) {
      window.MOKO_UI.openDrawer();
      window.MOKO_UI.showCartView();
    }
  }


  function closeCart() {
    if (
      window.MOKO_UI &&
      typeof window.MOKO_UI.closeDrawer === "function"
    ) {
      window.MOKO_UI.closeDrawer();
    }
  }


  function goToCheckout() {
    if (Cart.isEmpty()) {
      if (window.MOKO_UI) {
        window.MOKO_UI.showToast("Your cart is empty!");
      }

      return;
    }

    if (
      window.MOKO_UI &&
      typeof window.MOKO_UI.showCheckoutView === "function"
    ) {
      window.MOKO_UI.showCheckoutView();
    }
  }


  function returnToCart() {
    if (
      window.MOKO_UI &&
      typeof window.MOKO_UI.showCartView === "function"
    ) {
      window.MOKO_UI.showCartView();
    }
  }


  /* ---------- Browse menu ---------- */

  function browseMenu() {
    closeCart();

    const menuSection = document.getElementById("menu");

    if (menuSection) {
      setTimeout(function () {
        menuSection.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }, 200);
    }
  }


  /* ---------- Header scroll behaviour ---------- */

  function updateHeader() {
    if (!siteHeader) return;

    if (window.scrollY > 40) {
      siteHeader.classList.add("is-scrolled");
    } else {
      siteHeader.classList.remove("is-scrolled");
    }
  }


  /* ---------- Smooth anchor scrolling ---------- */

  function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (event) {
        const targetId = link.getAttribute("href");

        if (!targetId || targetId === "#") return;

        const target = document.querySelector(targetId);

        if (!target) return;

        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

        closeMobileMenu();
      });
    });
  }


  /* ---------- Keyboard accessibility ---------- */

  function handleKeyboard() {
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeMobileMenu();
        closeCart();
      }
    });
  }


  /* ---------- Footer year ---------- */

  function updateYear() {
    if (yearElement) {
      yearElement.textContent = new Date().getFullYear();
    }
  }


  /* ---------- Event listeners ---------- */

  function bindEvents() {

    // Mobile menu.
    if (menuToggle) {
      menuToggle.addEventListener(
        "click",
        toggleMobileMenu
      );
    }

    // Open cart.
    if (cartOpenBtn) {
      cartOpenBtn.addEventListener(
        "click",
        openCart
      );
    }

    // Close cart.
    if (drawerClose) {
      drawerClose.addEventListener(
        "click",
        closeCart
      );
    }

    // Back from checkout to cart.
    if (drawerBack) {
      drawerBack.addEventListener(
        "click",
        returnToCart
      );
    }

    // Continue to checkout.
    if (toCheckoutBtn) {
      toCheckoutBtn.addEventListener(
        "click",
        goToCheckout
      );
    }

    // Browse menu.
    if (browseMenuBtn) {
      browseMenuBtn.addEventListener(
        "click",
        browseMenu
      );
    }

    // Close mobile menu when clicking outside.
    document.addEventListener("click", function (event) {
      if (!mainNav || !menuToggle) return;

      const clickedInsideNav = mainNav.contains(event.target);
      const clickedToggle = menuToggle.contains(event.target);

      if (
        mainNav.classList.contains("is-open") &&
        !clickedInsideNav &&
        !clickedToggle
      ) {
        closeMobileMenu();
      }
    });

    // Header scroll effect.
    window.addEventListener(
      "scroll",
      updateHeader,
      { passive: true }
    );
  }


  /* ---------- Initialise application ---------- */

  function init() {
    bindEvents();

    handleNavigation();
    setupSmoothScrolling();
    handleKeyboard();

    updateHeader();
    updateYear();

    closeMobileMenu();

    console.log("MOKO Kitchen initialized successfully.");
  }


  /* ---------- Public API ---------- */

  window.MOKO_MAIN = {
    openCart: openCart,
    closeCart: closeCart,
    openMobileMenu: openMobileMenu,
    closeMobileMenu: closeMobileMenu,
    goToCheckout: goToCheckout
  };


  // Start application.
  init();

})();
