# Jornada IA — De LLMs a RAG com SAP HANA Cloud Vector Engine

Coleção progressiva de scripts que exploram inteligência artificial aplicada, do consumo básico de um LLM local até um sistema **RAG (Retrieval-Augmented Generation)** completo, integrado ao **SAP HANA Cloud Vector Engine**.

> Projeto de estudo que documenta uma jornada de aprendizado incremental: cada script constrói sobre o anterior, culminando num sistema RAG corporativo que combina geração de embeddings, busca vetorial semântica em banco de dados e geração de respostas por LLM.

---

## O projeto principal: \`rag_hana.js\`

Um sistema RAG fim-a-fim que responde perguntas em linguagem natural sobre dados corporativos:

\`\`\`
Pergunta  ->  embedding (Ollama)  ->  busca vetorial no HANA (COSINE_SIMILARITY)
          ->  monta contexto  ->  geração da resposta (LLM)  ->  resposta final
\`\`\`

Integra três camadas:
- **Camada de IA** — geração de embeddings (768 dimensões) e LLM para geração de texto
- **Banco vetorial corporativo** — SAP HANA Cloud com tipo nativo \`REAL_VECTOR\` e função \`COSINE_SIMILARITY\`
- **Aplicação** — Node.js orquestrando o fluxo, com conexão via driver oficial \`@sap/hana-client\`

---

## A jornada (scripts em ordem de evolução)

| Script | O que demonstra |
|--------|-----------------|
| \`chat.js\` | Primeira chamada a um LLM local via API (request/response) |
| \`embeddings.js\` | Geração de embeddings e cálculo de similaridade de cosseno "na mão" |
| \`rag.js\` | RAG automatizado local — busca por similaridade em memória |
| \`gera_vetor.js\` | Geração de embedding para armazenamento no HANA |
| \`gera_inserts.js\` | Automação da carga de dados vetorizados no HANA |
| \`rag_hana.js\` | **RAG corporativo completo** — busca vetorial no HANA + geração por LLM |

---

## Tecnologias

| Componente | Tecnologia |
|-----------|-----------|
| Runtime | Node.js |
| LLM e embeddings | Ollama (llama 3.1, nomic-embed-text) |
| Banco vetorial | SAP HANA Cloud Vector Engine |
| Driver de banco | @sap/hana-client |
| Configuração | dotenv (variáveis de ambiente) |

---

## Conceitos aplicados

- **Embeddings** — representação de texto em vetores de 768 dimensões que capturam significado semântico
- **Busca vetorial** — recuperação por similaridade de cosseno, encontrando conteúdo relevante por *significado* e não por palavra-chave
- **RAG (Retrieval-Augmented Generation)** — enriquecimento das respostas do LLM com dados recuperados de uma base de conhecimento, reduzindo alucinações e fundamentando as respostas em dados reais
- **Integração aplicação <-> banco vetorial** — o padrão arquitetural de sistemas de IA corporativos

---

## Como executar

Pré-requisitos: Node.js, Ollama instalado (https://ollama.com), e uma instância SAP HANA Cloud com o Vector Engine.

\`\`\`bash
# 1. Instalar dependências
npm install

# 2. Baixar os modelos no Ollama
ollama pull llama3.1:8b
ollama pull nomic-embed-text

# 3. Configurar as credenciais
cp .env.example .env
# edite o .env com seu endpoint e senha do HANA

# 4. Preparar a tabela vetorial no HANA (via SQL Console)
#    CREATE TABLE FUNCIONARIOS_VETOR (
#      ID INTEGER, TEXTO NVARCHAR(200), EMBEDDING REAL_VECTOR(768)
#    );

# 5. Executar o RAG
node rag_hana.js
\`\`\`

---

## Segurança

Nenhuma credencial é versionada. Endpoint e senha do banco são lidos de variáveis de ambiente (\`.env\`), protegido pelo \`.gitignore\`. O arquivo \`.env.example\` documenta as variáveis necessárias sem expor valores reais.

---

## Autor

**Marlon Severo**
[GitHub](https://github.com/marlonsevero-77)
