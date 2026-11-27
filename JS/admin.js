
/* =========================================
   ESTÚDIO LUNELLE
   ADMINISTRATIVE PANEL
   VERSION: BETA V1.0.0
========================================= */

import { auth, db } from "../firebase/config.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

import {
    collection,
    onSnapshot,
    query,
    orderBy,
    doc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

// CONFIGURAÇÕES
const ADMIN_UID = "s0ryVuzmDGc18zGjeN8eL98xj0s2";

const LOGIN_PAGE = "login.html";

const STATUS_OPTIONS = {
    aguardando_confirmacao: "Pendente",
    em_atendimento: "Em atendimento",
    pago: "Pago",
    concluido: "Concluído"
};

let allOrders = [];
let unsubscribeOrders = null;

const $ = id => document.getElementById(id);

// FORMATAR VALORES
function formatPrice(value) {
    return Number(value || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// PROTEGER HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// FORMATAR DATA
function formatDate(timestamp) {
    if (!timestamp) return "Data não disponível";

    const date = timestamp.toDate
        ? timestamp.toDate()
        : new Date(timestamp);

    if (Number.isNaN(date.getTime())) {
        return "Data não disponível";
    }

    return date.toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short"
    });
}

// ATUALIZAR INDICADORES
function updateStatistics(orders) {
    $("totalOrders").textContent = orders.length;

    $("pendingOrders").textContent = orders.filter(
        order => order.status === "aguardando_confirmacao"
    ).length;

    $("processingOrders").textContent = orders.filter(
        order => order.status === "em_atendimento"
    ).length;

    $("completedOrders").textContent = orders.filter(
        order => order.status === "concluido"
    ).length;
}

// RENDERIZAR PEDIDOS
function renderOrders() {
    const container = $("ordersContainer");
    const filter = $("orderFilter").value;

    const filteredOrders = filter === "todos"
        ? allOrders
        : allOrders.filter(order => order.status === filter);

    if (filteredOrders.length === 0) {
        container.innerHTML = `
            <div class="admin-message">
                Nenhum pedido encontrado nesta categoria.
            </div>
        `;
        return;
    }

    container.innerHTML = filteredOrders.map(order => {
        const products = Array.isArray(order.produtos)
            ? order.produtos
            : [];

        const productHTML = products.map(product => `
            <div class="order-product">
                <span>
                    ${escapeHTML(product.nome)}
                    × ${Number(product.quantidade || 0)}
                </span>

                <strong>
                    ${formatPrice(product.subtotal)}
                </strong>
            </div>
        `).join("");

        const statusOptions = Object.entries(STATUS_OPTIONS)
            .map(([value, label]) => `
                <option
                    value="${value}"
                    ${order.status === value ? "selected" : ""}
                >
                    ${label}
                </option>
            `).join("");

        const statusLabel =
            STATUS_OPTIONS[order.status] || "Status desconhecido";

        return `
            <article class="order-card">

                <div class="order-top">
                    <div>
                        <div class="order-code">
                            ${escapeHTML(order.codigo || order.id)}
                        </div>

                        <div class="order-date">
                            ${formatDate(order.criadoEm)}
                        </div>
                    </div>

                    <span class="order-status">
                        ${escapeHTML(statusLabel)}
                    </span>
                </div>

                <div class="order-info">

                    <div>
                        <span>Cliente</span>
                        <strong>
                            ${escapeHTML(order.clienteNome || "Cliente")}
                        </strong>
                    </div>

                    <div>
                        <span>E-mail</span>
                        <strong>
                            ${escapeHTML(order.clienteEmail || "Não informado")}
                        </strong>
                    </div>

                    <div>
                        <span>Origem</span>
                        <strong>
                            ${escapeHTML(order.origem || "Não informada")}
                        </strong>
                    </div>

                </div>

                <div class="order-products">
                    <h3>Produtos do pedido</h3>

                    ${productHTML || "<p>Nenhum produto informado.</p>"}
                </div>

                <div class="order-bottom">

                    <div class="order-total">
                        ${formatPrice(order.total)}
                    </div>

                    <select
                        class="order-status-select"
                        data-order-id="${escapeHTML(order.id)}"
                        aria-label="Alterar status do pedido"
                    >
                        ${statusOptions}
                    </select>

                </div>

            </article>
        `;
    }).join("");
}

// CARREGAR PEDIDOS EM TEMPO REAL
function listenOrders() {
    const ordersQuery = query(
        collection(db, "pedidos"),
        orderBy("criadoEm", "desc")
    );

    unsubscribeOrders = onSnapshot(
        ordersQuery,
        snapshot => {
            allOrders = snapshot.docs.map(document => ({
                id: document.id,
                ...document.data()
            }));

            updateStatistics(allOrders);
            renderOrders();
        },
        error => {
            console.error("Erro ao carregar pedidos:", error);

            $("ordersContainer").innerHTML = `
                <div class="admin-message">
                    Não foi possível carregar os pedidos.
                    Verifique as regras do Firestore.
                </div>
            `;
        }
    );
}

// ALTERAR STATUS
async function changeOrderStatus(orderId, status) {
    if (!STATUS_OPTIONS[status]) {
        alert("Status inválido.");
        return;
    }

    try {
        await updateDoc(
            doc(db, "pedidos", orderId),
            {
                status,
                atualizadoEm: new Date()
            }
        );

        console.log("Status atualizado:", orderId, status);

    } catch (error) {
        console.error("Erro ao atualizar pedido:", error);

        alert(
            "Não foi possível atualizar o pedido. " +
            "Verifique sua conexão e as regras do Firebase."
        );

        renderOrders();
    }
}

// EVENTOS DO PAINEL
function initializeAdminEvents() {
    $("orderFilter").addEventListener("change", renderOrders);

    $("ordersContainer").addEventListener("change", event => {
        const select = event.target.closest("[data-order-id]");

        if (!select) return;

        changeOrderStatus(
            select.dataset.orderId,
            select.value
        );
    });

    $("adminLogout").addEventListener("click", async () => {
        try {
            if (unsubscribeOrders) {
                unsubscribeOrders();
            }

            await signOut(auth);

            window.location.href = LOGIN_PAGE;

        } catch (error) {
            console.error("Erro ao sair:", error);
            alert("Não foi possível encerrar a sessão.");
        }
    });
}

// VALIDAR ACESSO ADMINISTRATIVO
onAuthStateChanged(auth, user => {
    if (!user) {
        window.location.href = LOGIN_PAGE;
        return;
    }

    if (user.uid !== ADMIN_UID) {
        alert("Você não tem permissão para acessar este painel.");

        signOut(auth).finally(() => {
            window.location.href = LOGIN_PAGE;
        });

        return;
    }

    initializeAdminEvents();
    listenOrders();
});

console.log("Lunelle Admin: BETA V1.0.0 carregado.");
