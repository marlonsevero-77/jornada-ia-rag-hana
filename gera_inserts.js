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
  // Os 4 funcionários restantes (Bruno já está no banco)
  const funcionarios = [
    { id: 1, texto: "Bruno é gerente de vendas no departamento Comercial" },
    { id: 2, texto: "Marlon é desenvolvedor de software no departamento de TI" },
    { id: 3, texto: "Ana é designer de interfaces no departamento de TI" },
    { id: 4, texto: "Carla é vendedora no departamento Comercial" },
    { id: 5, texto: "Diego é desenvolvedor de software no departamento de TI" }
  ];

  // Gera um INSERT pronto pra cada um
  for (const f of funcionarios) {
    const vetor = await getEmbedding(f.texto);
    const vetorStr = JSON.stringify(vetor);
    console.log(`INSERT INTO FUNCIONARIOS_VETOR (ID, TEXTO, EMBEDDING) VALUES (${f.id}, '${f.texto}', TO_REAL_VECTOR('${vetorStr}'));`);
  }
}

main();