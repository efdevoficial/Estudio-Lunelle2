
/* =========================================
   ESTÚDIO LUNELLE
   MAIN JAVASCRIPT
   VERSION: BETA V1.0.0
========================================= */

"use strict";

// CONFIGURAÇÕES GERAIS
const LUNELLE_CONFIG = {
    version: "BETA V1.0.0",
    cartStorage: "lunelle_cart"
};

window.LUNELLE_CONFIG = LUNELLE_CONFIG;

// ATUALIZAR CONTADOR DO CARRINHO
function updateCartCount() {
    const cartCount = document.getElementById("cartCount");

    if (!cartCount) return;

    let cart = [];

    try {
        cart = JSON.parse(
            localStorage.getItem(LUNELLE_CONFIG.cartStorage)
        ) || [];
    } catch (error) {
        console.error("Erro ao carregar carrinho:", error);
    }

    const quantity = cart.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    );

    cartCount.textContent = quantity;
}

// MENU MOBILE
function initializeMobileMenu() {
    const menuButton = document.getElementById("menuButton");
    const navLinks = document.getElementById("navLinks");

    if (!menuButton || !navLinks) return;

    menuButton.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("active");

        menuButton.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        menuButton.textContent = isOpen ? "✕" : "☰";
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("active");
            menuButton.textContent = "☰";
            menuButton.setAttribute("aria-expanded", "false");
        });
    });

    document.addEventListener("click", event => {
        if (
            !navLinks.contains(event.target) &&
            !menuButton.contains(event.target)
        ) {
            navLinks.classList.remove("active");
            menuButton.textContent = "☰";
            menuButton.setAttribute("aria-expanded", "false");
        }
    });
}

// ANO AUTOMÁTICO DO RODAPÉ
function updateFooterYear() {
    document.querySelectorAll(".footer p").forEach(element => {
        if (element.textContent.includes("Todos os direitos")) {
            element.textContent =
                `© ${new Date().getFullYear()} Estúdio Lunelle. Todos os direitos reservados.`;
        }
    });
}

// EVENTOS GERAIS
document.addEventListener("DOMContentLoaded", () => {
    initializeMobileMenu();
    updateCartCount();
    updateFooterYear();
});

// ATUALIZAÇÃO QUANDO OUTRA ABA ALTERAR O CARRINHO
window.addEventListener("storage", event => {
    if (event.key === LUNELLE_CONFIG.cartStorage) {
        updateCartCount();
    }
});

// PERMITIR ATUALIZAÇÃO POR OUTROS ARQUIVOS
window.updateCartCount = updateCartCount;
