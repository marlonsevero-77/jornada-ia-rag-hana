// Função assíncrona pra conversar com a IA local
async function perguntarIA(pergunta) {

  // Faz o POST pra API do Ollama (mesmo endpoint do curl)
  const resposta = await fetch('http://localhost:11434/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'llama3.1:8b',
      prompt: pergunta,
      stream: false
    })
  });

  // Converte a resposta HTTP em objeto JavaScript
  const dados = await resposta.json();

  // Mostra só o campo "response" (o texto da IA)
  console.log('\n🤖 IA respondeu:\n');
  console.log(dados.response);
}

// Chama a função com uma pergunta
perguntarIA(`
Aqui estão os funcionários da empresa:
- Marlon, Desenvolvedor, TI
- Ana, Designer, TI
- Bruno, Gerente, Vendas
- Carla, Vendedora, Vendas
- Diego, Desenvolvedor, TI

Pergunta: Em termos de hierarquia, qual o cargo mais importante?
`);