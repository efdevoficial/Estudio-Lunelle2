
/* =========================================
   ESTÚDIO LUNELLE
   FIRESTORE - PEDIDOS
   VERSION: BETA V1.0.0
========================================= */

import { db, auth } from "../firebase/config.js";

import {
    addDoc,
    collection,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

const ORDERS_COLLECTION = "pedidos";

async function createOrder(cart) {
    if (!Array.isArray(cart) || cart.length === 0) {
        throw new Error("O carrinho está vazio.");
    }

    const products = cart.map(item => {
        const price = Number(item.price);
        const quantity = Number(item.quantity);

        if (
            !item.id ||
            !item.name ||
            !Number.isFinite(price) ||
            price <= 0 ||
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > 99
        ) {
            throw new Error("Um dos produtos possui dados inválidos.");
        }

        return {
            id: String(item.id),
            nome: String(item.name).slice(0, 150),
            preco: price,
            imagem: String(item.image || "").slice(0, 1000),
            quantidade: quantity,
            subtotal: price * quantity
        };
    });

    const total = products.reduce(
        (sum, item) => sum + item.subtotal,
        0
    );

    const user = auth.currentUser;

    const orderData = {
        codigo: `LUNELLE-${Date.now()}`,
        clienteUid: user ? user.uid : null,
        clienteNome: user?.displayName || "Cliente",
        clienteEmail: user?.email || "",
        produtos: products,
        total,
        status: "aguardando_confirmacao",
        origem: "instagram",
        criadoEm: serverTimestamp()
    };

    const document = await addDoc(
        collection(db, ORDERS_COLLECTION),
        orderData
    );

    console.log("Pedido registrado:", document.id);

    return {
        firestoreId: document.id,
        ...orderData
    };
}

window.LunelleOrders = {
    create: createOrder
};

window.LunelleOrdersReady = Promise.resolve(
    window.LunelleOrders
);

console.log("Lunelle Orders: Firebase conectado.");
