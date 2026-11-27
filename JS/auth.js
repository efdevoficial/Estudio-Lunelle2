
/* =========================================
   ESTÚDIO LUNELLE
   FIREBASE AUTHENTICATION
   VERSION: BETA V1.0.0
========================================= */

import { db } from "../firebase/config.js";

import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";


import { auth } from "../firebase/config.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup,
    sendPasswordResetEmail,
    onAuthStateChanged,
    updateProfile,
    signOut
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

// CONFIGURAÇÕES
const googleProvider = new GoogleAuthProvider();

const LOGIN_PAGE = "login.html";
const REGISTER_PAGE = "cadastro.html";
const PROFILE_PAGE = "perfil.html";
const ADMIN_UID = "s0ryVuzmDGc18zGjeN8eL98xj0s2";

function getUserDestination(user) {
    return user.uid === ADMIN_UID
        ? "admin.html"
        : PROFILE_PAGE;
}
// ELEMENTOS
const $ = id => document.getElementById(id);

// MENSAGENS
function showMessage(elementId, message, type = "error") {
    const element = $(elementId);

    if (!element) return;

    element.textContent = message;
    element.className = `form-message ${type}`;
}

// TRADUZIR ERROS DO FIREBASE
function getAuthErrorMessage(error) {
    const errors = {
        "auth/invalid-email": "E-mail inválido.",
        "auth/user-not-found": "Conta não encontrada.",
        "auth/wrong-password": "Senha incorreta.",
        "auth/invalid-credential": "E-mail ou senha incorretos.",
        "auth/email-already-in-use": "Este e-mail já está cadastrado.",
        "auth/weak-password": "A senha precisa ter pelo menos 8 caracteres.",
        "auth/popup-closed-by-user": "A janela do Google foi fechada.",
        "auth/popup-blocked": "Permita pop-ups no navegador.",
        "auth/too-many-requests": "Muitas tentativas. Tente novamente mais tarde.",
        "auth/network-request-failed": "Verifique sua conexão com a internet.",
        "auth/unauthorized-domain": "Este domínio não está autorizado no Firebase."
    };

    return errors[error.code] || "Ocorreu um erro. Tente novamente.";
}

// CONTROLAR BOTÕES
function setButtonLoading(button, loading, originalText) {
    if (!button) return;

    button.disabled = loading;
    button.textContent = loading ? "Aguarde..." : originalText;
}

// =========================================
// CADASTRO
// =========================================

async function registerWithEmail(event) {
    event.preventDefault();

    const name = $("name")?.value.trim();
    const email = $("email")?.value.trim();
    const password = $("password")?.value;
    const confirmPassword = $("confirmPassword")?.value;
    const terms = $("acceptTerms");

    const button = event.submitter;

    if (!name || name.length < 2) {
        showMessage("registerMessage", "Informe seu nome.");
        return;
    }

    if (!email || !password) {
        showMessage("registerMessage", "Preencha todos os campos.");
        return;
    }

    if (password.length < 8) {
        showMessage("registerMessage", "A senha deve ter pelo menos 8 caracteres.");
        return;
    }

    if (password !== confirmPassword) {
        showMessage("registerMessage", "As senhas não coincidem.");
        return;
    }

    if (terms && !terms.checked) {
        showMessage("registerMessage", "Aceite os termos para continuar.");
        return;
    }

    setButtonLoading(button, true, "Criar conta");

    try {
        const result = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );

        await updateProfile(result.user, {
            displayName: name
        });

        await saveUserInFirestore(result.user);

        window.location.href = getUserDestination(result.user);

    } catch (error) {
        showMessage(
            "registerMessage",
            getAuthErrorMessage(error)
        );

        setButtonLoading(button, false, "Criar conta");
    }
}

// =========================================
// LOGIN
// =========================================


