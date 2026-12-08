/* ДОПОЛНИТЕЛЬНЫЙ СКРИПТ (подключается после app.js) */
(() => {
    "use strict";

    const ORDERS_KEY = "ggpc_orders_v1"; // тот же ключ, что и в app.js

    function readOrders() {
        try {
            return JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
        } catch {
            return [];
        }
    }

    function createEl(tag, className, text) {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (text) el.textContent = text;
        return el;
    }

    /* 1. Мобильное меню */
    function initBurger() {
        const menu = document.querySelector(".hyper-menu");
        const actions = document.querySelector(".header-actions");
        if (!menu || !actions) return;

        const btn = createEl("button", "burger-btn", "☰");
        btn.type = "button";
        btn.setAttribute("aria-label", "Меню");
        actions.appendChild(btn);
        btn.addEventListener("click", () => menu.classList.toggle("open"));
        menu.addEventListener("click", (e) => {
            if (e.target.closest("a")) menu.classList.remove("open");
        });
    }

    /* 2. Кнопка «Наверх» */
    function initToTop() {
        const btn = createEl("button", "to-top", "↑");
        btn.type = "button";
        btn.setAttribute("aria-label", "Наверх");
        document.body.appendChild(btn);
        window.addEventListener("scroll", () => btn.classList.toggle("show", window.scrollY > 600));
        btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    }

    /* 3. Увеличение фото в галерее */
    function initLightbox() {
        document.querySelectorAll(".gallery-img-box img, .client-img-box img").forEach((img) => {
            img.addEventListener("click", () => {
                const modal = createEl("div", "gg-modal");
                const big = createEl("img");
                big.src = img.src;
                big.alt = img.alt;
                modal.appendChild(big);
                modal.addEventListener("click", () => modal.remove());
                document.body.appendChild(modal);
            });
        });
    }

    /* 4. Форма оформления заказа */
    function initCheckoutForm() {
        if (!document.getElementById("cartView")) return;
        let confirmed = false;

        // Перехватываем клик раньше, чем сработает обработчик из app.js
        document.addEventListener("click", (e) => {
            const checkoutBtn = e.target.closest("#checkoutBtn");
            if (!checkoutBtn || confirmed) return;
            e.stopPropagation();
            openForm(checkoutBtn);
        }, true);

        function openForm(checkoutBtn) {
            const modal = createEl("div", "gg-modal");
            modal.innerHTML = `
                <form class="gg-form">
                    <h3>Оформление заказа</h3>
                    <label>Имя
                        <input name="customer" required minlength="2" pattern=".*\\S.*\\S.*">
                    </label>
                    <label>Телефон
                        <input name="phone" type="tel" required placeholder="+7 700 000 00 00"
                               pattern="(\\+7|8)[0-9 \\(\\)\\-]{10,16}">
                    </label>
                    <label>Получение
                        <select name="delivery">
                            <option>Доставка курьером</option>
                            <option>Самовывоз из шоурума</option>
                        </select>
                    </label>
                    <label>Оплата
                        <select name="payment">
                            <option>Банковская карта</option>
                            <option>Наличные</option>
                            <option>Рассрочка / кредит</option>
                        </select>
                    </label>
                    <div class="gg-actions">
                        <button type="button" class="gg-cancel">Отмена</button>
                        <button type="submit" class="gg-submit">Подтвердить</button>
                    </div>
                </form>`;
            document.body.appendChild(modal);

            modal.querySelector(".gg-cancel").addEventListener("click", () => modal.remove());
            modal.querySelector("form").addEventListener("submit", (e) => {
                e.preventDefault();
                const data = Object.fromEntries(new FormData(e.target));
                modal.remove();

                confirmed = true;
                checkoutBtn.click(); // app.js создаёт заказ и очищает корзину
                confirmed = false;

                const orders = readOrders();
                if (!orders.length) return;
                Object.assign(orders[0], data);
                try {
                    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
                } catch {
                    return;
                }
                const notice = document.getElementById("cartNoticeBox");
                if (notice) {
                    notice.textContent = `Заказ №${orders[0].id} оформлен. Он сохранён в разделе «Профиль».`;
                }
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        }
    }

    /* 5. Данные получателя в истории заказов */
    function initOrderDetails() {
        const cards = document.querySelectorAll("#profileOrdersList .order-history-card");
        readOrders().forEach((order, i) => {
            if (!cards[i] || !order.customer) return;
            const info = [order.customer, order.phone, order.delivery, order.payment].join(" • ");
            cards[i].appendChild(createEl("div", "text-muted small mt-1", info));
        });
    }

    /* 6. Подвал на внутренних страницах */
    function initMiniFooter() {
        if (!document.body.classList.contains("bg-dark-page")) return;
        document.body.appendChild(createEl("footer", "mini-footer",
            "© 2026 GGPC-Store. Все права защищены. • +7 (708) 721-71-71 • info@ggpc-store.kz"));
    }

    /* 7. Логотип и значок вкладки */
    function initLogo() {
        document.querySelectorAll(".hyper-logo, .navbar-brand").forEach((link) => {
            const img = createEl("img", "logo-img");
            img.src = "Images/logo.png";
            img.alt = "GGPC-STORE";
            link.replaceChildren(img);
        });
        const icon = createEl("link");
        icon.rel = "icon";
        icon.href = "Images/favicon.png";
        document.head.appendChild(icon);
    }

    document.addEventListener("DOMContentLoaded", () => {
        initLogo();
        initBurger();
        initToTop();
        initLightbox();
        initCheckoutForm();
        initOrderDetails();
        initMiniFooter();
    });
})();
document.addEventListener("DOMContentLoaded", () => {
    const grid = document.querySelector(".partners-grid");
    if (!grid) return;
    const cards = Array.from(grid.children);
    const track = document.createElement("div");
    track.className = "marquee-track";
    for (let i = 0; i < 4; i += 1) {
        cards.forEach((card) => track.appendChild(card.cloneNode(true)));
    }
    grid.replaceChildren(track);
    grid.classList.add("marquee");
});