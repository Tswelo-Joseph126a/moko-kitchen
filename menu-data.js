/* ==========================================================
   MOKO Kitchen: menu-data.js
   All menu content and shared settings. Everything here is
   fictional. Edit this file to change items, prices or photos.
   Exposes globals: MOKO_CONFIG, MOKO_CATEGORIES, MOKO_MENU, formatRand()
   ========================================================== */

/* ---------- Shared settings ---------- */
const MOKO_CONFIG = {
  restaurantName: "MOKO Kitchen",
  deliveryFee: 35,                 // Rand, added for delivery orders only
  whatsappNumber: "27xxxxxxxxx"    // PLACEHOLDER: replace with a real number, digits only, with country code
};

/* ---------- Categories (order = tab order) ---------- */
const MOKO_CATEGORIES = [
  { id: "burgers", label: "Burgers" },
  { id: "meals",   label: "Meals" },
  { id: "sides",   label: "Sides" },
  { id: "drinks",  label: "Drinks" }
];

/* ---------- Photo helper (Unsplash) ----------
   If a photo ever fails to load, the card shows a styled
   placeholder instead, so swapping IDs is safe. */
function unsplash(photoId) {
  return "https://images.unsplash.com/" + photoId + "?auto=format&fit=crop&w=800&q=75";
}

/* ---------- Menu items ----------
   price is in South African Rand (whole rand). */
