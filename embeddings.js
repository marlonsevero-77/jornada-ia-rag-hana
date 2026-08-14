// Função que pega o embedding (vetor) de um texto
async function getEmbedding(texto) {
  const resposta = await fetch('http://localhost:11434/api/embed', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'nomic-embed-text',
      input: texto
    })
  });
  const dados = await resposta.json();
  return dados.embeddings[0];  // o vetor de números
}

// Similaridade de cosseno entre dois vetores
function similaridade(vetorA, vetorB) {
  let produto = 0, normaA = 0, normaB = 0;
  for (let i = 0; i < vetorA.length; i++) {
    produto += vetorA[i] * vetorB[i];
    normaA += vetorA[i] * vetorA[i];
    normaB += vetorB[i] * vetorB[i];
  }
  return produto / (Math.sqrt(normaA) * Math.sqrt(normaB));
}

// O experimento
async function main() {
  // A "pergunta" que queremos casar
  const pergunta = "Quem lidera o time comercial?";

  // Os "dados" disponíveis (nossos funcionários)
  const dados = [
    "Bruno é gerente de vendas",
    "Ana é designer de interfaces",
    "Marlon é desenvolvedor de software"
  ];

  console.log(`\n🔎 Pergunta: "${pergunta}"\n`);

  // Gera o embedding da pergunta
  const vetorPergunta = await getEmbedding(pergunta);

  // Compara a pergunta com cada dado
  for (const dado of dados) {
    const vetorDado = await getEmbedding(dado);
    const score = similaridade(vetorPergunta, vetorDado);
    console.log(`  ${score.toFixed(4)}  →  "${dado}"`);
  }
}

main();