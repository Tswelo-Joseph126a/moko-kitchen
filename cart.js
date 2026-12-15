/* ==========================================================
   MOKO Kitchen: cart.js
   Cart state and maths. No DOM code lives here: ui.js listens
   for changes via Cart.subscribe() and redraws the screen.

   Needs: menu-data.js (getMenuItem, MOKO_CONFIG)
   Exposes: Cart
   ========================================================== */

const Cart = (function () {
  "use strict";

  const STORAGE_KEY = "moko-kitchen-cart-v1";
  const MAX_QTY = 20;                       // per item, keeps orders sensible

  let items = {};                           // { itemId: quantity }
  let orderType = "collection";             // "collection" | "delivery"
  const listeners = [];

  /* ---------- Persistence (safe if storage is blocked) ---------- */
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: items, orderType: orderType }));
    } catch (e) { /* private mode or blocked: cart still works in memory */ }
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data && data.items && typeof data.items === "object") {
        Object.keys(data.items).forEach(function (id) {
          const qty = parseInt(data.items[id], 10);
          // Ignore anything that is no longer on the menu or has a bad quantity
          if (getMenuItem(id) && qty > 0) {
            items[id] = Math.min(qty, MAX_QTY);
          }
        });
      }
      if (data && (data.orderType === "delivery" || data.orderType === "collection")) {
        orderType = data.orderType;
      }
    } catch (e) { items = {}; }
  }

  /* ---------- Change notification ---------- */
  function notify() {
    save();
    listeners.forEach(function (fn) {
      try { fn(); } catch (e) { console.error("Cart listener error:", e); }
    });
  }

  function subscribe(fn) {
    if (typeof fn === "function") listeners.push(fn);
  }

  /* ---------- Changing the cart ---------- */
  function setQty(id, qty) {
    if (!getMenuItem(id)) return;
    qty = Math.floor(Number(qty)) || 0;
    if (qty <= 0) {
      delete items[id];
    } else {
      items[id] = Math.min(qty, MAX_QTY);
    }
    notify();
  }

  function add(id)      { setQty(id, getQty(id) + 1); }
  function increase(id) { setQty(id, getQty(id) + 1); }
  function decrease(id) { setQty(id, getQty(id) - 1); }   // reaching 0 removes the item
  function remove(id)   { setQty(id, 0); }

  function clear() {
    items = {};
    notify();
  }

  function setOrderType(type) {
    if (type !== "collection" && type !== "delivery") return;
    if (type === orderType) return;
    orderType = type;
    notify();
  }

  /* ---------- Reading the cart ---------- */
  function getQty(id) {
    return items[id] || 0;
  }

  /** Array of { item, qty, lineTotal } in the order items were added to the menu. */
  function getLines() {
    return MOKO_MENU
      .filter(function (menuItem) { return items[menuItem.id] > 0; })
      .map(function (menuItem) {
        const qty = items[menuItem.id];
        return {
          item: menuItem,
          qty: qty,
          lineTotal: toRand(toCents(menuItem.price) * qty)
        };
      });
  }

  function getCount() {
    return Object.keys(items).reduce(function (sum, id) { return sum + items[id]; }, 0);
  }

  function isEmpty() {
    return getCount() === 0;
  }

  /* ---------- Money (calculated in cents to avoid float errors) ---------- */
  function toCents(rand) { return Math.round(rand * 100); }
  function toRand(cents) { return cents / 100; }

  function getSubtotal() {
    const cents = Object.keys(items).reduce(function (sum, id) {
      const menuItem = getMenuItem(id);
      return menuItem ? sum + toCents(menuItem.price) * items[id] : sum;
    }, 0);
    return toRand(cents);
  }

  function getDeliveryFee() {
    return (orderType === "delivery" && !isEmpty()) ? MOKO_CONFIG.deliveryFee : 0;
  }

  function getTotal() {
    return toRand(toCents(getSubtotal()) + toCents(getDeliveryFee()));
  }

  function getOrderType() { return orderType; }

  /* ---------- Init ---------- */
  load();

  return {
    subscribe: subscribe,
    add: add,
    increase: increase,
    decrease: decrease,
    remove: remove,
    setQty: setQty,
    clear: clear,
    setOrderType: setOrderType,
    getQty: getQty,
    getLines: getLines,
    getCount: getCount,
    isEmpty: isEmpty,
    getSubtotal: getSubtotal,
    getDeliveryFee: getDeliveryFee,
    getTotal: getTotal,
    getOrderType: getOrderType
  };
})();
