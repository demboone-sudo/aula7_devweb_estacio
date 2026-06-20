# 🧁 Maestrinis Store & Admin Dashboard

Um ecossistema web transacional completo para e-commerce de confeitaria, composto por uma interface pública de vendas (Front-end), uma lógica robusta de carrinho/checkout com validação assíncrona, e um painel de controle interno (Backoffice) integrado a um banco de dados NoSQL em tempo real.

---

## 📐 Arquitetura do Sistema e Fluxo de Dados

O projeto foi estruturado seguindo o modelo de desacoplamento entre a experiência do cliente e as operações de tomada de decisão do negócio (Backoffice).

[Cliente: index.html] ──(Adiciona ao Carrinho)──> [Memória Local (Array)]
│
(Finalizar e Pagar)
│
[Validação de Estoque Mínimo]
│
(Aprovação da Transação)
│
▼
[Painel Admin: admin.html] <──(onSnapshot)─── [Firebase Firestore (NoSQL)]

1. **Front-end da Loja (`index.html`)**: Interface onde o usuário navega pelos produtos, adiciona itens ao carrinho de compras e seleciona a forma de pagamento (PIX ou Cartão).
2. **Camada Transacional (`js/main.js`)**: Gerencia o estado do carrinho localmente. Antes de efetivar a transação, realiza uma verificação assíncrona para garantir a integridade dos dados e, após a aprovação do pagamento, realiza o decremento atômico no banco de dados.
3. **Banco de Dados (`Cloud Firestore`)**: Armazenamento NoSQL em nuvem escalável que centraliza o estado do inventário.
4. **Dashboard Admin (`admin.html` & `js/admin.js`)**: Painel gerencial reativo que monitora o banco de dados. Utiliza conexões persistentes para atualizar as métricas visuais sem a necessidade de requisições repetidas (_Polling_) ou atualização de página (_F5_).

---

## 🛠️ Tecnologias Utilizadas

- **HTML5 & CSS3**: Estruturação semântica e estilização customizada com fontes modernas (`Poppins`).
- **JavaScript (ES6+ Módulos)**: Lógica de programação assíncrona, manipulação dinâmica do DOM e consumo de SDKs baseados em módulos.
- **Firebase Firestore**: Banco de dados NoSQL orientado a documentos para persistência em tempo real.
- **Live Server**: Ambiente de desenvolvimento local para emulação de servidor web.

---

## 🚀 Funcionalidades Chave & Regras de Negócio Implementadas

### 1. Carrinho de Compras e Checkout Transacional

- Multi-seleção de itens com cálculo dinâmico de subtotais e valor total geral do pedido.
- Integração com Gateway de Pagamento simulado (atraso assíncrono controlado via _Promises_ de 2 segundos) para emular o fluxo de autorização bancária de PIX e Cartão de Crédito.
- **Garantia de Integridade**: O estoque só sofre baixa definitiva no servidor _após_ a validação de disponibilidade e confirmação do pagamento.

### 2. Controle de Estoque Crítico Interno (Mapeamento de Riscos)

- Implementação de uma regra de negócio que define um limiar crítico de abastecimento ($\le 3$ unidades).
- Uso de gatilhos visuais reativos (_Badges_ dinâmicos com animações baseadas em CSS `@keyframes`) para alertar o administrador sobre a necessidade urgente de reposição de insumos.
- Bloqueio inteligente de vendas no Front-end caso o produto atinja o estado `Esgotado`.

---

## 📋 Estrutura do Repositório

```bash
aula7_devweb_estacio/
├── css/
│   └── style.css          # Estilização global da loja e componentes
├── js/
│   ├── main.js            # Lógica da loja, carrinho e regras de checkout
│   └── admin.js           # Monitoramento reativo e tratamento de dados do painel
├── index.html             # Interface pública (Vitrine e Modal de Checkout)
├── admin.html             # Interface interna (Dashboard de Controle de Estoque)
└── README.md              # Documentação técnica do sistema
```

🔧 Como Executar o Projeto Localmente
Clone este repositório para a sua máquina local.

Certifique-se de possuir a extensão Live Server instalada no VS Code.

Certifique-se de configurar a sua coleção estoque nel Firebase Firestore com os documentos correspondentes (1, 2 e 3) contendo os campos produto (string) e quantidade (number).

Abra o arquivo index.html com o Live Server para acessar a visão do cliente.

Abra o arquivo admin.html com o Live Server para acessar o painel de gerenciamento.

Monitore as atualizações automáticas dividindo as duas abas na tela.

Desenvolvido por Débora Maestrini como projeto de aplicação prática em arquitetura de sistemas e banco de dados em tempo real.

5. Salve o arquivo apertando **`Ctrl + S`**.

---

### 👁️ Como ver a prévia no VS Code?
Se você quiser ver como o texto vai ficar formatado antes mesmo de enviar para o GitHub, o VS Code tem um visualizador embutido:
- Com o arquivo `README.md` aberto, aperte a combinação de teclas **`Ctrl + Shift + V`**.
- Uma aba lateral vai se abrir mostrando o design final com os títulos grandes, as listas organizadas e o desenho da estrutura de pastas!

### - Link do Projeto:
https://demboone-sudo.github.io/maestrinis-store-ecosystem/
https://demboone-sudo.github.io/maestrinis-store-ecosystem/admin.html

Depois que salvar, o próximo passo é abrir o terminal e fazer o commit para subir essa doc
