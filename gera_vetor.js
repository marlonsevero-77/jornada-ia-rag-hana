async function getEmbedding(texto) {
  const resposta = await fetch('http://localhost:11434/api/embed', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'nomic-embed-text', input: texto })
  });
  const dados = await resposta.json();
  return dados.embeddings[0];
}

async function main() {
  const pergunta = "Quem lidera o time de vendas?";
  const vetor = await getEmbedding(pergunta);
  console.log(JSON.stringify(vetor));
}

main();