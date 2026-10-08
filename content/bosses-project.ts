import type { BossDef } from './types.ts'

/** Bosses of the Project Realm campaign. */

export const theScopeWraith: BossDef = {
  id: 'proj-scope-wraith',
  kind: 'quiz',
  name: 'The Scope Wraith',
  epithet: 'Devorador de Pedidos Vagos',
  theme: 'Pergunta de negócio, métricas e escopo',
  artKey: 'wraith:project:?',
  difficulty: 'medium',
  xpReward: 200,
  coinReward: 80,
  description:
    'Um espectro que se alimenta de pedidos vagos como "quero um dashboard com tudo". Cada projeto sem pergunta clara engorda sua névoa.',
  lore:
    'Dizem que The Scope Wraith já foi um analista brilhante que aceitou todos os pedidos de todos os stakeholders ao mesmo tempo. Nunca entregou nada. Hoje ele sussurra "só mais um gráfico" no ouvido de quem começa um projeto sem plano.',
  problem: `A diretora comercial da Casa Lumen, um e-commerce de artigos para casa, mandou a seguinte mensagem:

"Preciso de um dashboard com tudo sobre vendas. A receita até subiu, mas sinto que os clientes não estão voltando. Quero algo para a reunião de planejamento do T3, daqui a 4 semanas."

Você conversou com ela e descobriu que a decisão em jogo é onde investir o orçamento de CRM do próximo trimestre (programa de fidelidade, cupons de recompra ou campanha de aquisição). O time de dados entregou o resumo trimestral da tabela abaixo.

Responda às perguntas do caso. Cada resposta correta causa 20 de dano.`,
  context: {
    table: {
      caption: 'Resumo trimestral (Casa Lumen)',
      columns: ['Trimestre', 'Clientes ativos', 'Clientes com 2+ pedidos', 'Pedidos', 'Receita (R$)'],
      rows: [
        ['T1 2026', 2400, 744, 3360, 412800],
        ['T2 2026', 2600, 702, 3510, 429000],
      ],
    },
  },
  objectives: [
    {
      id: 'proj-scope-wraith-question',
      label: 'A pergunta certa',
      description: 'Transformar o pedido vago em uma pergunta de negócio.',
      damage: 20,
      mode: 'choice',
      skill: 'Pergunta de negócio',
      recoveryStage: 'proj-planning',
      question: 'Qual destas é a melhor pergunta de negócio para guiar o projeto?',
      options: [
        'Como estão as vendas da Casa Lumen?',
        'Quais gráficos a diretoria gostaria de ver no dashboard de vendas?',
        'A taxa de recompra caiu entre T1 e T2? Em quais segmentos de clientes, e qual alavanca de CRM tem mais chance de recuperá-la no T3?',
        'Qual foi a receita total de 2026 por categoria de produto?',
      ],
      correct: 2,
    },
    {
      id: 'proj-scope-wraith-drop',
      label: 'O tamanho da queda',
      description: 'Medir a variação da taxa de recompra.',
      damage: 20,
      mode: 'answer',
      format: 'number',
      skill: 'Definição e cálculo de métricas',
      recoveryStage: 'proj-planning',
      question:
        'Taxa de recompra = clientes com 2+ pedidos / clientes ativos. Em quantos pontos percentuais a taxa de recompra caiu de T1 para T2? (responda só o número, ex.: 2.5)',
      answers: [4],
    },
    {
      id: 'proj-scope-wraith-metric',
      label: 'A métrica que importa',
      description: 'Escolher a métrica principal do projeto.',
      damage: 20,
      mode: 'choice',
      skill: 'Métrica principal',
      recoveryStage: 'proj-planning',
      question: 'A receita cresceu cerca de 4% no T2. Por que ela NÃO deve ser a métrica principal deste projeto?',
      options: [
        'Porque receita é uma métrica financeira e projetos de dados não devem usá-la',
        'Porque o crescimento veio de mais clientes ativos e esconde a piora na retenção, que é o problema que a decisão de CRM precisa resolver',
        'Porque receita não pode ser calculada por trimestre',
        'Porque o ticket médio subiu muito e distorce a receita',
      ],
      correct: 1,
    },
    {
      id: 'proj-scope-wraith-ticket',
      label: 'Ticket médio',
      description: 'Checar se o ticket explica o crescimento.',
      damage: 20,
      mode: 'answer',
      format: 'number',
      skill: 'Métricas de apoio',
      recoveryStage: 'proj-planning',
      question: 'Qual foi o ticket médio (receita / pedidos) do T2, em reais, com 2 casas decimais?',
      answers: [122.22],
    },
    {
      id: 'proj-scope-wraith-scope',
      label: 'Cortar a névoa',
      description: 'Definir o que fica fora do escopo.',
      damage: 20,
      mode: 'choice',
      skill: 'Escopo e hipóteses',
      recoveryStage: 'proj-planning',
      question: 'Com 4 semanas de prazo, qual item faz mais sentido deixar FORA do escopo da primeira entrega?',
      options: [
        'Segmentar a taxa de recompra por canal de aquisição e por categoria da primeira compra',
        'Comparar a recompra de clientes que usaram cupom com a de quem não usou',
        'Documentar a definição de "cliente ativo" e de "recompra" com a diretora',
        'Construir um modelo de previsão de demanda por SKU para o estoque',
      ],
      correct: 3,
    },
  ],
  hints: [
    { title: 'Qual decisão está em jogo?', cost: 10, body: 'Um bom projeto começa pela decisão que alguém vai tomar com ele. Releia o caso: o que a diretora precisa decidir no T3?' },
    { title: 'Métrica alinhada à decisão', cost: 20, body: 'Receita total mistura clientes novos e antigos. Se o medo é "os clientes não estão voltando", qual número mede exatamente isso?' },
    { title: 'Faça as contas', cost: 30, body: 'Calcule a taxa de recompra de cada trimestre (2+ pedidos / ativos) em porcentagem e subtraia. Para o ticket, divida receita por pedidos.' },
    { title: 'Quase lá', cost: 60, body: 'T1: 744/2400 dá um número redondo; T2: 702/2600 também. O ticket do T2 fica pouco acima de 122. No escopo, corte o que não ajuda a decidir sobre CRM.' },
  ],
}

