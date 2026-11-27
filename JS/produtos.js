
/* =========================================
   ESTÚDIO LUNELLE
   FIRESTORE - PRODUCTS
   VERSION: BETA V1.0.0
========================================= */

"use strict";

import { db } from "../firebase/config.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

// =========================================
// CONFIGURAÇÕES
// =========================================

const INSTAGRAM = "https://www.instagram.com/estudiolunelle_/";

let products = [];

const $ = id => document.getElementById(id);

// =========================================
// FORMATAR PREÇO
// =========================================

function formatPrice(price) {
    return Number(price).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// =========================================
// PROTEGER TEXTO HTML
// =========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// =========================================
// NORMALIZAR CATEGORIAS
// =========================================

function normalizeCategory(category) {
    const value = String(category || "").toLowerCase();

    if (value.includes("digital")) return "digital";
    if (value.includes("papelaria")) return "papelaria";
    if (value.includes("personalizado")) return "personalizados";

    return value;
}

// =========================================
// CAMINHO DAS IMAGENS
// =========================================

function getProductImage(product) {
    const image = String(product.image || "");

    if (/^(https?:\/\/|data:)/i.test(image)) {
        return image;
    }

    const cleanPath = image.replace(/^\.?\//, "");

    return window.location.pathname.includes("/pages/")
        ? `../${cleanPath}`
        : `./${cleanPath}`;
}

// =========================================
// BUSCAR PRODUTOS DO FIRESTORE
// =========================================

async function loadProducts() {
    const container = $("featuredProducts") || $("productsGrid");

    try {
        const snapshot = await getDocs(
            collection(db, "produtos")
        );

        products = snapshot.docs
            .map(document => {
                const data = document.data();

                return {
                    id: document.id,
                    name: data.nome || "Produto sem nome",
                    description: data.descricao || "",
                    price: Number(data.preco) || 0,
                    category: normalizeCategory(data.categoria),
                    image: data.imagem || "",
                    badge: data.badge || "",
                    featured: data.destaque === true,
                    active: data.ativo !== false
                };
            })
            .filter(product => product.active);

        // DISPONIBILIZAR PRODUTOS PARA O CARRINHO
        window.LunelleProducts = products;

        console.log(
            `${products.length} produtos carregados do Firestore.`
        );

        renderFeaturedProducts();
        initializeCatalog();
        initializeCategoryLinks();
        renderProductDetails();

    } catch (error) {
        console.error("Erro ao buscar produtos:", error);

        if (container) {
            container.innerHTML = `
                <div class="cart-empty">
                    <h2>Não foi possível carregar os produtos.</h2>
                    <p>Tente novamente mais tarde.</p>
                </div>
            `;
        }
    }
}

// =========================================
// CRIAR CARD DO PRODUTO
// =========================================


function createProductCard(product) {
    const image = escapeHTML(getProductImage(product));

    // Identificar o caminho correto da página de detalhes
    const detailPage = window.location.pathname.includes("/pages/")
        ? "./produto.html"
        : "./pages/produto.html";

    return `
        <article class="product-card">

            <div class="product-image">
                <img
                    src="${image}"
                    alt="${escapeHTML(product.name)}"
                    loading="lazy"
                    onerror="this.onerror=null;this.src='https://placehold.co/600x600/F1E8FF/6D28D9?text=Estudio+Lunelle'"
                >

                ${product.badge ? `
                    <span class="product-badge">
                        ${escapeHTML(product.badge)}
                    </span>
                ` : ""}
            </div>

            <div class="product-info">

                <h3>${escapeHTML(product.name)}</h3>

                <p>${escapeHTML(product.description)}</p>

                <strong class="product-price">
                    ${formatPrice(product.price)}
                </strong>

                <div class="product-actions">

                    <a
                        href="${detailPage}?id=${encodeURIComponent(product.id)}"
                        class="btn btn-outline"
                    >
                        Visualizar
                    </a>

                    <button
                        type="button"
                        class="btn btn-outline"
                        data-add-to-cart="${escapeHTML(product.id)}"
                    >
                        Adicionar ao carrinho
                    </button>

                    <button
                        type="button"
                        class="btn btn-primary"
                        data-add-cart="${escapeHTML(product.id)}"
                    >
                        Comprar
                    </button>

                </div>

            </div>

        </article>
    `;
}


// =========================================
// EXIBIR PRODUTOS
// =========================================

function renderProducts(list, container) {
    if (!container) return;

    if (!list.length) {
        container.innerHTML = `
            <div class="cart-empty">
                <h2>Nenhum produto encontrado.</h2>
                <p>Experimente outra pesquisa ou categoria.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = list
        .map(createProductCard)
        .join("");

    initializeProductButtons(container);
}

// =========================================
// INICIALIZAR BOTÕES DOS PRODUTOS
// =========================================

function initializeProductButtons(container) {

    // ADICIONAR AO CARRINHO
    container.querySelectorAll("[data-add-to-cart]").forEach(button => {

        button.addEventListener("click", () => {

            const productId = button.dataset.addToCart;

            if (!window.LunelleCart) {
                console.error("LunelleCart não foi carregado.");
                alert("Sistema de carrinho indisponível.");
                return;
            }

            const success = window.LunelleCart.add(productId, 1);

            if (success) {
                (window.lunelleToast || alert)("Produto adicionado ao carrinho! 💜");
            }

        });

    });

    // COMPRAR DIRETAMENTE
    container.querySelectorAll("[data-add-cart]").forEach(button => {

        button.addEventListener("click", () => {

            const productId = button.dataset.addCart;

            if (!window.LunelleCart) {
                alert("Sistema de compras indisponível.");
                return;
            }

            window.LunelleCart.buyNow(productId, 1);

        });

    });

}

// =========================================
// PRODUTOS EM DESTAQUE
// =========================================

function renderFeaturedProducts() {
    const container = $("featuredProducts");

    if (!container) return;

    const featured = products.filter(
        product => product.featured
    );

    renderProducts(featured, container);
}

// =========================================
// FILTROS E PESQUISA
// =========================================

function initializeCatalog() {
    const container = $("productsGrid");

    if (!container) return;

    const searchInput = $("searchInput");
    const categoryFilter = $("categoryFilter");
    const sortProducts = $("sortProducts");
    const emptyMessage = $("emptyMessage");

    const params = new URLSearchParams(window.location.search);
    const initialCategory = params.get("categoria");

    if (
        initialCategory &&
        categoryFilter &&
        ["todos", "papelaria", "digital", "personalizados"].includes(initialCategory)
    ) {
        categoryFilter.value = initialCategory;
    }

    function applyFilters() {
        let filtered = [...products];

        const search = searchInput
            ? searchInput.value.toLowerCase().trim()
            : "";

        const category = categoryFilter
            ? categoryFilter.value
            : "todos";

        const order = sortProducts
            ? sortProducts.value
            : "default";

        if (search) {
            filtered = filtered.filter(product =>
                product.name.toLowerCase().includes(search) ||
                product.description.toLowerCase().includes(search)
            );
        }

        if (category !== "todos") {
            filtered = filtered.filter(
                product => product.category === category
            );
        }

        if (order === "price-asc") {
            filtered.sort((a, b) => a.price - b.price);
        }

        if (order === "price-desc") {
            filtered.sort((a, b) => b.price - a.price);
        }

        if (order === "name") {
            filtered.sort((a, b) =>
                a.name.localeCompare(b.name, "pt-BR")
            );
        }

        renderProducts(filtered, container);

        if (emptyMessage) {
            emptyMessage.hidden = filtered.length > 0;
        }
    }

    searchInput?.addEventListener("input", applyFilters);
    categoryFilter?.addEventListener("change", applyFilters);
    sortProducts?.addEventListener("change", applyFilters);

    applyFilters();
}

// =========================================
// CATEGORIAS
// =========================================

function initializeCategoryLinks() {
    document.querySelectorAll(".category-card[data-category]")
        .forEach(card => {

            card.addEventListener("click", () => {

                document.querySelectorAll(".category-card")
                    .forEach(item => item.classList.remove("active"));

                card.classList.add("active");

            });

        });
}

// =========================================
// DETALHES DO PRODUTO
// =========================================

function renderProductDetails() {
    const container = $("productDetail");

    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const productId = params.get("id");

    const product = products.find(
        item => String(item.id) === String(productId)
    );

    if (!product) {
        container.innerHTML = `
            <div class="cart-empty">
                <h2>Produto não encontrado.</h2>
                <p>Este produto pode não estar disponível.</p>
                <a href="produtos.html" class="btn btn-primary">
                    Voltar aos produtos
                </a>
            </div>
        `;
        return;
    }

    const productImage = $("productImage");

    if (productImage) {
        productImage.src = getProductImage(product);
        productImage.alt = product.name;
    }

    document.title = `${product.name} | Estúdio Lunelle`;

    if ($("productName")) {
        $("productName").textContent = product.name;
    }

    if ($("productDescription")) {
        $("productDescription").textContent = product.description;
    }

    if ($("productPrice")) {
        $("productPrice").textContent = formatPrice(product.price);
    }

    if ($("productCategory")) {
        $("productCategory").textContent =
            product.category.toUpperCase();
    }

    const quantityInput = $("productQuantity");

    if (quantityInput) {
        quantityInput.addEventListener("change", () => {
            const quantity = Number(quantityInput.value);

            quantityInput.value = Math.max(
                1,
                Math.min(
                    99,
                    Number.isFinite(quantity) ? Math.floor(quantity) : 1
                )
            );
        });
    }

    const addButton = $("addToCart");
    const buyButton = $("buyNow");

    addButton?.addEventListener("click", () => {
        if (!window.LunelleCart) {
            alert("Sistema de carrinho indisponível.");
            return;
        }

        const quantity = quantityInput
            ? Number(quantityInput.value)
            : 1;

        const success = window.LunelleCart.add(product.id, quantity);

        if (success) {
            (window.lunelleToast || alert)("Produto adicionado ao carrinho! 💜");
        }
    });

    buyButton?.addEventListener("click", () => {
        if (!window.LunelleCart) {
            alert("Sistema de compras indisponível.");
            return;
        }

        const quantity = quantityInput
            ? Number(quantityInput.value)
            : 1;

        window.LunelleCart.buyNow(product.id, quantity);
    });
}

// =========================================
// INICIALIZAÇÃO
// =========================================

document.addEventListener("DOMContentLoaded", () => {
    loadProducts();
});

console.log("Estúdio Lunelle: Firestore Products carregado.");
