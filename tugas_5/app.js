const CATEGORIES = [
    { name: "Elektronik", color: "#1d4ed8", items: ["Headphone Wireless", "Mechanical Keyboard", "Mouse Gaming", "Webcam HD", "Power Bank 20000mAh", "USB Hub 7-in-1", "Speaker Bluetooth", "Smart Lamp", "Charger GaN 65W", "Microphone USB"] },
    { name: "Fashion", color: "#0f766e", items: ["Kaos Polos Cotton", "Kemeja Flanel", "Hoodie Zipper", "Celana Chino", "Jaket Bomber", "Topi Baseball", "Socks Pack 3", "Sweater Rajut", "Polo Shirt", "sling Bag Canvas"] },
    { name: "Aksesoris", color: "#b45309", items: ["Dompet Kulit", "Jam Tangan Minimalis", "Kacamata Anti Radiasi", "Gantungan Kunci", "Strap Watch", "Card Holder", "Belt Kulit", "Pin Enamel", " Pouch Kabel", "Lanyard ID"] },
    { name: "Rumah Tangga", color: "#6d28d9", items: ["Tumbler Stainless", "Lampu Meja LED", "Organizer Meja", "Rak Bumbu", "Diffuser Aroma", "Keset Anti Slip", "Botol Minum 1L", "Kotak Makan Sekat", "Hanger Set", "Jam Dinding"] },
    { name: "Olahraga", color: "#be123c", items: ["Matras Yoga", "Resistance Band", "Hand Gripper", "Skipping Rope", "Dumbbell Neoprene", "Tas Gym", "Handuk Microfiber", "Knee Sleeve", "Foam Roller", " Shaker Botol"] }
];

function createSvgDataUri(label, bgColor) {
    const safeLabel = label.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
        <rect width="600" height="400" fill="${bgColor}"/>
        <circle cx="520" cy="80" r="110" fill="rgba(255,255,255,0.12)"/>
        <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="30" font-weight="bold">${safeLabel}</text>
        <text x="50%" y="62%" dominant-baseline="middle" text-anchor="middle" fill="rgba(255,255,255,0.85)" font-family="Arial, sans-serif" font-size="18">Produk TokoKita</text>
    </svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

// Generate tepat 50 data produk (id, name, description, category, image, price)
const PRODUCTS = Array.from({ length: 50 }, (_, index) => {
    const cat = CATEGORIES[index % CATEGORIES.length];
    const itemName = cat.items[Math.floor(index / CATEGORIES.length) % cat.items.length];
    const id = index + 1;
    const price = (Math.floor(((index * 37 + 15) % 95) + 5)) * 10000; // Rp 50.000 - Rp 990.000

    return {
        id,
        name: `${itemName} #${id}`,
        description: `${itemName} kualitas pilihan untuk kategori ${cat.name}, nyaman dipakai sehari-hari dan awet.`,
        category: cat.name,
        image: createSvgDataUri(`${cat.name} #${id}`, cat.color),
        price
    };
});

const ITEMS_PER_PAGE = 12;
let currentPage = 1;

const productGrid = document.getElementById("productGrid");
const paginationList = document.getElementById("paginationList");
const categoryFilter = document.getElementById("categoryFilter");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const resetBtn = document.getElementById("resetBtn");
const resultInfo = document.getElementById("resultInfo");
const emptyState = document.getElementById("emptyState");
const totalProductsBadge = document.getElementById("totalProductsBadge");

const productModalEl = document.getElementById("productModal");
const productModal = new bootstrap.Modal(productModalEl);

function formatRupiah(value) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(value);
}

