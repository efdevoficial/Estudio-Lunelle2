
/* =========================================
   ESTÚDIO LUNELLE
   CART JAVASCRIPT
   VERSION: BETA V1.1.0
========================================= */

"use strict";

const CART_KEY = "lunelle_cart";
const DIRECT_PURCHASE_KEY = "lunelle_direct_purchase";
const PENDING_ORDER_KEY = "lunelle_pending_order";
const LAST_ORDER_KEY = "lunelle_last_order";

const INSTAGRAM_USER = "estudiolunelle_";

// OBTER CARRINHO
function getCart() {
    try {
        const cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
        return Array.isArray(cart) ? cart : [];
    } catch (error) {
        console.error("Erro ao carregar carrinho:", error);
        return [];
    }
}

// SALVAR CARRINHO
function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));

    window.updateCartCount?.();
    window.dispatchEvent(new CustomEvent("lunelle:cart-updated"));
}

// ADICIONAR PRODUTO
function addToCart(productId, quantity = 1) {
    const products = window.LunelleProducts || [];

    const product = products.find(
        item => String(item.id) === String(productId)
    );

    if (!product) {
        console.error("Produto não encontrado:", productId);
        alert("Produto não encontrado. Tente novamente.");
        return false;
    }

    const cart = getCart();

    const existingItem = cart.find(
        item => String(item.id) === String(product.id)
    );

    const amount = Math.max(
        1,
        Math.min(99, Math.floor(Number(quantity) || 1))
    );

    if (existingItem) {
        existingItem.quantity = Math.min(
            99,
            Number(existingItem.quantity) + amount
        );
    } else {
        cart.push({
            id: String(product.id),
            name: product.name,
            price: Number(product.price),
            image: product.image,
            quantity: amount
        });
    }

    saveCart(cart);
    return true;
}

// ALTERAR QUANTIDADE
function updateQuantity(productId, change) {
    const cart = getCart();

    const item = cart.find(
        product => String(product.id) === String(productId)
    );

    if (!item) return;

    item.quantity += Number(change);

    if (item.quantity <= 0) {
        removeFromCart(productId);
        return;
    }

    item.quantity = Math.min(99, item.quantity);

    saveCart(cart);
    renderCart();
}

// REMOVER PRODUTO
function removeFromCart(productId) {
    const cart = getCart().filter(
        item => String(item.id) !== String(productId)
    );

    saveCart(cart);
    renderCart();
}

// LIMPAR CARRINHO
function clearCart() {
    localStorage.removeItem(CART_KEY);
    localStorage.removeItem(DIRECT_PURCHASE_KEY);

    saveCart([]);
    renderCart();
}

