# 💜 Estúdio Lunelle

Loja virtual de **papelaria criativa e personalizados digitais**. O cliente navega pelo catálogo, monta o carrinho, finaliza o pedido pelo Instagram da loja e acompanha tudo em uma área própria. A dona da loja gerencia os pedidos em um painel administrativo.

> **Status:** BETA v1.0.0 · Instagram: [@estudiolunelle_](https://www.instagram.com/estudiolunelle_/)

<!-- Dica: adicione prints do site em /assets/screenshots e descomente as linhas abaixo
![Página inicial](assets/screenshots/home.png)
![Versão mobile](assets/screenshots/mobile.png)
-->

## ✨ Funcionalidades

**Para o cliente**
- Página inicial com destaques, categorias, seção "Sobre nós" e contato
- Catálogo com busca, filtro por categoria e ordenação
- Página de detalhes de cada produto
- Carrinho salvo no navegador, com contador no cabeçalho
- Finalização do pedido com mensagem pronta para o Instagram
- Cadastro e login com e-mail/senha ou Google, recuperação de senha e área do cliente
- Layout responsivo, com ícones de conta e carrinho sempre visíveis no celular

**Para a loja**
- Painel administrativo com pedidos em tempo real
- Estatísticas e filtro por status: pendente, em atendimento, pago e concluído
- Produtos controlados pelo Firestore (ativar/desativar, destaque e selo)

**Interface**
- Animações ao rolar, efeito de clique nos botões e aviso (toast) ao adicionar ao carrinho
- Botão de voltar ao topo e cabeçalho que ganha sombra ao rolar
- Respeita a preferência de "reduzir movimento" do sistema

## 🛠️ Tecnologias

- HTML5, CSS3 e JavaScript puro (ES Modules), sem build e sem framework
- [Firebase](https://firebase.google.com/) Authentication e Cloud Firestore
- Fontes Google: DM Sans e Playfair Display

## 📁 Estrutura

```
Estudio-Lunelle/
├── index.html            # Página inicial
├── pages/
│   ├── produtos.html     # Catálogo
│   ├── produto.html      # Detalhes do produto
│   ├── carrinho.html     # Carrinho e finalização
│   ├── login.html        # Entrar
│   ├── cadastro.html     # Criar conta
│   ├── perfil.html       # Área do cliente
│   └── admin.html        # Painel administrativo
├── CSS/
│   ├── style.css         # Estilos base
│   ├── produtos.css      # Catálogo, produto e carrinho
│   ├── auth.css          # Login, cadastro e perfil
│   ├── responsivo.css    # Media queries
│   └── interativo.css    # Animações e header mobile
├── JS/
│   ├── main.js           # Menu mobile e contador do carrinho
│   ├── ui.js             # Animações, toast e microinterações
│   ├── produtos.js       # Leitura dos produtos no Firestore
│   ├── carrinho.js       # Lógica do carrinho
│   ├── checkout.js       # Finalização do pedido
│   ├── pedidos.js        # Criação de pedidos no Firestore
│   ├── auth.js           # Autenticação
│   └── admin.js          # Painel administrativo
├── firebase/config.js    # Inicialização do Firebase
└── assets/               # Logo, imagens e ícones
```

## 🚀 Como rodar localmente

Como o projeto usa ES Modules, ele precisa ser aberto por um servidor local (abrir o `index.html` direto no navegador não funciona).

```bash
git clone https://github.com/SEU-USUARIO/Estudio-Lunelle.git
cd Estudio-Lunelle

# opção 1: Python
python3 -m http.server 5500

# opção 2: extensão Live Server do VS Code
```

Depois acesse `http://localhost:5500`.

## 🔥 Configuração do Firebase

1. Crie um projeto no [console do Firebase](https://console.firebase.google.com/).
2. Ative **Authentication** (e-mail/senha e Google) e o **Cloud Firestore**.
3. Copie as credenciais do app web para `firebase/config.js`.
4. Em **Authentication → Settings → Authorized domains**, adicione o domínio onde o site ficará publicado.
5. Defina em `JS/auth.js` e `JS/admin.js` o `ADMIN_UID` da conta administradora.

### Coleções do Firestore

**`produtos`**

| Campo       | Tipo    | Descrição                                          |
|-------------|---------|----------------------------------------------------|
| `nome`      | string  | Nome do produto                                    |
| `descricao` | string  | Descrição                                          |
| `preco`     | number  | Preço em reais                                     |
| `categoria` | string  | `papelaria`, `digital` ou `personalizados`         |
| `imagem`    | string  | Caminho ou URL da imagem                           |
| `badge`     | string  | Selo opcional (ex.: "Novo")                        |
| `destaque`  | boolean | Aparece em "Nossos destaques" na página inicial    |
| `ativo`     | boolean | `false` esconde o produto da loja                  |

**`pedidos`**: criada automaticamente na finalização. O status segue o fluxo `aguardando_confirmacao` → `em_atendimento` → `pago` → `concluido`.

## 🔒 Segurança

As chaves do Firebase para web são públicas por natureza, e quem protege os dados são as **regras do Firestore**. A checagem do `ADMIN_UID` no JavaScript só controla a tela, então configure regras no Firebase que:

- permitam leitura pública apenas da coleção `produtos`;
- permitam escrita em `produtos` e alteração de status em `pedidos` somente para o UID do administrador;
- permitam que cada cliente leia apenas os próprios pedidos.

## 🌐 Publicação

Por ser um site estático, pode ser hospedado de graça em **GitHub Pages**, **Netlify**, **Vercel** ou **Firebase Hosting**. Todos os caminhos são relativos, então funcionam inclusive em subpastas (como `usuario.github.io/Estudio-Lunelle`).

## 🗺️ Próximos passos

- [ ] Barra de navegação fixa no celular
- [ ] Trocar os `alert()` do checkout por avisos (toast)
- [ ] Cadastro e edição de produtos pelo painel administrativo
- [ ] Pagamento online

## 👩‍💻 Créditos

Desenvolvido por **EFDev** para o Estúdio Lunelle.

© 2026 Estúdio Lunelle. Todos os direitos reservados.