export const theCorruptedLedger: BossDef = {
  id: 'proj-corrupted-ledger',
  kind: 'quiz',
  name: 'The Corrupted Ledger',
  epithet: 'Golem dos Registros Quebrados',
  theme: 'Qualidade de dados e dicionário de dados',
  artKey: 'golem:project:NULL',
  difficulty: 'medium',
  xpReward: 220,
  coinReward: 90,
  description:
    'Um golem feito de planilhas mal exportadas. Cada linha duplicada é uma pedra a mais em seu corpo; cada nulo, uma rachadura por onde ele enxerga.',
  lore:
    'The Corrupted Ledger nasceu quando um analista apressado juntou três exportações de sistemas diferentes sem olhar o que havia dentro. Desde então, ele protege a mentira de que "os dados já vêm prontos".',
  problem: `Você recebeu uma amostra do extrato de pedidos de março de uma rede de lojas, exportado do ERP para CSV. Antes de qualquer análise, precisa avaliar a qualidade dos dados e registrar o que encontrou.

A chave de negócio esperada é pedido_id (um pedido por linha). valor_total deveria ser qtd x preço unitário, já com descontos.

Responda às perguntas. Cada resposta correta causa 20 de dano.`,
  context: {
    table: {
      caption: 'pedidos_marco.csv (amostra)',
      columns: ['pedido_id', 'data', 'cliente_id', 'cidade', 'qtd', 'valor_total'],
      rows: [
        [1001, '2026-03-02', 'C17', 'São Paulo', 2, 180.0],
        [1002, '2026-03-02', 'C08', 'sao paulo', 1, 95.0],
        [1003, '2026-03-03', null, 'Campinas', 3, 210.0],
        [1003, '2026-03-03', null, 'Campinas', 3, 210.0],
        [1004, '2026-03-04', 'C21', 'SP', -1, -95.0],
        [1005, '2026-13-04', 'C17', 'São Paulo', 1, 120.0],
        [1006, '2026-03-05', 'C30', 'Santos', 4, 360.0],
        [1007, '2026-03-05', 'C08', 'São Paulo', 2, 0.0],
      ],
    },
  },
  objectives: [
    {
      id: 'proj-corrupted-ledger-dedup',
      label: 'Duplicatas',
      description: 'Contar as linhas após remover duplicatas exatas.',
      damage: 20,
      mode: 'answer',
      format: 'number',
      skill: 'Duplicidade e chave primária',
      recoveryStage: 'proj-data',
      question: 'Quantas linhas restam na amostra depois de remover as duplicatas exatas?',
      answers: [7],
    },
    {
      id: 'proj-corrupted-ledger-nulls',
      label: 'Completude',
      description: 'Medir o percentual de nulos.',
      damage: 20,
      mode: 'answer',
      format: 'number',
      skill: 'Completude (nulos)',
      recoveryStage: 'proj-data',
      question: 'Depois de remover a duplicata, qual o percentual de linhas sem cliente_id? (2 casas decimais, sem o símbolo %)',
      answers: [14.29],
    },
    {
      id: 'proj-corrupted-ledger-city',
      label: 'Padronização',
      description: 'Tratar a coluna cidade.',
      damage: 20,
      mode: 'choice',
      skill: 'Consistência e padronização',
      recoveryStage: 'proj-data',
      question: 'Qual é o tratamento mais adequado para a coluna cidade?',
      options: [
        'Excluir as linhas com "sao paulo" e "SP", pois estão erradas',
        'Criar uma tabela de-para (ex.: "sao paulo" e "SP" → "São Paulo"), aplicar na limpeza e registrar a regra no log de qualidade',
        'Deixar como está: o Power BI agrupa automaticamente valores parecidos',
        'Trocar a cidade pelo cliente_id, que é mais confiável',
      ],
      correct: 1,
    },
    {
      id: 'proj-corrupted-ledger-negative',
      label: 'O pedido negativo',
      description: 'Decidir o que fazer com quantidades negativas.',
      damage: 20,
      mode: 'choice',
      skill: 'Validade e regras de negócio',
      recoveryStage: 'proj-data',
      question: 'O pedido 1004 tem qtd -1 e valor -95,00. O que fazer?',
      options: [
        'Apagar a linha, porque quantidade negativa é impossível',
        'Trocar o sinal para positivo e seguir a análise',
        'Confirmar com o dono do sistema se é estorno/devolução; se for, separar como devolução, não como venda, e documentar a regra',
        'Substituir pela média de quantidade das outras linhas',
      ],
      correct: 2,
    },
    {
      id: 'proj-corrupted-ledger-issues',
      label: 'Inventário de problemas',
      description: 'Identificar todos os problemas de validade.',
      damage: 20,
      mode: 'choice',
      skill: 'Perfil de dados',
      recoveryStage: 'proj-data',
      question: 'Além da duplicata, dos nulos, da cidade e do pedido negativo, quais outros dois problemas a amostra tem?',
      options: [
        'Pedido 1005 com data inválida (mês 13) e pedido 1007 com qtd 2 e valor_total 0,00',
        'Pedido 1006 com qtd 4 acima da média e pedido 1001 com valor alto',
        'Pedido 1002 com valor de 95,00 e pedido 1006 em Santos, fora da capital',
        'Não há outros problemas na amostra',
      ],
      correct: 0,
    },
  ],
  hints: [
    { title: 'Dimensões de qualidade', cost: 10, body: 'Avalie a amostra em quatro dimensões: unicidade (duplicatas), completude (nulos), consistência (mesma coisa escrita de jeitos diferentes) e validade (valores impossíveis).' },
    { title: 'Linha por linha', cost: 20, body: 'Leia cada linha perguntando: a data existe? A quantidade faz sentido? O valor bate com a quantidade? O id se repete?' },
    { title: 'Contas da completude', cost: 30, body: 'Remova a duplicata primeiro e só depois calcule: linhas com cliente_id vazio / total de linhas restantes x 100.' },
    { title: 'Quase lá', cost: 60, body: 'Restam 7 linhas e só um pedido sem cliente. Nada se apaga em silêncio: o que é ambíguo é confirmado com a área e documentado. Olhe com atenção o mês da data de 1005 e o valor de 1007.' },
  ],
}

