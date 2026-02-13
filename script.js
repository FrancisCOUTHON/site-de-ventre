const STORAGE_KEY = "boutique_products";
const ADMIN_SESSION_KEY = "boutique_admin_connected";
const CLIENT_NAME_KEY = "boutique_client_name";
const ADMIN_PASSWORD = "admin123";

const form = document.getElementById("product-form");
const productsContainer = document.getElementById("products");
const template = document.getElementById("product-template");
const filterCategory = document.getElementById("filter-category");

const adminForm = document.getElementById("admin-form");
const adminPasswordInput = document.getElementById("admin-password");
const adminLogin = document.getElementById("admin-login");
const adminPanel = document.getElementById("admin-panel");
const logoutBtn = document.getElementById("logout-btn");

const clientForm = document.getElementById("client-form");
const clientNameInput = document.getElementById("client-name");
const clientLogin = document.getElementById("client-login");
const clientPanel = document.getElementById("client-panel");
const clientWelcome = document.getElementById("client-welcome");
const clientLogoutBtn = document.getElementById("client-logout-btn");

const state = {
  products: loadProducts(),
  isAdmin: localStorage.getItem(ADMIN_SESSION_KEY) === "true",
  clientName: localStorage.getItem(CLIENT_NAME_KEY) || "",
};

function loadProducts() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [
      {
        id: crypto.randomUUID(),
        name: "Chaussure sport",
        category: "Chaussures",
        price: 25000,
        image:
          "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
      },
      {
        id: crypto.randomUUID(),
        name: "Montre classique",
        category: "Montres",
        price: 48000,
        image:
          "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=900&q=80",
      },
    ];
  }

  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveProducts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.products));
}

function setAdminSession(value) {
  state.isAdmin = value;
  localStorage.setItem(ADMIN_SESSION_KEY, String(value));
  updateAdminUI();
  renderProducts();
}

function updateAdminUI() {
  adminLogin.classList.toggle("hidden", state.isAdmin);
  adminPanel.classList.toggle("hidden", !state.isAdmin);
}

function setClient(name) {
  state.clientName = name.trim();
  localStorage.setItem(CLIENT_NAME_KEY, state.clientName);
  updateClientUI();
}

function logoutClient() {
  state.clientName = "";
  localStorage.removeItem(CLIENT_NAME_KEY);
  updateClientUI();
}

function updateClientUI() {
  const hasClient = state.clientName.length > 0;
  clientLogin.classList.toggle("hidden", hasClient);
  clientPanel.classList.toggle("hidden", !hasClient);
  clientWelcome.textContent = hasClient
    ? `Bienvenue ${state.clientName}, bonne visite sur la boutique !`
    : "";
}

function formatPrice(value) {
  return new Intl.NumberFormat("fr-FR").format(value) + " FCFA";
}

function renderProducts() {
  const selected = filterCategory.value;
  const filtered =
    selected === "Toutes"
      ? state.products
      : state.products.filter((p) => p.category === selected);

  productsContainer.innerHTML = "";

  if (filtered.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "Aucun produit pour cette catégorie.";
    productsContainer.append(empty);
    return;
  }

  filtered.forEach((product) => {
    const clone = template.content.cloneNode(true);
    clone.querySelector(".card-image").src =
      product.image ||
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=900&q=80";
    clone.querySelector(".card-title").textContent = product.name;
    clone.querySelector(".card-category").textContent = product.category;
    clone.querySelector(".card-price").textContent = formatPrice(product.price);

    const deleteBtn = clone.querySelector(".delete-btn");
    if (!state.isAdmin) {
      deleteBtn.remove();
    } else {
      deleteBtn.addEventListener("click", () => {
        state.products = state.products.filter((p) => p.id !== product.id);
        saveProducts();
        renderProducts();
      });
    }

    productsContainer.append(clone);
  });
}

async function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

adminForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (adminPasswordInput.value === ADMIN_PASSWORD) {
    setAdminSession(true);
    adminForm.reset();
    return;
  }

  alert("Code administrateur incorrect.");
});

logoutBtn.addEventListener("click", () => {
  setAdminSession(false);
});

clientForm.addEventListener("submit", (event) => {
  event.preventDefault();
  setClient(clientNameInput.value);
  clientForm.reset();
});

clientLogoutBtn.addEventListener("click", () => {
  logoutClient();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!state.isAdmin) {
    alert("Action réservée à l'administrateur.");
    return;
  }

  const name = document.getElementById("name").value.trim();
  const category = document.getElementById("category").value;
  const price = Number(document.getElementById("price").value);
  const imageUrl = document.getElementById("image-url").value.trim();
  const imageFile = document.getElementById("image-file").files[0];

  let image = imageUrl;
  if (imageFile) {
    image = await fileToBase64(imageFile);
  }

  state.products.unshift({
    id: crypto.randomUUID(),
    name,
    category,
    price,
    image,
  });

  saveProducts();
  renderProducts();
  form.reset();
});

filterCategory.addEventListener("change", renderProducts);

saveProducts();
updateAdminUI();
updateClientUI();
renderProducts();