function populateCategories() {
    const uniqueCategories = [...new Set(PRODUCTS.map((p) => p.category))];
    uniqueCategories.forEach((category) => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
}

function getFilteredAndSortedProducts() {
    const keyword = searchInput.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;
    const sortBy = sortSelect.value;

    const filtered = PRODUCTS.filter((product) => {
        const matchCategory = selectedCategory === "all" || product.category === selectedCategory;
        const matchKeyword =
            product.name.toLowerCase().includes(keyword) ||
            product.description.toLowerCase().includes(keyword) ||
            product.category.toLowerCase().includes(keyword);
        return matchCategory && matchKeyword;
    });

    if (sortBy === "price-asc") {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
        filtered.sort((a, b) => b.price - a.price);
    } else {
        filtered.sort((a, b) => a.id - b.id);
    }

    return filtered;
}

function renderProducts(items) {
    productGrid.innerHTML = "";

    if (items.length === 0) {
        emptyState.classList.remove("d-none");
        return;
    }

    emptyState.classList.add("d-none");

    items.forEach((product) => {
        const col = document.createElement("div");
        col.className = "col";
        col.innerHTML = `
            <div class="card h-100 border-0 shadow-sm product-card">
                <img src="${product.image}" class="card-img-top product-img" alt="${product.name}">
                <div class="card-body d-flex flex-column">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <span class="badge text-bg-light border text-dark">${product.category}</span>
                        <small class="text-muted">#${product.id}</small>
                    </div>
                    <h6 class="card-title fw-bold mb-1">${product.name}</h6>
                    <p class="card-text text-muted small product-desc mb-3">${product.description}</p>
                    <div class="mt-auto d-flex justify-content-between align-items-center pt-2 border-top">
                        <span class="fw-bold text-primary">${formatRupiah(product.price)}</span>
                        <button type="button" class="btn btn-sm btn-outline-primary detail-btn" data-id="${product.id}">
                            Detail
                        </button>
                    </div>
                </div>
            </div>
        `;
        productGrid.appendChild(col);
    });
}

function renderPagination(totalItems) {
    paginationList.innerHTML = "";
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

    if (totalPages <= 1) return;

    const createPageItem = (label, page, disabled = false, active = false) => {
        const li = document.createElement("li");
        li.className = `page-item ${disabled ? "disabled" : ""} ${active ? "active" : ""}`;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "page-link";
        btn.textContent = label;
        btn.addEventListener("click", () => {
            if (disabled || page === currentPage) return;
            currentPage = page;
            updateView();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
        li.appendChild(btn);
        return li;
    };

    paginationList.appendChild(createPageItem("Prev", currentPage - 1, currentPage === 1));

    for (let page = 1; page <= totalPages; page++) {
        paginationList.appendChild(createPageItem(String(page), page, false, page === currentPage));
    }

    paginationList.appendChild(createPageItem("Next", currentPage + 1, currentPage === totalPages));
}

function updateView() {
    const processed = getFilteredAndSortedProducts();
    const totalPages = Math.max(1, Math.ceil(processed.length / ITEMS_PER_PAGE));

    if (currentPage > totalPages) {
        currentPage = totalPages;
    }

    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginatedItems = processed.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    renderProducts(paginatedItems);
    renderPagination(processed.length);

    if (processed.length === 0) {
        resultInfo.textContent = "Menampilkan 0 produk";
    } else {
        const showFrom = startIndex + 1;
        const showTo = startIndex + paginatedItems.length;
        resultInfo.textContent = `Menampilkan ${showFrom}-${showTo} dari ${processed.length} produk`;
    }
}

productGrid.addEventListener("click", (event) => {
    const btn = event.target.closest(".detail-btn");
    if (!btn) return;

    const id = Number(btn.dataset.id);
    const product = PRODUCTS.find((item) => item.id === id);
    if (!product) return;

    document.getElementById("productModalLabel").textContent = product.name;
    document.getElementById("modalImg").src = product.image;
    document.getElementById("modalImg").alt = product.name;
    document.getElementById("modalCategory").textContent = product.category;
    document.getElementById("modalName").textContent = product.name;
    document.getElementById("modalDesc").textContent = product.description;
    document.getElementById("modalPrice").textContent = formatRupiah(product.price);

    productModal.show();
});

[searchInput, categoryFilter, sortSelect].forEach((el) => {
    el.addEventListener("input", () => {
        currentPage = 1;
        updateView();
    });
    el.addEventListener("change", () => {
        currentPage = 1;
        updateView();
    });
});

resetBtn.addEventListener("click", () => {
    searchInput.value = "";
    categoryFilter.value = "all";
    sortSelect.value = "default";
    currentPage = 1;
    updateView();
});

totalProductsBadge.textContent = String(PRODUCTS.length);
populateCategories();
updateView();