export const theInsightAutomaton: BossDef = {
  id: 'proj-insight-automaton',
  kind: 'sql',
  name: 'The Insight Automaton',
  epithet: 'Máquina que Separa Ruído de Sinal',
  theme: 'Análise de negócio com SQL',
  artKey: 'automaton:project:SUM',
  dataset: 'kingdom',
  difficulty: 'medium',
  xpReward: 250,
  coinReward: 100,
  description:
    'Um autômato de engrenagens de bronze que só aceita conclusões sustentadas por números. Achismos fazem suas engrenagens travarem e cuspirem faíscas.',
  lore:
    'Construído pelos contadores de Eldoria para auditar relatórios, The Insight Automaton se voltou contra os próprios criadores quando percebeu que eles apresentavam faturamento bruto como se fosse lucro.',
  problem: `O conselho de Eldoria vai decidir onde investir no segundo semestre e pediu a você a análise que sustenta a decisão. Use as tabelas sales, returns, products, customers e stores.

O conselho quer:
• por loja (store_id): o faturamento líquido, isto é, a soma de total das vendas menos a soma dos reembolsos (refund) das devoluções dessas vendas;
• por loja (store_id): a taxa de reembolso, em percentual de 0 a 100 = 100 x reembolsos / faturamento bruto;
• por categoria de produto (coluna category): o faturamento bruto;
• por mês (coluna mes, no formato 'YYYY-MM', ex.: '2026-01'): o faturamento bruto;
• por nível de fidelidade do cliente (coluna tier): o faturamento bruto.

Uma devolução se liga à venda por sale_id; cada venda tem no máximo uma devolução. Lojas sem reembolso têm taxa 0. Você pode enviar várias consultas; cada informação correta causa dano.`,
  objectives: [
    {
      id: 'proj-insight-automaton-net',
      label: 'Faturamento líquido',
      description: 'Bruto menos reembolsos, por loja.',
      damage: 20,
      mode: 'column',
      keyColumns: ['store_id'],
      skill: 'LEFT JOIN + agregação',
      recoveryStage: 'proj-analysis',
      solution:
        'SELECT s.store_id, SUM(s.total) - COALESCE(SUM(r.refund), 0) AS v FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id',
      solutionColumn: 'v',
    },
    {
      id: 'proj-insight-automaton-refund-rate',
      label: 'Taxa de reembolso',
      description: 'Percentual reembolsado, por loja.',
      damage: 20,
      mode: 'column',
      keyColumns: ['store_id'],
      skill: 'Razão entre agregações',
      recoveryStage: 'proj-analysis',
      solution:
        'SELECT s.store_id, 100.0 * COALESCE(SUM(r.refund), 0) / SUM(s.total) AS v FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id',
      solutionColumn: 'v',
    },
    {
      id: 'proj-insight-automaton-category',
      label: 'Mix de categorias',
      description: 'Faturamento bruto por categoria.',
      damage: 20,
      mode: 'column',
      keyColumns: ['category'],
      skill: 'JOIN com dimensão',
      recoveryStage: 'proj-analysis',
      solution:
        'SELECT p.category, SUM(s.total) AS v FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category',
      solutionColumn: 'v',
    },
    {
      id: 'proj-insight-automaton-month',
      label: 'Tendência mensal',
      description: 'Faturamento bruto por mês.',
      damage: 20,
      mode: 'column',
      keyColumns: ['mes'],
      skill: 'Agregação por período',
      recoveryStage: 'proj-analysis',
      solution: "SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS v FROM sales GROUP BY 1",
      solutionColumn: 'v',
    },
    {
      id: 'proj-insight-automaton-tier',
      label: 'Valor por fidelidade',
      description: 'Faturamento bruto por tier de cliente.',
      damage: 20,
      mode: 'column',
      keyColumns: ['tier'],
      skill: 'Segmentação de clientes',
      recoveryStage: 'proj-data',
      solution:
        'SELECT c.tier, SUM(s.total) AS v FROM sales s JOIN customers c ON c.customer_id = s.customer_id GROUP BY c.tier',
      solutionColumn: 'v',
    },
  ],
  hints: [
    { title: 'Uma linha por resposta', cost: 10, body: 'Cada pedido do conselho tem um nível de detalhe: loja, categoria, mês ou tier. Escolha o GROUP BY certo para cada um e nomeie a coluna-chave exatamente como pedido.' },
    { title: 'Não perca vendas', cost: 20, body: 'Nem toda venda tem devolução. Se você usar INNER JOIN com returns, vendas sem devolução somem e o faturamento bruto fica errado.' },
    { title: 'Ferramentas', cost: 30, body: 'LEFT JOIN returns, COALESCE(SUM(refund), 0) para lojas sem reembolso, e to_char(sale_date, \'YYYY-MM\') para o mês. A taxa é 100.0 * reembolso / bruto.' },
    {
      title: 'Solução parcial',
      cost: 60,
      body: 'SELECT s.store_id,\n       SUM(s.total) AS bruto,\n       COALESCE(SUM(r.refund), 0) AS reembolsos\nFROM sales s\nLEFT JOIN returns r ON r.sale_id = s.sale_id\nGROUP BY s.store_id;\n\nA partir daqui saem o líquido e a taxa. Categoria, mês e tier pedem JOINs com products e customers.',
    },
  ],
}

