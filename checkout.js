
/* ==========================================================
   MOKO Kitchen: checkout.js

   Handles checkout form, validation, order type,
   checkout totals and WhatsApp order messages.

   Needs:
   - menu-data.js
   - cart.js
   - ui.js

   Exposes:
   - MOKO_CHECKOUT
   ========================================================== */

(function () {
  "use strict";

  /* ---------- DOM elements ---------- */

  const form = document.getElementById("checkoutForm");

  const nameInput = document.getElementById("custName");
  const nameError = document.getElementById("nameError");

  const addressField = document.getElementById("addressField");
  const addressInput = document.getElementById("custAddress");
  const addressError = document.getElementById("addressError");

  const notesInput = document.getElementById("custNotes");

  const orderTypeInputs = document.querySelectorAll(
    'input[name="orderType"]'
  );

  const subtotalValue = document.getElementById("coSubtotal");
  const deliveryRow = document.getElementById("coDeliveryRow");
  const deliveryValue = document.getElementById("coDelivery");
  const totalValue = document.getElementById("coTotal");

  const whatsappBtn = document.getElementById("whatsappBtn");


  /* ---------- Helpers ---------- */

  function money(amount) {
    return formatRand(amount);
  }

  function showToast(message) {
    if (
      window.MOKO_UI &&
      typeof window.MOKO_UI.showToast === "function"
    ) {
      window.MOKO_UI.showToast(message);
    } else {
      alert(message);
    }
  }

  function getSelectedOrderType() {
    const selected = document.querySelector(
      'input[name="orderType"]:checked'
    );

    return selected ? selected.value : "collection";
  }

  function clearError(input, errorElement) {
    if (!input || !errorElement) return;

    errorElement.textContent = "";
    errorElement.hidden = true;
    input.removeAttribute("aria-invalid");
  }

  function showError(input, errorElement, message) {
    if (!input || !errorElement) return;

    errorElement.textContent = message;
    errorElement.hidden = false;
    input.setAttribute("aria-invalid", "true");
  }


  /* ---------- Order type ---------- */

  function updateOrderType() {
    const orderType = getSelectedOrderType();

    Cart.setOrderType(orderType);

    const isDelivery = orderType === "delivery";

    addressField.hidden = !isDelivery;

    if (!isDelivery) {
      clearError(addressInput, addressError);
    }

    updateCheckoutTotals();
  }


  /* ---------- Checkout totals ---------- */

  function updateCheckoutTotals() {
    if (!subtotalValue || !totalValue) return;

    const subtotal = Cart.getSubtotal();
    const deliveryFee = Cart.getDeliveryFee();
    const total = Cart.getTotal();

    subtotalValue.textContent = money(subtotal);
    deliveryValue.textContent = money(deliveryFee);
    totalValue.textContent = money(total);

    deliveryRow.hidden = deliveryFee <= 0;
  }


  /* ---------- Form validation ---------- */

  function validateName() {
    const name = nameInput.value.trim();

    if (!name) {
      showError(
        nameInput,
        nameError,
        "Please enter your name."
      );

      return false;
    }

    if (name.length < 2) {
      showError(
        nameInput,
        nameError,
        "Your name must contain at least 2 characters."
      );

      return false;
    }

    clearError(nameInput, nameError);
    return true;
  }


  function validateAddress() {
    if (getSelectedOrderType() !== "delivery") {
      clearError(addressInput, addressError);
      return true;
    }

    const address = addressInput.value.trim();

    if (!address) {
      showError(
        addressInput,
        addressError,
        "Please enter your delivery address."
      );

      return false;
    }

    if (address.length < 8) {
      showError(
        addressInput,
        addressError,
        "Please provide a more complete delivery address."
      );

      return false;
    }

    clearError(addressInput, addressError);
    return true;
  }


  function validateForm() {
    const nameIsValid = validateName();
    const addressIsValid = validateAddress();

    if (!nameIsValid) {
      nameInput.focus();
      return false;
    }

    if (!addressIsValid) {
      addressInput.focus();
      return false;
    }

    return true;
  }


  /* ---------- WhatsApp message ---------- */

  function buildOrderMessage() {
    const name = nameInput.value.trim();
    const orderType = getSelectedOrderType();
    const address = addressInput.value.trim();
    const notes = notesInput.value.trim();

    const lines = Cart.getLines();

    const subtotal = Cart.getSubtotal();
    const deliveryFee = Cart.getDeliveryFee();
    const total = Cart.getTotal();

    const divider = "----------------------------";

    let message = "";

    message += "Hello " + MOKO_CONFIG.restaurantName + "!\n";
    message += "I'd like to place an order.\n\n";

    message += "CUSTOMER DETAILS\n";
    message += divider + "\n";
    message += "Name: " + name + "\n";
    message += "Order type: " +
      (orderType === "delivery" ? "Delivery" : "Collection") +
      "\n";

    if (orderType === "delivery") {
      message += "Delivery address: " + address + "\n";
    }

    message += "\nORDER DETAILS\n";
    message += divider + "\n";

    lines.forEach(function (line) {
      message +=
        line.qty + " x " +
        line.item.name + "\n";

      message +=
        "   " + money(line.item.price) +
        " each = " + money(line.lineTotal) + "\n\n";
    });

    message += divider + "\n";
    message += "Subtotal: " + money(subtotal) + "\n";

    if (deliveryFee > 0) {
      message += "Delivery fee: " + money(deliveryFee) + "\n";
    }

    message += "TOTAL: " + money(total) + "\n";

    if (notes) {
      message += "\nSPECIAL INSTRUCTIONS\n";
      message += notes + "\n";
    }

    message += "\nPlease confirm my order. Thank you!";

    return message;
  }


  /* ---------- WhatsApp number ---------- */

  function getWhatsAppNumber() {
    const number = String(
      MOKO_CONFIG.whatsappNumber || ""
    ).replace(/\D/g, "");

    // Reject the example placeholder.
    if (
      !number ||
      number.includes("XXXXXXXXX") ||
      number.length < 10 ||
      number.length > 15
    ) {
      return null;
    }

    return number;
  }


  /* ---------- Submit order ---------- */

  function submitOrder(event) {
    event.preventDefault();

    if (Cart.isEmpty()) {
      showToast("Your cart is empty. Add something first!");
      return;
    }

    if (!validateForm()) {
      return;
    }

    const whatsappNumber = getWhatsAppNumber();

    if (!whatsappNumber) {
      showToast(
        "The WhatsApp number hasn't been configured yet."
      );

      console.warn(
        "Replace MOKO_CONFIG.whatsappNumber in menu-data.js with a real WhatsApp number."
      );

      return;
    }

    const message = buildOrderMessage();

    const whatsappURL =
      "https://wa.me/" +
      whatsappNumber +
      "?text=" +
      encodeURIComponent(message);

    // Open WhatsApp in a new tab.
    window.open(whatsappURL, "_blank", "noopener,noreferrer");

    showToast("Your order is ready to send on WhatsApp!");
  }


  /* ---------- Event listeners ---------- */

  function bindEvents() {
    if (!form) return;

    // Order type selection.
    orderTypeInputs.forEach(function (input) {
      input.addEventListener("change", updateOrderType);
    });

    // Clear validation errors while typing.
    nameInput.addEventListener("input", function () {
      clearError(nameInput, nameError);
    });

    addressInput.addEventListener("input", function () {
      clearError(addressInput, addressError);
    });

    // Submit checkout form.
    form.addEventListener("submit", submitOrder);
  }


  /* ---------- Initialise ---------- */

  function init() {
    if (!form) {
      console.warn("MOKO Checkout: checkout form not found.");
      return;
    }

    bindEvents();

    // Restore the saved cart order type.
    const savedOrderType = Cart.getOrderType();

    orderTypeInputs.forEach(function (input) {
      input.checked = input.value === savedOrderType;
    });

    updateOrderType();
    updateCheckoutTotals();

    // Keep checkout totals updated when the cart changes.
    Cart.subscribe(updateCheckoutTotals);
  }


  /* ---------- Public API ---------- */

  window.MOKO_CHECKOUT = {
    updateTotals: updateCheckoutTotals,
    validate: validateForm,
    buildMessage: buildOrderMessage
  };


  // Start checkout.
  init();

})();