const MOKO_MENU = [

  /* ===== BURGERS ===== */
  {
    id: "burger-boerie",
    category: "burgers",
    name: "The Joburg Boerie Burger",
    description: "Boerewors-spiced beef patty, aged cheddar, chakalaka relish and pickled red onion on a toasted brioche bun.",
    price: 129,
    image: unsplash("photo-1568901346375-23c9450c58cd")
  },
  {
    id: "burger-periperi",
    category: "burgers",
    name: "Peri-Peri Chicken Burger",
    description: "Crispy buttermilk chicken thigh, house peri-peri mayo, crunchy slaw and gherkin.",
    price: 119,
    image: unsplash("photo-1626645738196-c2a7c87a8f58")
  },
  {
    id: "burger-braai",
    category: "burgers",
    name: "Smoky Braai Stack",
    description: "Double flame-grilled patty, smoked gouda, bacon-and-apricot jam and our braai sauce.",
    price: 159,
    image: unsplash("photo-1550547660-d9450f859349")
  },
  {
    id: "burger-maboneng",
    category: "burgers",
    name: "Maboneng Melt",
    description: "Beef patty, melted mozzarella, caramelised onion and sautéed mushrooms with garlic aioli.",
    price: 135,
    image: unsplash("photo-1571091718767-18b5b1457add")
  },
  {
    id: "burger-mielie",
    category: "burgers",
    name: "Mielie & Bean Burger (Vegan)",
    description: "Sweetcorn and sugar-bean patty with avocado, tomato and smoky paprika dressing. Plant-based.",
    price: 109,
    image: unsplash("photo-1572802419224-296b0aeee0d9")
  },
  {
    id: "burger-little",
    category: "burgers",
    name: "Little Chief Cheeseburger",
    description: "A smaller beef burger with cheddar and tomato sauce, made for smaller hands.",
    price: 79,
    image: unsplash("photo-1561758033-d89a9ad46330")
  },

  /* ===== MEALS ===== */
  {
    id: "meal-oxtail",
    category: "meals",
    name: "Slow-Braised Oxtail & Pap",
    description: "Oxtail cooked for six hours in a rich tomato and red wine gravy, served with creamy pap and greens.",
    price: 189,
    image: unsplash("photo-1504674900247-0877df9cc836")
  },
  {
    id: "meal-chicken",
    category: "meals",
    name: "Peri-Peri Half Chicken",
    description: "Charcoal-grilled half chicken basted in house peri-peri, with spiced chips and a side salad.",
    price: 149,
    image: unsplash("photo-1544025162-d76694265947")
  },
  {
    id: "meal-boerewors",
    category: "meals",
    name: "Boerewors & Chakalaka Plate",
    description: "Coiled boerewors from the grill, warm chakalaka, tomato-onion smoor and a scoop of pap.",
    price: 139,
    image: unsplash("photo-1555939594-58d7cb561ad1")
  },
  {
    id: "meal-curry",
    category: "meals",
    name: "Cape Malay Chicken Curry",
    description: "Gently spiced chicken curry with apricot and turmeric rice, sambals and a flaky roti.",
    price: 145,
    image: unsplash("photo-1476224203421-9ac39bcb3327")
  },
  {
    id: "meal-lamb",
    category: "meals",
    name: "Grilled Lamb Chops & Samp",
    description: "Rosemary and garlic lamb chops with creamy samp and beans, finished with mint jus.",
    price: 219,
    image: unsplash("photo-1432139555190-58524dae6a55")
  },
  {
    id: "meal-bowl",
    category: "meals",
    name: "Roasted Butternut Bowl (Vegan)",
    description: "Spiced butternut, charred broccoli, chickpeas and ancient grains with a sesame-lemon dressing.",
    price: 119,
    image: unsplash("photo-1512621776951-a57141f2eefd")
  },

  /* ===== SIDES ===== */
  {
    id: "side-chips",
    category: "sides",
    name: "Spiced Chips",
    description: "Skin-on chips tossed in our smoky MOKO spice, with a peri-peri dipping sauce.",
    price: 39,
    image: unsplash("photo-1573080496219-bb080dd4f877")
  },
  {
    id: "side-wedges",
    category: "sides",
    name: "Sweet Potato Wedges",
    description: "Crisp-edged sweet potato wedges with a honey and chilli drizzle.",
    price: 45,
    image: unsplash("photo-1604908176997-125f25cc6f3d")
  },
  {
    id: "side-pap",
    category: "sides",
    name: "Pap & Tomato Gravy",
    description: "Soft, creamy maize pap topped with a slow-cooked tomato and onion gravy.",
    price: 35,
    image: unsplash("photo-1606755962773-d324e0a13086")
  },
  {
    id: "side-chakalaka",
    category: "sides",
    name: "Chakalaka",
    description: "Warm vegetable relish with carrot, peppers, beans and a gentle curry heat.",
    price: 30,
    image: unsplash("photo-1455619452474-d2be8b1e70cd")
  },
  {
    id: "side-mielies",
    category: "sides",
    name: "Grilled Street Mielies",
    description: "Charred corn on the cob brushed with chilli butter and finished with lime.",
    price: 42,
    image: unsplash("photo-1551754655-cd27e38d2076")
  },
  {
    id: "side-morogo",
    category: "sides",
    name: "Creamy Morogo Spinach",
    description: "Wild-style spinach simmered with onion, garlic and a splash of cream.",
    price: 38,
    image: unsplash("photo-1540420773420-3366772f4999")
  },

  /* ===== DRINKS ===== */
  {
    id: "drink-rooibos",
    category: "drinks",
    name: "Rooibos Iced Tea",
    description: "Cold-brewed rooibos with fresh lemon and a hint of honey. Caffeine-free.",
    price: 32,
    image: unsplash("photo-1556679343-c7306c1976bc")
  },
  {
    id: "drink-ginger",
    category: "drinks",
    name: "Ginger & Lemon Fizz",
    description: "House-made ginger syrup, fresh lemon and sparkling water over ice.",
    price: 38,
    image: unsplash("photo-1621263764928-df1444c5e859")
  },
  {
    id: "drink-hibiscus",
    category: "drinks",
    name: "Hibiscus Cooler",
    description: "Tart, ruby-red hibiscus infusion with orange peel and mint.",
    price: 38,
    image: unsplash("photo-1544145945-f90425340c7e")
  },
  {
    id: "drink-juice",
    category: "drinks",
    name: "Fresh Naartjie & Orange Juice",
    description: "Squeezed to order from local naartjies and oranges. No added sugar.",
    price: 36,
    image: unsplash("photo-1600271886742-f049cd451bba")
  },
  {
    id: "drink-flatwhite",
    category: "drinks",
    name: "Flat White",
    description: "Double espresso with silky steamed milk. Oat milk available on request.",
    price: 30,
    image: unsplash("photo-1495474472287-4d71bcdd2085")
  },
  {
    id: "drink-shake",
    category: "drinks",
    name: "Malva Pudding Milkshake",
    description: "Thick vanilla shake blended with warm malva pudding and caramel.",
    price: 55,
    image: unsplash("photo-1572490122747-3968b75cc699")
  }
];

/* ---------- Helpers ---------- */

/** Format a number of Rand as "R129.00" (with thousands separators). */
function formatRand(amount) {
  const value = Number(amount) || 0;
  return "R" + value.toLocaleString("en-ZA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).replace(/\u00A0/g, " ");
}

/** Find a menu item by its id. Returns undefined if not found. */
function getMenuItem(id) {
  return MOKO_MENU.find(function (item) { return item.id === id; });
}

/** All items in one category. */
function getItemsByCategory(categoryId) {
  return MOKO_MENU.filter(function (item) { return item.category === categoryId; });
}
