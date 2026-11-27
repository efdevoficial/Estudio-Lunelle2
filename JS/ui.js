/* =========================================
   ESTÚDIO LUNELLE
   UI / INTERATIVIDADE
========================================= */

(() => {
    "use strict";

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- TOAST (substitui alert de sucesso) ---------- */
    let toastBox = null;

    function toast(message, time = 2600) {
        if (!toastBox) {
            toastBox = document.createElement("div");
            toastBox.className = "toast-box";
            toastBox.setAttribute("role", "status");
            toastBox.setAttribute("aria-live", "polite");
            document.body.appendChild(toastBox);
        }

        const item = document.createElement("div");
        item.className = "toast";
        item.textContent = message;
        toastBox.appendChild(item);

        setTimeout(() => {
            item.classList.add("out");
            item.addEventListener("animationend", () => item.remove(), { once: true });
        }, time);
    }

    window.lunelleToast = toast;

    /* ---------- HEADER: sombra ao rolar + botão de topo ---------- */
    const header = document.querySelector(".header");

    const backTop = document.createElement("button");
    backTop.className = "back-top";
    backTop.type = "button";
    backTop.setAttribute("aria-label", "Voltar ao topo");
    backTop.textContent = "↑";
    backTop.addEventListener("click", () =>
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })
    );

    function onScroll() {
        header?.classList.toggle("scrolled", window.scrollY > 8);
        backTop.classList.toggle("show", window.scrollY > 600);
    }

    /* ---------- LINK ATUAL NO MENU ---------- */
    function markCurrentLink() {
        const current = location.pathname.split("/").pop() || "index.html";

        document.querySelectorAll(".nav-links a").forEach(link => {
            const target = link.getAttribute("href").split("#")[0].split("/").pop();

            if (target && target === current && !link.hash) {
                link.classList.add("is-current");
            }
        });
    }

    /* ---------- ANIMAÇÃO AO ROLAR ---------- */
    const REVEAL_SELECTOR = [
        ".hero-text > *",
        ".hero-image",
        ".section-heading",
        ".category-card",
        ".products-header",
        ".product-card",
        ".about-image",
        ".about-text > *",
        ".contact-content > *",
        ".cart-item",
        ".cart-summary",
        ".profile-card"
    ].join(",");

    let observer = null;

    if ("IntersectionObserver" in window && !reduceMotion) {
        observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;

                const el = entry.target;
                observer.unobserve(el);
                el.classList.add("in-view");

                // devolve o controle de transform/hover ao CSS original
                setTimeout(() => {
                    el.removeAttribute("data-reveal");
                    el.classList.remove("in-view");
                    el.style.removeProperty("--d");
                }, 900);
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    }

    function scanReveal(root = document) {
        if (!observer) return;

        const found = root.matches?.(REVEAL_SELECTOR) ? [root] : [];
        found.push(...root.querySelectorAll?.(REVEAL_SELECTOR) || []);

        found.forEach(el => {
            if (el.dataset.revealDone) return;
            el.dataset.revealDone = "1";

            // escalonamento entre irmãos (cards em sequência)
            const index = Array.prototype.indexOf.call(el.parentElement?.children || [], el);
            el.style.setProperty("--d", `${Math.min(index, 6) * 70}ms`);

            el.setAttribute("data-reveal", "");
            observer.observe(el);
        });
    }

    // produtos e itens do carrinho são criados depois pelo JS
    function watchNewContent() {
        if (!observer) return;

        new MutationObserver(mutations => {
            mutations.forEach(m => m.addedNodes.forEach(node => {
                if (node.nodeType === 1) scanReveal(node);
            }));
        }).observe(document.body, { childList: true, subtree: true });
    }

    /* ---------- RIPPLE NOS BOTÕES ---------- */
    document.addEventListener("pointerdown", event => {
        const btn = event.target.closest(".btn");
        if (!btn || reduceMotion) return;

        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const dot = document.createElement("span");

        dot.className = "ripple";
        dot.style.width = dot.style.height = `${size}px`;
        dot.style.left = `${event.clientX - rect.left - size / 2}px`;
        dot.style.top = `${event.clientY - rect.top - size / 2}px`;

        btn.appendChild(dot);
        dot.addEventListener("animationend", () => dot.remove(), { once: true });
    });

    /* ---------- CARRINHO: animação ao adicionar ---------- */
    window.addEventListener("lunelle:cart-updated", () => {
        document.querySelectorAll(".cart-button, .cart-count").forEach(el => {
            el.classList.remove("bump");
            void el.offsetWidth; // reinicia a animação
            el.classList.add("bump");
        });
    });

    /* ---------- INICIAR ---------- */
    document.addEventListener("DOMContentLoaded", () => {
        document.body.appendChild(backTop);
        markCurrentLink();
        scanReveal();
        watchNewContent();
        onScroll();
    });

    window.addEventListener("scroll", onScroll, { passive: true });
})();
