require('dotenv').config();
const hana = require('@sap/hana-client');

// ===== CONEXÃO COM O HANA =====
const connOptions = {
    serverNode: process.env.HANA_ENDPOINT, encrypt: 'true',
    sslValidateCertificate: 'false',
    uid: 'DBADMIN',
    pwd: process.env.HANA_PWD              // senha via variável (segurança!)
};

// ===== gerar embedding (Ollama) — você já conhece =====
async function getEmbedding(texto) {
    const resposta = await fetch('http://localhost:11434/api/embed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'nomic-embed-text', input: texto })
    });
    const dados = await resposta.json();
    return dados.embeddings[0];
}

// ===== perguntar à IA (Ollama) — você já conhece =====
async function perguntarIA(prompt) {
    const resposta = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'llama3.1:8b', prompt, stream: false })
    });
    const dados = await resposta.json();
    return dados.response;
}

// ===== buscar no HANA por similaridade (a novidade!) =====
function buscarNoHana(vetorPergunta) {
    return new Promise((resolve, reject) => {
        const conn = hana.createConnection();
        conn.connect(connOptions, (err) => {
            if (err) return reject(err);

            const vetorStr = JSON.stringify(vetorPergunta);
            const sql = `
        SELECT TOP 2 TEXTO,
          COSINE_SIMILARITY(EMBEDDING, TO_REAL_VECTOR('${vetorStr}')) AS SIM
        FROM FUNCIONARIOS_VETOR
        ORDER BY SIM DESC
      `;

            conn.exec(sql, (err, resultado) => {
                conn.disconnect();
                if (err) return reject(err);
                resolve(resultado);   // lista de { TEXTO, SIM }
            });
        });
    });
}

// ===== O FLUXO RAG COMPLETO =====
async function main() {
    const pergunta = "Quem lidera o time de vendas?";
    console.log(`\n❓ Pergunta: ${pergunta}`);

    // 1. embedding da pergunta (Ollama)
    const vetorPergunta = await getEmbedding(pergunta);

    // 2. busca no HANA (COSINE_SIMILARITY)
    const encontrados = await buscarNoHana(vetorPergunta);
    console.log('\n📄 Encontrados no HANA:');
    encontrados.forEach(r => console.log(`   ${r.SIM.toFixed(3)} → ${r.TEXTO}`));

    // 3. monta o contexto
    const contexto = encontrados.map(r => r.TEXTO).join('\n');

    // 4. gera a resposta (Ollama) com o contexto
    const prompt = `Com base APENAS nestas informações:\n${contexto}\n\nResponda: ${pergunta}`;
    const resposta = await perguntarIA(prompt);
    console.log(`\n🤖 Resposta:\n${resposta}\n`);
}

main();