// FORMATAR PREÇOS
function formatCartPrice(price) {
    return Number(price).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// PROTEGER TEXTO HTML
function escapeCartHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// CAMINHO DAS IMAGENS
function getCartImage(image) {
    const placeholder =
        "https://placehold.co/300x300/F1E8FF/6D28D9?text=Lunelle";

    if (!image) return placeholder;

    if (/^(https?:\/\/|data:)/i.test(image)) {
        return image;
    }

    const cleanImage = image.replace(/^\.?\//, "");

    return window.location.pathname.includes("/pages/")
        ? `../${cleanImage}`
        : `./${cleanImage}`;
}

// CALCULAR TOTAL
function calculateCartTotal(cart = getCart()) {
    return cart.reduce((total, item) => {
        return total + (
            Number(item.price) * Number(item.quantity)
        );
    }, 0);
}

// RENDERIZAR CARRINHO
function renderCart() {
    const cartItems = document.getElementById("cartItems");
    const cartEmpty = document.getElementById("cartEmpty");

    if (!cartItems) return;

    const cart = getCart();

    if (cart.length === 0) {
        cartItems.innerHTML = "";

        if (cartEmpty) {
            cartEmpty.hidden = false;
        }

        updateCartSummary([]);
        return;
    }

    if (cartEmpty) {
        cartEmpty.hidden = true;
    }

    cartItems.innerHTML = cart.map(item => `
        <article class="cart-item">

            <div class="cart-item-image">
                <img
                    src="${escapeCartHTML(getCartImage(item.image))}"
                    alt="${escapeCartHTML(item.name)}"
                    onerror="this.onerror=null;this.src='https://placehold.co/300x300/F1E8FF/6D28D9?text=Lunelle'"
                >
            </div>

            <div class="cart-item-info">

                <h3>${escapeCartHTML(item.name)}</h3>

                <p>
                    ${formatCartPrice(item.price)} por unidade
                </p>

                <strong class="cart-item-price">
                    ${formatCartPrice(item.price * item.quantity)}
                </strong>

                <div class="cart-item-controls">

                    <button
                        type="button"
                        data-action="decrease"
                        data-id="${escapeCartHTML(item.id)}"
                        aria-label="Diminuir quantidade"
                    >−</button>

                    <span>${item.quantity}</span>

                    <button
                        type="button"
                        data-action="increase"
                        data-id="${escapeCartHTML(item.id)}"
                        aria-label="Aumentar quantidade"
                    >+</button>

                </div>

            </div>

            <button
                type="button"
                class="remove-item"
                data-action="remove"
                data-id="${escapeCartHTML(item.id)}"
            >
                Remover
            </button>

        </article>
    `).join("");

    updateCartSummary(cart);
}

// ATUALIZAR RESUMO
function updateCartSummary(cart) {
    const quantityElement = document.getElementById("cartQuantity");
    const subtotalElement = document.getElementById("cartSubtotal");
    const totalElement = document.getElementById("cartTotal");
    const checkoutButton = document.getElementById("checkoutButton");

    const quantity = cart.reduce(
        (total, item) => total + Number(item.quantity),
        0
    );

    const total = calculateCartTotal(cart);

    if (quantityElement) {
        quantityElement.textContent = quantity;
    }

    if (subtotalElement) {
        subtotalElement.textContent = formatCartPrice(total);
    }

    if (totalElement) {
        totalElement.textContent = formatCartPrice(total);
    }

    if (checkoutButton) {
        checkoutButton.disabled = cart.length === 0;
    }
}

// GERAR MENSAGEM DO INSTAGRAM
function generateInstagramMessage(cart) {
    let message =
        "Olá! 💜 Gostaria de fazer um pedido no Estúdio Lunelle!\n\n";

    message += "🛍️ MEU PEDIDO:\n\n";

    cart.forEach((item, index) => {
        const subtotal = Number(item.price) * Number(item.quantity);

        message += `${index + 1}. ${item.name}\n`;
        message += `Quantidade: ${item.quantity}\n`;
        message += `Valor unitário: ${formatCartPrice(item.price)}\n`;
        message += `Subtotal: ${formatCartPrice(subtotal)}\n\n`;
    });

    message += `💰 TOTAL: ${formatCartPrice(calculateCartTotal(cart))}\n\n`;

    message +=
        "Gostaria de confirmar a disponibilidade e finalizar meu pedido. Obrigado(a)! 💜";

    return message;
}

// SALVAR PEDIDO PENDENTE

function savePendingOrder(cart, firestoreId) {
    const order = {
        id: `LUNELLE-${Date.now()}`,
        firestoreId,
        products: cart,
        total: calculateCartTotal(cart),
        date: new Date().toISOString(),
        status: "aguardando_confirmacao"
    };

    localStorage.setItem(
        PENDING_ORDER_KEY,
        JSON.stringify(order)
    );

    return order;
}


// ATUALIZAR BOTÃO DE CONFIRMAÇÃO
function updateConfirmationButton() {
    const confirmButton = document.getElementById(
        "confirmOrderButton"
    );

    if (!confirmButton) return;

    const pendingOrder = localStorage.getItem(PENDING_ORDER_KEY);

    confirmButton.hidden = !pendingOrder;
}

// FINALIZAR PELO INSTAGRAM

async function checkoutInstagram(cart) {
    if (!cart || cart.length === 0) {
        alert("Seu carrinho está vazio.");
        return;
    }

    // Abre uma janela durante o clique para evitar bloqueio
    const instagramWindow = window.open("about:blank", "_blank");

    try {
        // Aguarda o módulo do Firebase
        await window.LunelleOrdersReady;

        if (!window.LunelleOrders) {
            throw new Error("Serviço de pedidos indisponível.");
        }

        // Registra o pedido no Firestore
        const savedOrder = await window.LunelleOrders.create(cart);

        // Salva também localmente para a confirmação do cliente
        savePendingOrder(cart, savedOrder.firestoreId);

        updateConfirmationButton();

        // Prepara a mensagem do Instagram
        const message = generateInstagramMessage(cart);

        if (instagramWindow) {
            instagramWindow.location.href =
                `https://ig.me/m/${INSTAGRAM_USER}`;
        }

        try {
            await navigator.clipboard.writeText(message);

            alert(
                "Pedido registrado com sucesso! 💜\n\n" +
                "A mensagem foi copiada. Cole no Direct do Instagram e envie."
            );

        } catch (error) {
            window.prompt(
                "Seu pedido foi registrado! Copie a mensagem e envie pelo Instagram:",
                message
            );
        }

    } catch (error) {
        console.error("Erro ao registrar pedido:", error);

        if (instagramWindow) {
            instagramWindow.close();
        }

        alert(
            "Não foi possível registrar seu pedido no momento.\n\n" +
            "Verifique sua conexão e tente novamente."
        );
    }
}


// FINALIZAR CARRINHO
function checkoutCart() {
    const cart = getCart();

    if (!cart.length) {
        alert("Seu carrinho está vazio!");
        return;
    }

    checkoutInstagram(cart);
}

// COMPRA INDIVIDUAL
function buyNow(productId, quantity = 1) {
    const products = window.LunelleProducts || [];

    const product = products.find(
        item => String(item.id) === String(productId)
    );

    if (!product) {
        alert("Produto não encontrado. Tente novamente.");
        return;
    }

    const amount = Math.max(
        1,
        Math.min(99, Math.floor(Number(quantity) || 1))
    );

    const directPurchase = [{
        id: String(product.id),
        name: product.name,
        price: Number(product.price),
        image: product.image,
        quantity: amount
    }];

    localStorage.setItem(
        DIRECT_PURCHASE_KEY,
        JSON.stringify(directPurchase)
    );

    checkoutInstagram(directPurchase);
}

// CONFIRMAR ENVIO DO PEDIDO
function confirmCustomerOrder() {
    const pendingOrder = localStorage.getItem(PENDING_ORDER_KEY);

    if (!pendingOrder) {
        alert("Nenhum pedido pendente encontrado.");
        updateConfirmationButton();
        return;
    }

    let order;

    try {
        order = JSON.parse(pendingOrder);
    } catch (error) {
        alert("Não foi possível recuperar seu pedido.");
        return;
    }

    const confirmation = confirm(
        "Você já enviou sua mensagem pelo Instagram?\n\n" +
        "Ao confirmar, seu carrinho será limpo."
    );

    if (!confirmation) return;

    // Registrar a confirmação declarada pelo cliente
    order.status = "confirmado_pelo_cliente";
    order.customerConfirmedAt = new Date().toISOString();

    localStorage.setItem(
        LAST_ORDER_KEY,
        JSON.stringify(order)
    );

    // Remover pedido pendente e limpar carrinho
    localStorage.removeItem(PENDING_ORDER_KEY);

    clearCart();

    updateConfirmationButton();

    alert(
        "Pedido confirmado! 💜\n\n" +
        "Obrigado por escolher o Estúdio Lunelle!"
    );

    window.location.reload();
}

// INICIALIZAR CONFIRMAÇÃO
function initializeOrderConfirmation() {
    const confirmButton = document.getElementById(
        "confirmOrderButton"
    );

    if (!confirmButton) return;

    confirmButton.addEventListener(
        "click",
        confirmCustomerOrder
    );

    updateConfirmationButton();
}

// EVENTOS DOS BOTÕES
function initializeCartEvents() {
    const cartItems = document.getElementById("cartItems");

    cartItems?.addEventListener("click", event => {
        const button = event.target.closest("[data-action]");

        if (!button) return;

        const id = button.dataset.id;
        const action = button.dataset.action;

        if (action === "increase") {
            updateQuantity(id, 1);
        }

        if (action === "decrease") {
            updateQuantity(id, -1);
        }

        if (action === "remove") {
            removeFromCart(id);
        }
    });

    const checkoutButton = document.getElementById("checkoutButton");

    checkoutButton?.addEventListener("click", checkoutCart);

    initializeOrderConfirmation();
}

// DISPONIBILIZAR FUNÇÕES
window.LunelleCart = {
    get: getCart,
    add: addToCart,
    remove: removeFromCart,
    update: updateQuantity,
    clear: clearCart,
    total: calculateCartTotal,
    render: renderCart,
    buyNow: buyNow,
    checkout: checkoutCart
};

// INICIALIZAÇÃO
document.addEventListener("DOMContentLoaded", () => {
    initializeCartEvents();
    renderCart();
    updateConfirmationButton();
});

console.log("Lunelle Cart: BETA V1.1.0 carregado.");
