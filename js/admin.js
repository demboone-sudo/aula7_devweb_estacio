import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, collection, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Suas chaves de conexão (as mesmas da loja)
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

const tabelaEstoque = document.getElementById('tabela-estoque');
const LIMITE_MINIMO = 3; // Regra de negócio definida por você

// ESCUTA EM TEMPO REAL: Monitora qualquer alteração na coleção 'estoque'
onSnapshot(collection(db, "estoque"), (snapshot) => {
    // Limpa a tabela antes de renderizar os dados atualizados
    tabelaEstoque.innerHTML = "";

   // Organiza os documentos pelo ID (1, 2, 3) para não ficarem embaralhados
    const documentosOrdenados = snapshot.docs.sort((a, b) => Number(a.id) - Number(b.id));

    documentosOrdenados.forEach((doc) => {
        const dados = doc.data();
        const id = doc.id;
        const nomeProduto = dados.produto;
        const quantidade = dados.quantidade;

        // Definição lógica do Status Interno
        let badgeStatus = "";
        if (quantidade === 0) {
            badgeStatus = `<span class="badge status-empty">❌ Esgotado (Urgente)</span>`;
        } else if (quantidade <= LIMITE_MINIMO) {
            badgeStatus = `<span class="badge status-low">⚠️ Estoque Baixo (${quantidade})</span>`;
        } else {
            badgeStatus = `<span class="badge status-ok">✓ Estável</span>`;
        }

        // Cria a linha da tabela dinamicamente
        const linha = `
            <tr>
                <td><strong>#${id}</strong></td>
                <td>${nomeProduto}</td>
                <td>${quantidade} un.</td>
                <td>${badgeStatus}</td>
            </tr>
        `;
        tabelaEstoque.innerHTML += linha;
    });
});