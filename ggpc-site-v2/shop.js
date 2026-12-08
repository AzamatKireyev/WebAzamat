/* ФУНКЦИИ МАГАЗИНА (подключается после app.js и extra.js) */
(() => {
    "use strict";

    // Характеристики базовых комплектаций
    const MODELS = {
        "basic-rtx4060": {
            "Процессор": "AMD Ryzen 5 7500F",
            "Видеокарта": "RTX 4060 8GB",
            "Память": "32 ГБ DDR5",
            "Накопитель": "1 ТБ NVMe SSD",
            "Назначение": "Full HD / 2K, киберспорт"
        },
        "elite-rtx4070s": {
            "Процессор": "AMD Ryzen 7 7800X3D",
            "Видеокарта": "RTX 4070 Super 12GB",
            "Память": "32 ГБ DDR5",
            "Накопитель": "2 ТБ NVMe SSD",
            "Назначение": "2K / 4K, игры и стриминг"
        },
        "custom-concept": {
            "Процессор": "AMD Ryzen 9 9950X",
            "Видеокарта": "RTX 4080 Super 16GB",
            "Память": "64 ГБ DDR5",
            "Накопитель": "2 ТБ NVMe SSD",
            "Назначение": "4K, кастомная сборка на заказ"
        }
    };

    function load(key, fallback) {
        try {
            return JSON.parse(localStorage.getItem(key)) || fallback;
        } catch {
            return fallback;
        }
    }

    function save(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {
            // хранилище недоступно
        }
    }

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        return node;
    }

    // Всплывающее окно: закрывается крестиком «Закрыть» или кликом по фону
    function openModal(html) {
        const modal = el("div", "gg-modal");
        modal.innerHTML = html;
        modal.addEventListener("click", (e) => {
            if (e.target === modal || e.target.closest(".gg-cancel")) modal.remove();
        });
        document.body.appendChild(modal);
        return modal;
    }

    const PHONE_FIELD = `
        <label>Телефон
            <input name="phone" type="tel" required placeholder="+7 700 000 00 00"
                   pattern="(\\+7|8)[0-9 \\(\\)\\-]{10,16}">
        </label>`;

    const NAME_FIELD = `
        <label>Имя
            <input name="name" required minlength="2">
        </label>`;

    // Данные карточки берём прямо со страницы
    function cardInfo(card) {
        return {
            id: card.querySelector(".js-select-model").dataset.modelId,
            title: card.querySelector("h3").textContent,
            price: card.querySelector(".card-price").textContent,
            status: card.querySelector(".card-badge").textContent,
            image: card.querySelector("img").getAttribute("src")
        };
    }

    /* 1. Окно «Подробнее» с отзывами */
    function openDetails(card) {
        const info = cardInfo(card);
        const rows = Object.entries(MODELS[info.id])
            .map(([name, value]) => `<tr><th>${name}</th><td>${value}</td></tr>`)
            .join("");

        const modal = openModal(`
            <div class="gg-form shop-box">
                <h3>GGPC ${info.title}</h3>
                <img src="${info.image}" alt="${info.title}">
                <table class="shop-table">${rows}<tr><th>Цена</th><td>${info.price}</td></tr></table>
                <h5>Отзывы</h5>
                <div class="shop-reviews mb-3"></div>
                <form>
                    ${NAME_FIELD}
                    <label>Оценка
                        <select name="stars">
                            <option value="5">★★★★★</option>
                            <option value="4">★★★★</option>
                            <option value="3">★★★</option>
                            <option value="2">★★</option>
                            <option value="1">★</option>
                        </select>
                    </label>
                    <label>Отзыв
                        <textarea name="text" rows="2" required></textarea>
                    </label>
                    <div class="gg-actions">
                        <button type="button" class="gg-cancel">Закрыть</button>
                        <button type="submit" class="gg-submit">Отправить отзыв</button>
                    </div>
                </form>
            </div>`);

        const list = modal.querySelector(".shop-reviews");
        function showReviews() {
            const reviews = load("ggpc_reviews", {})[info.id] || [];
            list.replaceChildren(...reviews.map((r) =>
                el("div", "shop-review", `${"★".repeat(r.stars)} ${r.name}: ${r.text}`)));
            if (!reviews.length) list.textContent = "Отзывов пока нет.";
        }

        modal.querySelector("form").addEventListener("submit", (e) => {
            e.preventDefault();
            const all = load("ggpc_reviews", {});
            const review = Object.fromEntries(new FormData(e.target));
            review.stars = Number(review.stars);
            all[info.id] = [...(all[info.id] || []), review];
            save("ggpc_reviews", all);
            e.target.reset();
            showReviews();
        });
        showReviews();
    }

    /* 2. Сравнение моделей */
    function openCompare(cards) {
        const items = cards.map(cardInfo);
        const row = (name, values) =>
            `<tr><th>${name}</th>${values.map((v) => `<td>${v}</td>`).join("")}</tr>`;
        const specs = Object.keys(MODELS[items[0].id])
            .map((name) => row(name, items.map((i) => MODELS[i.id][name])))
            .join("");

        openModal(`
            <div class="gg-form shop-box">
                <h3>Сравнение моделей</h3>
                <div class="shop-scroll">
                    <table class="shop-table">
                        ${row("Модель", items.map((i) => i.title))}
                        ${specs}
                        ${row("Наличие", items.map((i) => i.status))}
                        ${row("Цена", items.map((i) => i.price))}
                    </table>
                </div>
                <div class="gg-actions"><button type="button" class="gg-cancel">Закрыть</button></div>
            </div>`);
    }

    /* 3. Поиск, фильтр и сортировка каталога */
    function initCatalog() {
        const grid = document.getElementById("catalogGrid");
        if (!grid) return;
        const cards = Array.from(grid.querySelectorAll(".catalog-card"));
        if (!cards.length) return;

        const panel = el("div", "shop-filters");
        panel.innerHTML = `
            <input type="search" class="cfg-select" placeholder="Поиск: RTX 4070, Ryzen 9...">
            <select class="cfg-select js-status" aria-label="Наличие">
                <option value="">Все модели</option>
                <option value="в наличии">В наличии</option>
                <option value="на заказ">На заказ</option>
            </select>
            <select class="cfg-select js-sort" aria-label="Сортировка">
                <option value="1">Сначала дешевле</option>
                <option value="-1">Сначала дороже</option>
            </select>
            <button type="button" class="card-btn">Сравнить модели</button>`;
        grid.before(panel);
        const empty = el("p", "shop-empty", "Ничего не найдено.");
        grid.after(empty);

        const search = panel.querySelector("input");
        const status = panel.querySelector(".js-status");
        const sort = panel.querySelector(".js-sort");
        const priceOf = (card) => Number(cardInfo(card).price.replace(/\D/g, ""));

        function apply() {
            const query = search.value.trim().toLowerCase();
            let found = 0;
            cards.forEach((card) => {
                const info = cardInfo(card);
                const text = [info.title, ...Object.values(MODELS[info.id])].join(" ").toLowerCase();
                const visible = text.includes(query) && (!status.value || info.status === status.value);
                card.style.display = visible ? "" : "none";
                if (visible) found += 1;
            });
            empty.hidden = found > 0;
            [...cards]
                .sort((a, b) => (priceOf(a) - priceOf(b)) * Number(sort.value))
                .forEach((card) => grid.appendChild(card));
        }

        search.addEventListener("input", apply);
        status.addEventListener("change", apply);
        sort.addEventListener("change", apply);
        panel.querySelector("button").addEventListener("click", () => openCompare(cards));

        cards.forEach((card) => {
            const more = el("button", "card-btn card-more", "Подробнее и отзывы");
            more.type = "button";
            more.addEventListener("click", () => openDetails(card));
            card.querySelector(".card-info").appendChild(more);
        });
        apply();
    }

    /* 4. Расчёт рассрочки под конфигуратором */
    function initInstallment() {
        const price = document.getElementById("cfgTotalPrice");
        const summary = document.querySelector(".configurator-summary");
        if (!price || !summary) return;

        const box = el("div", "installment");
        box.innerHTML = `
            <label for="months">Рассрочка без переплаты (расчёт ориентировочный)</label>
            <select id="months" class="cfg-select">
                <option value="3">3 месяца</option>
                <option value="6">6 месяцев</option>
                <option value="12" selected>12 месяцев</option>
                <option value="24">24 месяца</option>
            </select>
            <div>Платёж в месяц: <strong></strong></div>`;
        summary.appendChild(box);

        const months = box.querySelector("select");
        function calc() {
            const total = Number(price.textContent.replace(/\D/g, ""));
            const monthly = Math.ceil(total / Number(months.value));
            box.querySelector("strong").textContent = `${monthly.toLocaleString("ru-RU")} ₸`;
        }
        months.addEventListener("change", calc);
        // пересчитываем, когда app.js меняет цену
        new MutationObserver(calc).observe(price, { childList: true });
        calc();
    }

    /* 5. Заказ звонка */
    function initCallback() {
        if (!document.getElementById("catalogGrid")) return;
        const btn = el("button", "call-btn", "📞 Заказать звонок");
        btn.type = "button";
        document.body.appendChild(btn);

        btn.addEventListener("click", () => {
            const modal = openModal(`
                <form class="gg-form">
                    <h3>Заказать звонок</h3>
                    ${NAME_FIELD}${PHONE_FIELD}
                    <div class="gg-actions">
                        <button type="button" class="gg-cancel">Закрыть</button>
                        <button type="submit" class="gg-submit">Отправить</button>
                    </div>
                </form>`);
            const form = modal.querySelector("form");
            form.addEventListener("submit", (e) => {
                e.preventDefault();
                save("ggpc_calls", [...load("ggpc_calls", []), Object.fromEntries(new FormData(form))]);
                form.replaceChildren(
                    el("h3", "", "Заявка принята"),
                    el("p", "", "Демо-версия: заявка сохранена в браузере."),
                    el("button", "gg-cancel card-btn", "Закрыть"));
            });
        });
    }

    /* 6. Простая регистрация в профиле (без пароля, данные хранятся в браузере) */
    function initAccount() {
        const card = document.querySelector(".avatar-box")?.closest(".profile-card");
        if (!card) return;

        const user = load("ggpc_user", null);
        if (user) {
            card.querySelector("h3").textContent = user.name;
            card.querySelector(".avatar-circle").textContent =
                user.name.split(/\s+/).map((word) => word[0]).join("").slice(0, 2).toUpperCase();
            const values = card.querySelectorAll(".info-value");
            values[0].textContent = user.email;
            values[1].textContent = user.phone;
        }

        const actions = el("div", "account-actions");
        const edit = el("button", "btn btn-amber", user ? "Изменить" : "Регистрация");
        actions.appendChild(edit);
        if (user) {
            const exit = el("button", "btn btn-outline-light", "Выйти");
            exit.addEventListener("click", () => {
                localStorage.removeItem("ggpc_user");
                location.reload();
            });
            actions.appendChild(exit);
        }
        card.appendChild(actions);

        edit.addEventListener("click", () => {
            const modal = openModal(`
                <form class="gg-form">
                    <h3>Ваши данные</h3>
                    ${NAME_FIELD}
                    <label>Email<input name="email" type="email" required></label>
                    ${PHONE_FIELD}
                    <div class="gg-actions">
                        <button type="button" class="gg-cancel">Закрыть</button>
                        <button type="submit" class="gg-submit">Сохранить</button>
                    </div>
                </form>`);
            const form = modal.querySelector("form");
            if (user) {
                ["name", "email", "phone"].forEach((key) => { form.elements[key].value = user[key]; });
            }
            form.addEventListener("submit", (e) => {
                e.preventDefault();
                const data = Object.fromEntries(new FormData(form));
                data.name = data.name.trim();
                if (!data.name) return;
                save("ggpc_user", data);
                location.reload();
            });
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        initCatalog();
        initInstallment();
        initCallback();
        initAccount();
    });
})();