export const theVanityMask: BossDef = {
  id: 'proj-vanity-mask',
  kind: 'quiz',
  name: 'The Vanity Mask',
  epithet: 'Senhora das Métricas de Vaidade',
  theme: 'KPIs, visualização e layout de dashboard',
  artKey: 'mask:project:KPI',
  difficulty: 'medium',
  xpReward: 270,
  coinReward: 105,
  description:
    'Uma máscara dourada coberta de gráficos de pizza 3D. Ela encanta diretores com cores e animações, enquanto as decisões apodrecem por trás do brilho.',
  lore:
    'The Vanity Mask colecionou mil dashboards que ninguém abria depois da primeira semana. Ela sabe que um painel bonito sem pergunta é só um quadro na parede.',
  problem: `A diretoria de uma distribuidora pediu um dashboard mensal de vendas por região. O primeiro rascunho tem 14 visuais em uma página: 3 gráficos de pizza 3D, um velocímetro por região, uma tabela com 40 colunas e nenhum comparativo com a meta. O diretor comercial reclamou: "abro e não sei se estamos bem ou mal".

Você vai refazer o painel. Os dados de junho estão abaixo. Atingimento da meta = receita / meta x 100.

Responda às perguntas. Cada resposta correta causa 20 de dano.`,
  context: {
    table: {
      caption: 'Junho 2026 por região',
      columns: ['Região', 'Receita (R$)', 'Meta (R$)', 'Pedidos'],
      rows: [
        ['Norte', 520000, 500000, 4000],
        ['Sul', 380000, 450000, 3100],
        ['Leste', 610000, 600000, 5300],
        ['Oeste', 290000, 300000, 2600],
      ],
    },
  },
  objectives: [
    {
      id: 'proj-vanity-mask-attainment',
      label: 'Atingimento total',
      description: 'Calcular o KPI principal do painel.',
      damage: 20,
      mode: 'answer',
      format: 'number',
      skill: 'Cálculo de KPI',
      recoveryStage: 'proj-dashboard',
      question: 'Qual o atingimento total da meta da empresa em junho, em %, com 2 casas decimais?',
      answers: [97.3],
    },
    {
      id: 'proj-vanity-mask-worst',
      label: 'O ponto de atenção',
      description: 'Encontrar a região que precisa de ação.',
      damage: 20,
      mode: 'answer',
      skill: 'Leitura de KPI',
      recoveryStage: 'proj-dashboard',
      question: 'Qual região tem o menor atingimento da meta? (responda o nome da região)',
      answers: ['Sul', 'Regiao Sul'],
    },
    {
      id: 'proj-vanity-mask-visual',
      label: 'O visual certo',
      description: 'Escolher como comparar realizado e meta.',
      damage: 20,
      mode: 'choice',
      skill: 'Escolha de visual',
      recoveryStage: 'proj-dashboard',
      question: 'Qual visual comunica melhor o realizado versus a meta das 4 regiões?',
      options: [
        'Quatro velocímetros (gauges), um por região',
        'Um gráfico de pizza com a receita de cada região',
        'Barras horizontais com a receita por região e um marcador da meta em cada barra (bullet chart), ordenadas por atingimento',
        'Um mapa de calor com cores por região, sem números',
      ],
      correct: 2,
    },
    {
      id: 'proj-vanity-mask-layout',
      label: 'Hierarquia',
      description: 'Organizar o layout para o público.',
      damage: 20,
      mode: 'choice',
      skill: 'Layout e público',
      recoveryStage: 'proj-dashboard',
      question: 'Qual layout atende melhor ao diretor comercial?',
      options: [
        'Os 14 visuais mantidos, só com cores mais sóbrias',
        'Cartões de KPI no topo (receita, meta, atingimento, variação vs mês anterior), abaixo o comparativo por região e, por fim, detalhe em outra página ou via drill-through',
        'A tabela de 40 colunas no topo, para o diretor tirar as próprias conclusões',
        'Um único número gigante de receita total e nada mais',
      ],
      correct: 1,
    },
    {
      id: 'proj-vanity-mask-ticket',
      label: 'Diagnóstico',
      description: 'Explicar o desempenho da região crítica.',
      damage: 20,
      mode: 'choice',
      skill: 'Métricas de apoio',
      recoveryStage: 'proj-analysis',
      question: 'Comparando ticket médio (receita / pedidos) das regiões, o que se pode dizer da região com pior atingimento?',
      options: [
        'Seu ticket médio é o menor de todas as regiões, o que explica a meta não batida',
        'Seu ticket (≈ R$ 122,58) está entre os maiores; o problema parece estar no volume de pedidos, não no valor por pedido',
        'Não é possível calcular ticket médio sem a tabela de clientes',
        'Ela tem o maior número de pedidos, então o problema é desconto excessivo',
      ],
      correct: 1,
    },
  ],
  hints: [
    { title: 'Comece pela pergunta', cost: 10, body: 'O diretor quer saber "estamos bem ou mal?". Isso só se responde comparando o realizado com uma referência: a meta.' },
    { title: 'Totais primeiro', cost: 20, body: 'O atingimento total não é a média dos atingimentos das regiões: some todas as receitas, some todas as metas e só então divida.' },
    { title: 'Menos é mais', cost: 30, body: 'Gauges e pizzas gastam espaço e dificultam comparação. Barras alinhadas com marcador de meta permitem comparar 4 regiões de uma vez.' },
    { title: 'Quase lá', cost: 60, body: 'Receita total 1,8 milhão, meta total 1,85 milhão. A região crítica fica na casa de 84% de atingimento; divida a receita dela pelos pedidos e compare com as outras.' },
  ],
}

