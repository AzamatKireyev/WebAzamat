(() => {
    "use strict";

    const STORAGE_KEYS = {
        cart: "ggpc_cart_v1",
        orders: "ggpc_orders_v1",
        city: "ggpc_city_v1"
    };

    const CATALOG_MODELS = [
        {
            id: "basic-rtx4060",
            series: "BASIC",
            title: "GGPC BASIC Core",
            badge: "в наличии",
            badgeClass: "in-stock",
            image: "Images/BASICpc.png",
            specs: "GeForce RTX 4060 • Full HD / 2K",
            desc: "Сбалансированный игровой ПК для киберспорта и современных релизов на высоких настройках.",
            basePrice: 350000,
            baseCpuId: "r5-7500f",
            baseGpuId: "rtx-4060",
            baseRamId: "ram-32-ddr5",
            baseSsdId: "ssd-1tb"
        },
        {
            id: "elite-rtx4070s",
            series: "ELITE",
            title: "GGPC ELITE Pro",
            badge: "в наличии",
            badgeClass: "in-stock",
            image: "Images/ELITEpc.png",
            specs: "GeForce RTX 4070 Super • 2K / 4K Ultra",
            desc: "Высокая частота кадров, трассировка лучей и уверенная работа в тяжёлых проектах и стриминге.",
            basePrice: 780000,
            baseCpuId: "r7-7800x3d",
            baseGpuId: "rtx-4070s",
            baseRamId: "ram-32-ddr5",
            baseSsdId: "ssd-2tb"
        },
        {
            id: "custom-concept",
            series: "CUSTOM",
            title: "GGPC CUSTOM Concept",
            badge: "на заказ",
            badgeClass: "on-order",
            image: "Images/CUSTOMpc.png",
            specs: "GeForce RTX 4080 Super • Кастомное охлаждение",
            desc: "Индивидуальная сборка с продуманным кабель-менеджментом, кастомным дизайном и 24-часовым стресс-тестом.",
            basePrice: 1400000,
            baseCpuId: "r9-9950x",
            baseGpuId: "rtx-4080s",
            baseRamId: "ram-64-ddr5",
            baseSsdId: "ssd-2tb"
        }
    ];

    const COMPONENTS = {
        cpu: [
            { id: "r5-7500f", name: "AMD Ryzen 5 7500F", delta: 0, tdp: 65, fpsBoost: 0 },
            { id: "r7-7800x3d", name: "AMD Ryzen 7 7800X3D", delta: 145000, tdp: 120, fpsBoost: 28 },
            { id: "r9-9950x", name: "AMD Ryzen 9 9950X", delta: 240000, tdp: 170, fpsBoost: 36 }
        ],
        gpu: [
            { id: "rtx-4060", name: "NVIDIA GeForce RTX 4060 8GB", delta: 0, tdp: 115, fpsBase: 115 },
            { id: "rtx-4070s", name: "NVIDIA GeForce RTX 4070 Super 12GB", delta: 165000, tdp: 220, fpsBase: 165 },
            { id: "rtx-4080s", name: "NVIDIA GeForce RTX 4080 Super 16GB", delta: 360000, tdp: 320, fpsBase: 220 }
        ],
        ram: [
            { id: "ram-32-ddr5", name: "32 ГБ DDR5 (2×16 ГБ, 6000 МГц)", delta: 0, tdp: 10, fpsBoost: 6 },
            { id: "ram-64-ddr5", name: "64 ГБ DDR5 (2×32 ГБ, 6000 МГц)", delta: 95000, tdp: 15, fpsBoost: 10 }
        ],
        ssd: [
            { id: "ssd-1tb", name: "1 ТБ NVMe PCIe 4.0 SSD", delta: 0, tdp: 8 },
            { id: "ssd-2tb", name: "2 ТБ NVMe PCIe 4.0 SSD", delta: 48000, tdp: 10 }
        ]
    };

    const CITY_LABELS = {
        astana: "Астана",
        almaty: "Алматы",
        shymkent: "Шымкент"
    };

    function formatPrice(value) {
        return `${Number(value || 0).toLocaleString("ru-RU").replace(/,/g, " ")} ₸`;
    }

    function readJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch {
            return fallback;
        }
    }

    function writeJson(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {
            // Игнорируем ошибки квоты хранилища в приватном режиме
        }
    }

    function getCart() {
        return readJson(STORAGE_KEYS.cart, []);
    }

    function saveCart(cart) {
        writeJson(STORAGE_KEYS.cart, cart);
        updateCartBadges();
    }

    function getOrders() {
        return readJson(STORAGE_KEYS.orders, []);
    }

    function saveOrders(orders) {
        writeJson(STORAGE_KEYS.orders, orders);
    }

    function updateCartBadges() {
        const totalCount = getCart().reduce((sum, item) => sum + (Number(item.qty) || 1), 0);
        document.querySelectorAll(".cart-badge").forEach((badge) => {
            badge.textContent = String(totalCount);
        });
    }

    function addToCart(product) {
        const cart = getCart();
        const existing = cart.find((item) => item.id === product.id);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ ...product, qty: 1 });
        }
        saveCart(cart);
    }

    function initCitySelector() {
        const savedCity = localStorage.getItem(STORAGE_KEYS.city) || "astana";
        document.querySelectorAll(".city-select").forEach((select) => {
            if (CITY_LABELS[savedCity]) {
                select.value = savedCity;
            }
            select.addEventListener("change", (e) => {
                const nextCity = e.target.value;
                localStorage.setItem(STORAGE_KEYS.city, nextCity);
                document.querySelectorAll(".city-select").forEach((s) => {
                    s.value = nextCity;
                });
                document.querySelectorAll("[data-city-label]").forEach((el) => {
                    el.textContent = CITY_LABELS[nextCity] || "Астана";
                });
            });
        });
        document.querySelectorAll("[data-city-label]").forEach((el) => {
            el.textContent = CITY_LABELS[savedCity] || "Астана";
        });
    }

    function initTabGroup({ buttonSelector, panelSelector, activeButtonClass, activePanelClass, attrName }) {
        const buttons = Array.from(document.querySelectorAll(buttonSelector));
        if (!buttons.length) return;

        buttons.forEach((btn) => {
            btn.addEventListener("click", () => {
                const targetId = btn.getAttribute(attrName);
                if (!targetId) return;

                buttons.forEach((b) => b.classList.remove(activeButtonClass));
                document.querySelectorAll(panelSelector).forEach((panel) => {
                    panel.classList.remove(activePanelClass);
                });

                btn.classList.add(activeButtonClass);
                const targetPanel = document.getElementById(targetId);
                if (targetPanel) {
                    targetPanel.classList.add(activePanelClass);
                }
            });
        });
    }

    function initAllTabs() {
        initTabGroup({
            buttonSelector: ".tab-btn[data-tab-target]",
            panelSelector: ".service-tab-content",
            activeButtonClass: "active",
            activePanelClass: "active-content",
            attrName: "data-tab-target"
        });

        initTabGroup({
            buttonSelector: ".q-tab-btn[data-tab-target]",
            panelSelector: ".quality-tab-content",
            activeButtonClass: "active",
            activePanelClass: "active-q-content",
            attrName: "data-tab-target"
        });

        initTabGroup({
            buttonSelector: ".s-tab-btn[data-tab-target]",
            panelSelector: ".steps-tab-content",
            activeButtonClass: "active",
            activePanelClass: "active-s-content",
            attrName: "data-tab-target"
        });

        initTabGroup({
            buttonSelector: ".faq-tab-btn[data-tab-target]",
            panelSelector: ".faq-tab-content",
            activeButtonClass: "active",
            activePanelClass: "active-faq-content",
            attrName: "data-tab-target"
        });
    }

    function findComponent(group, id) {
        return COMPONENTS[group].find((item) => item.id === id) || COMPONENTS[group][0];
    }

    function initCatalogAndConfigurator() {
        const catalogGrid = document.getElementById("catalogGrid");
        const modelSelect = document.getElementById("cfgModelSelect");
        const cpuSelect = document.getElementById("cfgCpuSelect");
        const gpuSelect = document.getElementById("cfgGpuSelect");
        const ramSelect = document.getElementById("cfgRamSelect");
        const ssdSelect = document.getElementById("cfgSsdSelect");

        if (!catalogGrid || !modelSelect || !cpuSelect || !gpuSelect || !ramSelect || !ssdSelect) {
            return;
        }

        catalogGrid.innerHTML = CATALOG_MODELS.map((model) => `
            <article class="catalog-card">
                <div class="card-badge ${model.badgeClass}">${model.badge}</div>
                <div class="card-image-box">
                    <img src="${model.image}" alt="${model.title}" class="card-img">
                </div>
                <div class="card-info">
                    <h3>${model.series}</h3>
                    <p class="card-specs">${model.specs}</p>
                    <p class="card-desc">${model.desc}</p>
                    <div class="card-footer">
                        <span class="card-price">от ${formatPrice(model.basePrice)}</span>
                        <button type="button" class="card-btn js-select-model" data-model-id="${model.id}">
                            Конфигурировать
                        </button>
                    </div>
                </div>
            </article>
        `).join("");

        modelSelect.innerHTML = CATALOG_MODELS.map(
            (m) => `<option value="${m.id}">${m.title} (${m.series})</option>`
        ).join("");
        cpuSelect.innerHTML = COMPONENTS.cpu.map(
            (c) => `<option value="${c.id}">${c.name}${c.delta ? ` (+${formatPrice(c.delta)})` : ""}</option>`
        ).join("");
        gpuSelect.innerHTML = COMPONENTS.gpu.map(
            (g) => `<option value="${g.id}">${g.name}${g.delta ? ` (+${formatPrice(g.delta)})` : ""}</option>`
        ).join("");
        ramSelect.innerHTML = COMPONENTS.ram.map(
            (r) => `<option value="${r.id}">${r.name}${r.delta ? ` (+${formatPrice(r.delta)})` : ""}</option>`
        ).join("");
        ssdSelect.innerHTML = COMPONENTS.ssd.map(
            (s) => `<option value="${s.id}">${s.name}${s.delta ? ` (+${formatPrice(s.delta)})` : ""}</option>`
        ).join("");

        const priceEl = document.getElementById("cfgTotalPrice");
        const psuEl = document.getElementById("cfgPsuValue");
        const fpsEl = document.getElementById("cfgFpsValue");
        const summaryEl = document.getElementById("cfgSummaryText");
        const addBtn = document.getElementById("cfgAddToCartBtn");
        const statusEl = document.getElementById("cfgStatusMessage");

        function getCurrentBuild() {
            const model = CATALOG_MODELS.find((m) => m.id === modelSelect.value) || CATALOG_MODELS[0];
            const cpu = findComponent("cpu", cpuSelect.value);
            const gpu = findComponent("gpu", gpuSelect.value);
            const ram = findComponent("ram", ramSelect.value);
            const ssd = findComponent("ssd", ssdSelect.value);

            const totalPrice = model.basePrice + cpu.delta + gpu.delta + ram.delta + ssd.delta;
            const rawWatts = cpu.tdp + gpu.tdp + ram.tdp + ssd.tdp + 140;
            const recommendedPsu = rawWatts > 750 ? "850W 80+ Gold" : rawWatts > 600 ? "750W 80+ Gold" : "650W 80+ Bronze";
            const approxFps = gpu.fpsBase + cpu.fpsBoost + ram.fpsBoost;
            const configId = `${model.id}__${cpu.id}__${gpu.id}__${ram.id}__${ssd.id}`;

            return {
                id: configId,
                name: `${model.title} (${cpu.name.replace(/^AMD |^NVIDIA GeForce /, "")}, ${gpu.name.replace(/^NVIDIA GeForce /, "")})`,
                specs: `${cpu.name} • ${gpu.name} • ${ram.name} • ${ssd.name} • БП ${recommendedPsu}`,
                price: totalPrice,
                image: model.image
            };
        }

        function renderConfigurator() {
            const build = getCurrentBuild();
            const cpu = findComponent("cpu", cpuSelect.value);
            const gpu = findComponent("gpu", gpuSelect.value);
            const ram = findComponent("ram", ramSelect.value);
            const rawWatts = cpu.tdp + gpu.tdp + ram.tdp + 148;
            const recommendedPsu = rawWatts > 750 ? "850W 80+ Gold" : rawWatts > 600 ? "750W 80+ Gold" : "650W 80+ Bronze";
            const approxFps = gpu.fpsBase + cpu.fpsBoost + ram.fpsBoost;

            if (priceEl) priceEl.textContent = formatPrice(build.price);
            if (psuEl) psuEl.textContent = recommendedPsu;
            if (fpsEl) fpsEl.textContent = `~${approxFps} FPS (Full HD / 2K)`;
            if (summaryEl) summaryEl.textContent = build.specs;
        }

        function applyPresetModel(modelId) {
            const model = CATALOG_MODELS.find((m) => m.id === modelId) || CATALOG_MODELS[0];
            modelSelect.value = model.id;
            cpuSelect.value = model.baseCpuId;
            gpuSelect.value = model.baseGpuId;
            ramSelect.value = model.baseRamId;
            ssdSelect.value = model.baseSsdId;
            if (statusEl) statusEl.textContent = "";
            renderConfigurator();
        }

        catalogGrid.addEventListener("click", (e) => {
            const btn = e.target.closest(".js-select-model");
            if (!btn) return;
            applyPresetModel(btn.getAttribute("data-model-id"));
            const cfgSection = document.getElementById("configurator");
            if (cfgSection) {
                cfgSection.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });

        [modelSelect, cpuSelect, gpuSelect, ramSelect, ssdSelect].forEach((el) => {
            el.addEventListener("change", () => {
                if (statusEl) statusEl.textContent = "";
                renderConfigurator();
            });
        });

        if (addBtn) {
            addBtn.addEventListener("click", () => {
                const build = getCurrentBuild();
                addToCart(build);
                if (statusEl) {
                    statusEl.textContent = `Сборка «${build.name}» добавлена в корзину.`;
                }
            });
        }

        applyPresetModel(CATALOG_MODELS[0].id);
    }

    function initCartPage() {
        const container = document.getElementById("cartView");
        if (!container) return;

        const noticeBox = document.getElementById("cartNoticeBox");

        function renderCart() {
            const cart = getCart();
            if (!cart.length) {
                if (noticeBox) noticeBox.textContent = "Список товаров в корзине пуст";
                container.innerHTML = `
                    <div class="cart-card text-center py-5">
                        <div class="cart-icon mb-3">🛒</div>
                        <h3 class="text-white font-weight-bold mb-3">Ваша корзина пока пуста</h3>
                        <p class="text-muted mb-4 mx-auto" style="max-width: 500px;">
                            Перейдите в каталог или конфигуратор на главной странице, чтобы собрать и добавить игровой ПК.
                        </p>
                        <a href="index.html#configurator" class="btn btn-amber btn-lg">Открыть конфигуратор</a>
                    </div>
                `;
                return;
            }

            const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
            const totalSum = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
            if (noticeBox) {
                noticeBox.textContent = `В корзине позиций: ${totalQty} • Итого к оплате: ${formatPrice(totalSum)}`;
            }

            const itemsHtml = cart.map((item) => `
                <div class="cart-item-row">
                    <img src="${item.image || "Images/BASICpc.png"}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-info">
                        <h4 class="text-white font-weight-bold mb-1">${item.name}</h4>
                        <p class="text-muted small mb-2">${item.specs || ""}</p>
                        <span class="cart-item-price">${formatPrice(item.price * item.qty)}</span>
                    </div>
                    <div class="cart-item-controls">
                        <button type="button" class="btn btn-sm btn-outline-light js-qty-dec" data-id="${item.id}">−</button>
                        <span class="cart-qty-value">${item.qty}</span>
                        <button type="button" class="btn btn-sm btn-outline-light js-qty-inc" data-id="${item.id}">+</button>
                        <button type="button" class="btn btn-sm btn-outline-danger ml-2 js-remove-item" data-id="${item.id}">Удалить</button>
                    </div>
                </div>
            `).join("");

            container.innerHTML = `
                <div class="cart-card text-left">
                    ${itemsHtml}
                    <div class="cart-summary-bar mt-4 pt-4">
                        <div>
                            <div class="text-muted small">Итоговая сумма заказа</div>
                            <div class="cart-total-sum">${formatPrice(totalSum)}</div>
                        </div>
                        <div class="d-flex flex-wrap gap-2">
                            <button type="button" id="clearCartBtn" class="btn btn-outline-light mr-2">Очистить</button>
                            <button type="button" id="checkoutBtn" class="btn btn-amber">Оформить заказ</button>
                        </div>
                    </div>
                    <div id="checkoutFeedback" class="mt-3 text-success font-weight-bold"></div>
                </div>
            `;

            container.querySelectorAll(".js-qty-inc").forEach((btn) => {
                btn.addEventListener("click", () => {
                    const id = btn.getAttribute("data-id");
                    const updated = getCart().map((item) =>
                        item.id === id ? { ...item, qty: item.qty + 1 } : item
                    );
                    saveCart(updated);
                    renderCart();
                });
            });

            container.querySelectorAll(".js-qty-dec").forEach((btn) => {
                btn.addEventListener("click", () => {
                    const id = btn.getAttribute("data-id");
                    const updated = getCart()
                        .map((item) => (item.id === id ? { ...item, qty: item.qty - 1 } : item))
                        .filter((item) => item.qty > 0);
                    saveCart(updated);
                    renderCart();
                });
            });

            container.querySelectorAll(".js-remove-item").forEach((btn) => {
                btn.addEventListener("click", () => {
                    const id = btn.getAttribute("data-id");
                    const updated = getCart().filter((item) => item.id !== id);
                    saveCart(updated);
                    renderCart();
                });
            });

            const clearBtn = document.getElementById("clearCartBtn");
            if (clearBtn) {
                clearBtn.addEventListener("click", () => {
                    saveCart([]);
                    renderCart();
                });
            }

            const checkoutBtn = document.getElementById("checkoutBtn");
            if (checkoutBtn) {
                checkoutBtn.addEventListener("click", () => {
                    const currentCart = getCart();
                    if (!currentCart.length) return;
                    const orders = getOrders();
                    const cityCode = localStorage.getItem(STORAGE_KEYS.city) || "astana";
                    orders.unshift({
                        id: `GGPC-${Date.now().toString().slice(-6)}`,
                        date: new Date().toLocaleDateString("ru-RU"),
                        city: CITY_LABELS[cityCode] || "Астана",
                        total: totalSum,
                        items: currentCart
                    });
                    saveOrders(orders);
                    saveCart([]);
                    renderCart();
                    const feedback = document.getElementById("checkoutFeedback");
                    if (feedback) {
                        feedback.textContent = "Заказ оформлен и сохранён в личном кабинете (Профиль).";
                    }
                });
            }
        }

        renderCart();
    }

    function initProfilePage() {
        const ordersContainer = document.getElementById("profileOrdersList");
        if (!ordersContainer) return;

        const orders = getOrders();
        if (!orders.length) {
            return;
        }

        ordersContainer.innerHTML = orders.map((order) => {
            const titles = order.items.map((i) => `${i.name} ×${i.qty}`).join(", ");
            return `
                <div class="order-history-card mb-3">
                    <div class="d-flex justify-content-between align-items-center mb-2 flex-wrap">
                        <strong class="text-white">Заказ №${order.id}</strong>
                        <span class="badge badge-neon">${order.date} • ${order.city}</span>
                    </div>
                    <p class="text-muted small mb-2">${titles}</p>
                    <div class="font-weight-bold" style="color: #00ff66;">${formatPrice(order.total)}</div>
                </div>
            `;
        }).join("");
    }

    document.addEventListener("DOMContentLoaded", () => {
        initCitySelector();
        updateCartBadges();
        initAllTabs();
        initCatalogAndConfigurator();
        initCartPage();
        initProfilePage();
    });
})();