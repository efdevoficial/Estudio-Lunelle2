
/* =========================================
   ESTÚDIO LUNELLE
   CHECKOUT JAVASCRIPT
   VERSION: BETA V1.0.0
========================================= */

"use strict";

// CONFIGURAÇÃO DA LOJA
const CHECKOUT_CONFIG = {
    instagram: "https://www.instagram.com/estudiolunelle_/"
};

// OBTER PEDIDO
function getCheckoutOrder() {
    const directPurchase = localStorage.getItem(
        "lunelle_direct_purchase"
    );

    // Compra individual
    if (directPurchase) {
        try {
            const items = JSON.parse(directPurchase);

            if (Array.isArray(items) && items.length > 0) {
                return items;
            }
        } catch (error) {
            console.error("Erro ao carregar compra individual:", error);
        }
    }

    // Compra pelo carrinho
    return window.LunelleCart
        ? window.LunelleCart.get()
        : [];
}

// GERAR MENSAGEM DO PEDIDO
function generateOrderMessage(order) {
    const formatter = new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

    const total = order.reduce((sum, item) => {
        return sum + item.price * item.quantity;
    }, 0);

    let message = "Olá! 💜 Gostaria de realizar um pedido no Estúdio Lunelle.\n\n";

    message += "🛍️ *MEU PEDIDO:*\n\n";

    order.forEach((item, index) => {
        const subtotal = item.price * item.quantity;

        message += `${index + 1}. ${item.name}\n`;
        message += `   Quantidade: ${item.quantity}\n`;
        message += `   Valor unitário: ${formatter.format(item.price)}\n`;
        message += `   Subtotal: ${formatter.format(subtotal)}\n\n`;
    });

    message += "━━━━━━━━━━━━━━━━━━\n";
    message += `💰 *TOTAL: ${formatter.format(total)}*\n\n`;
    message += "Aguardo o atendimento para confirmar meu pedido.\n";
    message += "Obrigada! 💜";

    return message;
}

// COPIAR PEDIDO
async function copyOrderMessage(message) {
    try {
        await navigator.clipboard.writeText(message);
        return true;
    } catch (error) {
        const textarea = document.createElement("textarea");

        textarea.value = message;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";

        document.body.appendChild(textarea);

        textarea.select();

        const copied = document.execCommand("copy");

        textarea.remove();

        return copied;
    }
}

// ABRIR INSTAGRAM
async function finishOrder() {
    const order = getCheckoutOrder();

    if (!order.length) {
        alert("Seu carrinho está vazio.");
        return;
    }

    const message = generateOrderMessage(order);

    const copied = await copyOrderMessage(message);

    const username = CHECKOUT_CONFIG.instagram
        .replace("@", "")
        .trim();

    if (username === "https://www.instagram.com/estudiolunelle_/" || !username) {
        alert(
            copied
                ? "Seu pedido foi copiado! Configure o Instagram da loja no checkout.js para continuar."
                : "Configure o Instagram da loja no checkout.js para continuar."
        );

        if (copied) {
            console.log("Mensagem do pedido:", message);
        }

        return;
    }

    if (copied) {
        alert("Pedido copiado! Cole a mensagem na conversa do Instagram.");
    } else {
        alert("Não foi possível copiar automaticamente. Você poderá copiar a mensagem pelo console.");
        console.log("Mensagem do pedido:", message);
    }

    // Abrir conversa da loja
    window.location.href = `https://ig.me/m/${encodeURIComponent(username)}`;
}

// INICIALIZAR CHECKOUT
document.addEventListener("DOMContentLoaded", () => {

    const checkoutButton = document.getElementById("checkoutButton");

    if (checkoutButton) {
        checkoutButton.addEventListener("click", finishOrder);
    }

    // Compra individual: abrir checkout automaticamente
    const params = new URLSearchParams(window.location.search);

    if (params.get("checkout") === "1") {
        const order = getCheckoutOrder();

        if (order.length > 0) {
            finishOrder();
        }
    }

});

// DISPONIBILIZAR FUNÇÕES
window.LunelleCheckout = {
    finish: finishOrder,
    generateMessage: generateOrderMessage
};