export const portfolioBoss: BossDef = {
  id: 'portfolio-boss',
  kind: 'quiz',
  name: 'The Forgotten Repository',
  epithet: 'Serpente dos Commits Perdidos',
  theme: 'README, Git/GitHub e publicação',
  artKey: 'serpent:project:git',
  difficulty: 'hard',
  xpReward: 300,
  coinReward: 120,
  description:
    'Uma serpente que se enrola em repositórios abandonados: notebooks chamados Untitled, chaves de API expostas e READMEs vazios. Recrutadores passam por ela e nunca voltam.',
  lore:
    'The Forgotten Repository guarda milhares de projetos bons que ninguém viu. Ela se alimenta do medo de publicar e da pressa de publicar sem revisar.',
  problem: `Uma colega vai mandar o link do projeto "analise-vendas" para uma vaga de analista júnior amanhã e pediu sua revisão. Este é o estado atual do repositório e do README:

O repositório já está público há 2 dias. Responda às perguntas da revisão. Cada resposta correta causa 20 de dano.`,
  context: {
    code: {
      language: 'text',
      source: `analise-vendas/
├── .env                      # DB_PASSWORD=Sup3rS3cret
├── Untitled3.ipynb
├── analise_final_v2_AGORA_VAI.ipynb
├── clientes_completo.csv     # nome, CPF, telefone, e-mail (120 mil linhas)
├── dashboard.pbix
└── README.md

--- README.md ---
# analise-vendas
Projeto de análise de dados.
Rodar o notebook.

--- git log --oneline ---
a91f3c2 update
7be0d14 update
19c44e8 asdf
0f2ab77 first commit`,
    },
  },
  objectives: [
    {
      id: 'portfolio-boss-critical',
      label: 'O risco crítico',
      description: 'Identificar o problema mais urgente.',
      damage: 20,
      mode: 'choice',
      skill: 'Segurança e dados pessoais',
      recoveryStage: 'proj-portfolio',
      question: 'Qual problema precisa ser resolvido PRIMEIRO?',
      options: [
        'O nome dos notebooks está pouco profissional',
        'As mensagens de commit não explicam nada',
        'O repositório público expõe uma senha (.env) e dados pessoais de clientes (CPF, telefone): é risco de segurança e de LGPD',
        'O README é curto demais',
      ],
      correct: 2,
    },
    {
      id: 'portfolio-boss-secret',
      label: 'Segredo vazado',
      description: 'Tratar uma credencial já publicada.',
      damage: 20,
      mode: 'choice',
      skill: 'Git: histórico e .gitignore',
      recoveryStage: 'proj-portfolio',
      question: 'Qual é o tratamento correto para o .env que já foi publicado?',
      options: [
        'Apagar o arquivo em um novo commit; isso remove a senha do GitHub',
        'Trocar (revogar) a senha imediatamente, remover o arquivo do histórico (ou recriar o repositório), adicionar .env ao .gitignore e usar um .env.example sem valores',
        'Tornar o repositório privado por um dia e depois público de novo',
        'Renomear o arquivo para .env.old',
      ],
      correct: 1,
    },
    {
      id: 'portfolio-boss-status',
      label: 'Antes de cada commit',
      description: 'Conhecer o comando de inspeção do Git.',
      damage: 20,
      mode: 'answer',
      skill: 'Git básico',
      recoveryStage: 'proj-portfolio',
      question: 'Qual comando do Git mostra quais arquivos estão modificados, preparados (staged) ou ainda não rastreados, antes de você fazer o commit?',
      answers: ['git status'],
    },
    {
      id: 'portfolio-boss-readme',
      label: 'O README que vende',
      description: 'Escolher a abertura do README.',
      damage: 20,
      mode: 'choice',
      skill: 'README de portfólio',
      recoveryStage: 'proj-portfolio',
      question: 'Qual abertura de README é a mais forte para um recrutador que vai ler por 30 segundos?',
      options: [
        '"# Análise de Vendas — Uma rede de 6 lojas perdia 8,6% do faturamento em reembolsos. Analisei 120 vendas e 11 devoluções em SQL e mostrei que uma única loja concentra 57% dos reembolsos. [Dashboard] [Notebook]"',
        '"# analise-vendas — Projeto feito com muito carinho durante o curso de dados. Espero que gostem!"',
        '"# Análise de Vendas — Para rodar: pip install -r requirements.txt e depois jupyter notebook."',
        '"# Análise de Vendas — Este projeto usa Python, SQL, pandas, numpy, matplotlib, seaborn, scikit-learn, Power BI, Excel e Git."',
      ],
      correct: 0,
    },
    {
      id: 'portfolio-boss-commits',
      label: 'Histórico legível',
      description: 'Escrever commits que contam a história.',
      damage: 20,
      mode: 'choice',
      skill: 'Boas práticas de commit',
      recoveryStage: 'proj-portfolio',
      question: 'Qual sequência de mensagens de commit segue as boas práticas?',
      options: [
        '"update", "update 2", "final", "final agora vai"',
        '"Adiciona limpeza de duplicatas em pedidos", "Cria consulta de faturamento líquido por loja", "Documenta métricas no README"',
        '"mudei umas coisas no notebook e no dashboard e no readme também"',
        '"commit", "commit", "commit"',
      ],
      correct: 1,
    },
  ],
  hints: [
    { title: 'Prioridades', cost: 10, body: 'Um projeto feio pode ser melhorado amanhã. Um vazamento de dados pessoais ou de credenciais causa dano real hoje.' },
    { title: 'Git lembra de tudo', cost: 20, body: 'Um commit novo que apaga um arquivo não apaga o arquivo dos commits antigos. Qualquer pessoa pode navegar pelo histórico.' },
    { title: 'Leitura de 30 segundos', cost: 30, body: 'O README que funciona abre com o problema, o resultado com número e os links. Lista de ferramentas e instruções de instalação vêm depois.' },
    { title: 'Quase lá', cost: 60, body: 'Revogue a senha, limpe o histórico, ignore .env e os CSVs com dados pessoais. O comando que você roda antes de todo commit tem duas palavras e começa com "git". Commits bons usam verbo + o que mudou.' },
  ],
}