async function loginWithEmail(event) {
    event.preventDefault();

    const email = $("email")?.value.trim();
    const password = $("password")?.value;

    const button = event.submitter;

    if (!email || !password) {
        showMessage("loginMessage", "Informe seu e-mail e senha.");
        return;
    }

    setButtonLoading(button, true, "Entrar");

    try {
        // Realiza a autenticação e guarda o resultado
        const result = await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        console.log("Login realizado:", result.user.uid);

        // Redireciona conforme o UID
        window.location.href = getUserDestination(result.user);

    } catch (error) {
        console.error("Erro no login:", error);

        showMessage(
            "loginMessage",
            getAuthErrorMessage(error)
        );

        setButtonLoading(button, false, "Entrar");
    }
}


// =========================================
// LOGIN COM GOOGLE
// =========================================

async function loginWithGoogle() {
    try {
        const result = await signInWithPopup(
            auth,
            googleProvider
        );

        await saveUserInFirestore(result.user);

        console.log("Login Google realizado:", result.user.email);

        window.location.href = getUserDestination(result.user);

    } catch (error) {
        const message = getAuthErrorMessage(error);

        showMessage("loginMessage", message);
        showMessage("registerMessage", message);
    }
}

// =========================================
// RECUPERAÇÃO DE SENHA
// =========================================

async function recoverPassword() {
    const email = $("email")?.value.trim();

    if (!email) {
        showMessage(
            "loginMessage",
            "Digite seu e-mail para recuperar a senha."
        );

        return;
    }

    try {
        await sendPasswordResetEmail(auth, email);

        showMessage(
            "loginMessage",
            "Enviamos um link de recuperação para seu e-mail.",
            "success"
        );

    } catch (error) {
        showMessage(
            "loginMessage",
            getAuthErrorMessage(error)
        );
    }
}

// =========================================
// PERFIL DO CLIENTE
// =========================================

function initializeProfile() {
    onAuthStateChanged(auth, user => {

        if (!user) {
            window.location.href = LOGIN_PAGE;
            return;
        }

        const name = user.displayName || "Cliente Lunelle";
        const email = user.email || "";

        if ($("profileName")) {
            $("profileName").textContent = name;
        }

        if ($("profileEmail")) {
            $("profileEmail").textContent = email;
        }

        if ($("profileNameInput")) {
            $("profileNameInput").value = name;
        }

        if ($("profileEmailInput")) {
            $("profileEmailInput").value = email;
        }

        if ($("profilePhoto")) {
            $("profilePhoto").src =
                user.photoURL || "../assets/images/avatar-default.png";
        }
    });
}

// =========================================
// ENCERRAR SESSÃO
// =========================================

async function logout() {
    try {
        await signOut(auth);

        window.location.href = LOGIN_PAGE;

    } catch (error) {
        showMessage(
            "profileMessage",
            "Não foi possível encerrar sua sessão."
        );
    }
}

// =========================================
// INICIALIZAÇÃO
// =========================================

document.addEventListener("DOMContentLoaded", () => {

    const loginForm = $("loginForm");
    const registerForm = $("registerForm");

    if (loginForm) {
        loginForm.addEventListener("submit", loginWithEmail);
    }

    if (registerForm) {
        registerForm.addEventListener("submit", registerWithEmail);
    }

    $("googleLogin")?.addEventListener("click", loginWithGoogle);

    $("googleRegister")?.addEventListener("click", loginWithGoogle);

    $("forgotPassword")?.addEventListener("click", event => {
        event.preventDefault();
        recoverPassword();
    });

    $("logoutButton")?.addEventListener("click", logout);

    if ($("profileName")) {
        initializeProfile();
    }
});

console.log("Estúdio Lunelle: Authentication carregado.");


/* =========================================
   FIRESTORE - REGISTRAR CLIENTE
========================================= */

async function saveUserInFirestore(user) {

    const userRef = doc(db, "usuarios", user.uid);

    const userSnapshot = await getDoc(userRef);

    // Só cria o documento se ainda não existir
    if (!userSnapshot.exists()) {

        await setDoc(userRef, {
            nome: user.displayName || "Cliente Lunelle",
            email: user.email || "",
            foto: user.photoURL || null,
            dataCadastro: serverTimestamp()
        });

        console.log("Cliente registrado no Firestore!");
    }
}
