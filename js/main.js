import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, doc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyC70yMidBS3HU8kUbrIGX5G6S-f8W4lnuA",
  authDomain: "maestrinis-store.firebaseapp.com",
  projectId: "maestrinis-store",
  storageBucket: "maestrinis-store.firebasestorage.app",
  messagingSenderId: "490964380605",
  appId: "1:490964380605:web:944dae87746c5beb4b80d4",
  measurementId: "G-1MWN99TP1J"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- MAPEAMENTO DOS ELEMENTOS DO CARRINHO ---
let carrinho = []; // Array que guardará os produtos selecionados
const contadorCarrinho = document.getElementById('cart-count');
const botoesComprar = document.querySelectorAll('.btn-buy');

const modalCarrinho = document.getElementById('modal-carrinho');
const btnAbrirCarrinho = document.getElementById('btn-abrir-carrinho');
const btnFecharCarrinho = document.getElementById('btn-fechar-carrinho');
const containerItens = document.getElementById('itens-carrinho');
const valorTotalElemento = document.getElementById('valor-total-carrinho');
const btnFinalizarCompra = document.getElementById('btn-finalizar-compra');
const metodoPagamentoSelect = document.getElementById('metodo-pagamento');

// Tabela fictícia de preços para cálculo do checkout
const PRECOS_PRODUTOS = {
    "1": 45.00,  // Bolo Gourmet de Chocolate
    "2": 60.00,  // Torta de Morango Especial
    "3": 80.00   // Cento de Doces Finos
};

// --- FUNÇÕES DE INTERAÇÃO DO MODAL ---
btnAbrirCarrinho.addEventListener('click', () => {
    renderizarCarrinho();
    modalCarrinho.style.display = 'flex';
});

btnFecharCarrinho.addEventListener('click', () => {
    modalCarrinho.style.display = 'none';
});

// Fecha o modal se clicar fora da caixinha branca
modalCarrinho.addEventListener('click', (e) => {
    if (e.target === modalCarrinho) modalCarrinho.style.display = 'none';
});

// --- ADICIONAR ITEM AO CARRINHO (PROVISÓRIO) ---
botoesComprar.forEach(botao => {
    botao.addEventListener('click', (evento) => {
        const card = evento.target.closest('.product-card');
        const id = card.getAttribute('data-id');
        const nome = card.querySelector('h3').textContent;

        // Verifica se o item já está no carrinho
        const itemExistente = carrinho.find(item => item.id === id);

        if (itemExistente) {
            itemExistente.quantidadeAdicionada += 1;
        } else {
            carrinho.push({ id, nome, quantidadeAdicionada: 1 });
        }

        // Atualiza a bolinha com o total de itens
        const totalItens = carrinho.reduce((soma, item) => soma + item.quantidadeAdicionada, 0);
        contadorCarrinho.textContent = totalItens;

        // Feedback sutil no botão
        const textoOriginal = evento.target.textContent;
        evento.target.textContent = '🛒 Adicionado';
        evento.target.style.backgroundColor = '#4e342e';
        setTimeout(() => {
            evento.target.textContent = textoOriginal;
            evento.target.style.backgroundColor = '';
        }, 1000);
    });
});

// --- DESENHAR OS ITENS DENTRO DO MODAL ---
function renderizarCarrinho() {
    containerItens.innerHTML = "";
    let totalGeral = 0;

    if (carrinho.length === 0) {
        containerItens.innerHTML = `<p style="text-align: center; color: #888;">Seu carrinho está vazio.</p>`;
        valorTotalElemento.textContent = "R$ 0,00";
        btnFinalizarCompra.disabled = true;
        btnFinalizarCompra.style.background = "#ccc";
        return;
    }

    btnFinalizarCompra.disabled = false;
    btnFinalizarCompra.style.background = "#6d4c41";

    carrinho.forEach(item => {
        const precoUnitario = PRECOS_PRODUTOS[item.id] || 0;
        const subtotal = precoUnitario * item.quantidadeAdicionada;
        totalGeral += subtotal;

        containerItens.innerHTML += `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.8rem; font-size: 0.95rem;">
                <div>
                    <strong>${item.nome}</strong><br>
                    <span style="color: #666;">${item.quantidadeAdicionada}x R$ ${precoUnitario.toFixed(2)}</span>
                </div>
                <span style="font-weight: 500; color: #4e342e;">R$ ${subtotal.toFixed(2)}</span>
            </div>
        `;
    });

    valorTotalElemento.textContent = `R$ ${totalGeral.toFixed(2)}`;
}

// --- LÓGICA DE CHECKOUT E PAGAMENTO SIMULADO ---
btnFinalizarCompra.addEventListener('click', async () => {
    btnFinalizarCompra.disabled = true;
    btnFinalizarCompra.textContent = "Processando pagamento...";

    const metodoSelecionado = metodoPagamentoSelect.value;

    try {
        // 1. Validar o estoque de todos os itens antes de aceitar o dinheiro
        for (const item of carrinho) {
            const produtoRef = doc(db, "estoque", item.id);
            const snapshot = await getDoc(produtoRef);

            if (snapshot.exists()) {
                const estoqueAtual = snapshot.data().quantidade;
                if (estoqueAtual < item.quantidadeAdicionada) {
                    alert(`⚠️ Erro no Checkout: O produto "${item.nome}" não possui estoque suficiente para o seu pedido. Estoque disponível: ${estoqueAtual}`);
                    renderizarCarrinho();
                    return;
                }
            }
        }

        // 2. Simular a comunicação com o Gateway de Pagamento
        await new Promise(resolve => setTimeout(resolve, 2000)); // Aguarda 2 segundos simulando a maquininha/banco

        // 3. Se o pagamento foi aprovado, realiza a baixa definitiva de cada item no Firebase
        for (const item of carrinho) {
            const produtoRef = doc(db, "estoque", item.id);
            const snapshot = await getDoc(produtoRef);
            const estoqueAtual = snapshot.data().quantidade;

            await updateDoc(produtoRef, {
                quantidade: estoqueAtual - item.quantidadeAdicionada
            });
        }

        // 4. Finalização com Sucesso
        alert(`🎉 Pagamento via ${metodoSelecionado.toUpperCase()} aprovado com sucesso! Pedido confirmado.`);
        
        // Limpa o carrinho
        carrinho = [];
        contadorCarrinho.textContent = "0";
        modalCarrinho.style.display = 'none';

    } catch (erro) {
        console.error("Erro ao processar o checkout:", erro);
        alert("Ocorreu um erro ao processar o seu pagamento. Tente novamente.");
    } finally {
        btnFinalizarCompra.disabled = false;
        btnFinalizarCompra.textContent = "Finalizar e Pagar";
    }
});