// ===== PEÇA 1: gerar embedding (você já tem) =====
async function getEmbedding(texto) {
  const resposta = await fetch('http://localhost:11434/api/embed', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'nomic-embed-text', input: texto })
  });
  const dados = await resposta.json();
  return dados.embeddings[0];
}

// ===== PEÇA 2: similaridade (você já tem) =====
function similaridade(a, b) {
  let produto = 0, normaA = 0, normaB = 0;
  for (let i = 0; i < a.length; i++) {
    produto += a[i] * b[i];
    normaA += a[i] * a[i];
    normaB += b[i] * b[i];
  }
  return produto / (Math.sqrt(normaA) * Math.sqrt(normaB));
}

// ===== PEÇA 3: perguntar à IA (você já tem) =====
async function perguntarIA(prompt) {
  const resposta = await fetch('http://localhost:11434/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'llama3.1:8b', prompt: prompt, stream: false })
  });
  const dados = await resposta.json();
  return dados.response;
}

// ===== A BASE DE DADOS (nossos "documentos") =====
const baseDeDados = [
  "Marlon é desenvolvedor de software no departamento de TI. Salário 5000.",
  "Ana é designer de interfaces no departamento de TI. Salário 4500.",
  "Bruno é gerente de vendas no departamento Comercial. Salário 8000.",
  "Carla é vendedora no departamento Comercial. Salário 3500.",
  "Diego é desenvolvedor de software no departamento de TI. Salário 5500."
];

// ===== O FLUXO RAG COMPLETO =====
async function rag(pergunta) {
  console.log(`\n❓ Pergunta: "${pergunta}"`);

  // PASSO 1: embedding da pergunta
  const vetorPergunta = await getEmbedding(pergunta);

  // PASSO 2: busca — calcula similaridade com cada dado
  const ranking = [];
  for (const doc of baseDeDados) {
    const vetorDoc = await getEmbedding(doc);
    const score = similaridade(vetorPergunta, vetorDoc);
    ranking.push({ doc, score });
  }

  // PASSO 3: ordena por relevância e pega os 2 melhores
  ranking.sort((a, b) => b.score - a.score);
  const topDocs = ranking.slice(0, 2);

  console.log("\n📄 Dados mais relevantes encontrados:");
  topDocs.forEach(r => console.log(`   ${r.score.toFixed(3)} → ${r.doc}`));

  // PASSO 4: monta o contexto só com os relevantes
  const contexto = topDocs.map(r => r.doc).join("\n");

  // PASSO 5: pergunta à IA COM o contexto
  const promptFinal = `
Com base APENAS nas informações abaixo, responda a pergunta.

Informações:
${contexto}

Pergunta: ${pergunta}
`;

  const resposta = await perguntarIA(promptFinal);
  console.log(`\n🤖 Resposta:\n${resposta}\n`);
}

// Testa!
rag("Quem trabalha no departamento comercial e quanto ganha?");