export const projectFinalBoss: BossDef = {
  id: 'project-final-boss',
  kind: 'quiz',
  name: 'The Realm Devourer',
  epithet: 'Dragão do Projeto Sem Fim',
  theme: 'Projeto de dados ponta a ponta',
  artKey: 'dragon:final:END',
  difficulty: 'hard',
  xpReward: 500,
  coinReward: 200,
  description:
    'O dragão que devora projetos pela metade: análises sem pergunta, dashboards sem decisão e repositórios sem README. Só um projeto completo, do problema à publicação, consegue feri-lo.',
  lore:
    'Diz a lenda que cada projeto abandonado no meio vira uma escama de The Realm Devourer. Ele é imenso. Para vencê-lo, o aventureiro precisa provar que sabe ir do pedido vago à recomendação publicada.',
  problem: `O Clube Grão, um clube de assinatura de café, contratou você para um projeto completo. A CEO disse: "estamos perdendo assinantes e não sei onde agir primeiro". A decisão é qual plano deve receber o orçamento de retenção do próximo trimestre.

Você extraiu os dados de setembro (tabela). Churn mensal = cancelamentos / assinantes no início do mês. Receita mensal recorrente (MRR) perdida = cancelamentos x mensalidade.

Responda às perguntas, cobrindo o projeto inteiro. Cada resposta correta causa 20 de dano.`,
  context: {
    table: {
      caption: 'Clube Grão — setembro 2026',
      columns: ['Plano', 'Assinantes no início', 'Cancelamentos', 'Mensalidade (R$)'],
      rows: [
        ['Básico', 4000, 360, 49.9],
        ['Plus', 2500, 125, 79.9],
        ['Premium', 1000, 30, 129.9],
      ],
    },
  },
  objectives: [
    {
      id: 'project-final-boss-churn',
      label: 'Churn geral',
      description: 'Calcular a métrica principal.',
      damage: 20,
      mode: 'answer',
      format: 'number',
      skill: 'Métricas de retenção',
      recoveryStage: 'proj-planning',
      question: 'Qual foi o churn geral do clube em setembro, em %, com 2 casas decimais?',
      answers: [6.87],
    },
    {
      id: 'project-final-boss-mrr',
      label: 'O tamanho da perda',
      description: 'Quantificar o impacto financeiro.',
      damage: 20,
      mode: 'answer',
      format: 'number',
      skill: 'Impacto financeiro',
      recoveryStage: 'proj-analysis',
      question: 'Quanto de MRR (em reais) o clube perdeu com os cancelamentos de setembro, somando os 3 planos?',
      answers: [31848.5],
    },
    {
      id: 'project-final-boss-priority',
      label: 'Onde agir',
      description: 'Transformar números em recomendação.',
      damage: 20,
      mode: 'choice',
      skill: 'Recomendação de negócio',
      recoveryStage: 'proj-analysis',
      question: 'Qual recomendação é a mais bem sustentada pelos dados?',
      options: [
        'Priorizar o Premium, porque é o plano mais caro',
        'Priorizar o Básico: tem o maior churn (9%) e responde por mais da metade do MRR perdido; propor um teste de ação de retenção nesse plano',
        'Dividir o orçamento igualmente entre os planos, já que todos têm cancelamentos',
        'Não agir: churn de 6,87% é normal em qualquer mercado',
      ],
      correct: 1,
    },
    {
      id: 'project-final-boss-causal',
      label: 'A armadilha causal',
      description: 'Evitar uma conclusão sem sustentação.',
      damage: 20,
      mode: 'choice',
      skill: 'Correlação e causalidade',
      recoveryStage: 'proj-analysis',
      question: 'Um gerente sugere: "o Premium tem churn de 3%; se migrarmos todo mundo para o Premium, o churn cai". Qual é a melhor resposta?',
      options: [
        'Concordo: os dados provam que o plano Premium causa retenção',
        'Os dados mostram associação, não causa: quem escolhe o Premium já é um cliente mais engajado (viés de seleção). Para medir o efeito, seria preciso um teste controlado, como uma oferta de upgrade para um grupo aleatório',
        'Discordo, porque o Premium tem menos assinantes e por isso o número não conta',
        'Concordo, desde que o preço do Premium seja reduzido para o do Básico',
      ],
      correct: 1,
    },
    {
      id: 'project-final-boss-delivery',
      label: 'A entrega final',
      description: 'Fechar o projeto do jeito profissional.',
      damage: 20,
      mode: 'choice',
      skill: 'Entrega e publicação',
      recoveryStage: 'proj-portfolio',
      question: 'Qual pacote de entrega fecha o projeto de forma mais profissional?',
      options: [
        'Enviar o notebook por e-mail para a CEO, com o código completo',
        'Publicar só o dashboard, sem documentação, para não confundir a CEO',
        'Resumo executivo de 1 página (problema, números, recomendação, próximos passos), dashboard com churn e MRR perdido por plano, e repositório com README, consultas, dicionário de dados e limitações (ex.: só 1 mês de dados)',
        'Uma apresentação de 40 slides com todos os gráficos explorados durante a análise',
      ],
      correct: 2,
    },
  ],
  hints: [
    { title: 'O ciclo completo', cost: 10, body: 'Pergunta → dados → análise → recomendação → entrega. Cada pergunta do dragão ataca uma dessas etapas.' },
    { title: 'Totais antes de taxas', cost: 20, body: 'O churn geral é o total de cancelamentos dividido pelo total de assinantes, não a média das três taxas.' },
    { title: 'Dinheiro em jogo', cost: 30, body: 'Multiplique os cancelamentos de cada plano pela mensalidade e some. Veja qual plano pesa mais na perda e qual tem a maior taxa.' },
    { title: 'Quase lá', cost: 60, body: '515 cancelamentos em 7.500 assinantes. A perda passa de R$ 31 mil e o Básico sozinho perde quase R$ 18 mil. Desconfie de conclusões causais tiradas de grupos que se autosselecionaram.' },
  ],
}
