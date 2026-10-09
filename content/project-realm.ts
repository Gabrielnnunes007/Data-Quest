import { devourerNightmare, repositoryNightmare } from './bosses-nightmare.ts'
import type { BossDef, CampaignDef, ExamQuestionDef, StageDef } from './types.ts'
import {
  portfolioBoss, projectFinalBoss, theCorruptedLedger, theInsightAutomaton, theScopeWraith, theVanityMask,
} from './bosses-project.ts'

const K = 'kingdom'

function exam(stage: string, items: Omit<ExamQuestionDef, 'id'>[]): ExamQuestionDef[] {
  return items.map((it, i) => ({ ...it, id: `${stage}-q${i + 1}` }))
}

/**
 * Options are authored with the correct answer wherever it was natural to
 * write it; this deterministic rotation (by id) spreads the correct position
 * over 0-3 so players can't learn a pattern.
 */
function shiftOf(id: string): number {
  let h = 7
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 9973
  return h % 4
}
function rotate<T extends { id: string; options: string[]; correct: number }>(item: T): T {
  const n = item.options.length
  const k = shiftOf(item.id) % n
  const options = item.options.map((_, j) => item.options[(j - k + n) % n])
  return { ...item, options, correct: (item.correct + k) % n }
}
function rotateBoss(boss: BossDef): BossDef {
  return { ...boss, objectives: boss.objectives.map((o) => (o.mode === 'choice' ? rotate(o) : o)) }
}
function balance(stage: StageDef): StageDef {
  return {
    ...stage,
    exam: stage.exam.map(rotate),
    boss: stage.boss && rotateBoss(stage.boss),
    missions: stage.missions.map((m) => ({
      ...m,
      exercises: m.exercises.map((e) => (e.kind === 'choice' ? rotate(e) : e)),
    })),
  }
}

const planning: StageDef = {
  id: 'proj-planning',
  name: 'Planejamento',
  subtitle: 'O Mapa Antes da Jornada',
  description: 'Transforme pedidos vagos em perguntas de negócio, defina métricas, escopo, stakeholders e hipóteses antes de escrever a primeira consulta.',
  narrative: 'Nos portões do Project Realm, a névoa engole quem entra sem mapa. Os cartógrafos da guilda ensinam: antes de qualquer dado, descubra qual decisão alguém precisa tomar.',
  artKey: 'compass',
  published: true,
  xpReward: 80,
  coinReward: 30,
  boss: theScopeWraith,
  missions: [
    {
      id: 'proj-planning-m1',
      title: 'A Pergunta Verdadeira',
      briefing: 'O dono de uma rede de academias chegou dizendo "quero entender meus dados". Seu primeiro trabalho é descobrir o que ele realmente precisa decidir.',
      exercises: [
        {
          id: 'proj-planning-m1-e1', kind: 'choice',
          prompt: 'Depois de uma conversa, você descobriu que a rede está perdendo alunos nos primeiros meses e precisa decidir se cria um programa de acompanhamento para novatos. Qual é a melhor pergunta de negócio para o projeto?',
          options: [
            'Quantos alunos a rede tem hoje?',
            'Qual a taxa de cancelamento nos 3 primeiros meses de matrícula, como ela varia por unidade e plano, e quais fatores estão associados a ela?',
            'Quais dados existem no sistema da academia?',
            'Como fazer um dashboard bonito para a reunião de diretoria?',
          ],
          correct: 1,
          explanation: 'Uma boa pergunta de negócio é específica, mensurável e ligada à decisão (criar ou não o programa para novatos). As outras são descritivas ou vagas demais.',
        },
        {
          id: 'proj-planning-m1-e2', kind: 'answer', format: 'number',
          prompt: 'Para medir o problema você precisa de uma linha de base (baseline). Das matrículas de janeiro abaixo, qual percentual cancelou nos 3 primeiros meses? (responda só o número)',
          context: {
            table: {
              caption: 'Matrículas de janeiro por unidade',
              columns: ['Unidade', 'Matrículas', 'Cancelaram em até 3 meses'],
              rows: [['Centro', 220, 55], ['Bairro Alto', 180, 63], ['Litoral', 100, 22]],
            },
          },
          answers: [28],
          explanation: 'Some antes de dividir: (55 + 63 + 22) / (220 + 180 + 100) = 140 / 500 = 28%. A média das taxas por unidade daria um número errado porque as unidades têm tamanhos diferentes.',
        },
      ],
    },
    {
      id: 'proj-planning-m2',
      title: 'Escopo e Stakeholders',
      briefing: 'Todo mundo na empresa quer "só mais um gráfico". Sem escopo e sem saber quem decide, o projeto nunca termina.',
      exercises: [
        {
          id: 'proj-planning-m2-e1', kind: 'choice',
          prompt: 'Você tem 3 semanas para o projeto de cancelamento de novatos. Qual pedido faz mais sentido registrar como FORA do escopo desta entrega?',
          options: [
            'Calcular a taxa de cancelamento em 3 meses por unidade e por tipo de plano',
            'Comparar quem fez aula experimental com quem não fez',
            'Refazer todo o cadastro de equipamentos das unidades e criar um sistema de manutenção',
            'Definir com a diretoria o que conta como "cancelamento" (pedido formal ou 30 dias sem frequência)',
          ],
          correct: 2,
          explanation: 'O cadastro de equipamentos não ajuda a responder a pergunta sobre cancelamento de novatos. Registrá-lo como fora do escopo (e talvez como próximo projeto) protege o prazo.',
        },
        {
          id: 'proj-planning-m2-e2', kind: 'choice',
          prompt: 'No projeto, a diretora de operações decide sobre o programa, o time de TI cuida do banco de dados e os gerentes de unidade vão aplicar a ação. Como classificar a diretora de operações?',
          options: [
            'Dona dos dados (data owner): ela deve validar o dicionário de dados',
            'Usuária final: só precisa receber o dashboard pronto',
            'Patrocinadora e tomadora de decisão: define o objetivo, valida as métricas e aprova a recomendação',
            'Stakeholder secundária: pode ser informada só no fim',
          ],
          correct: 2,
          explanation: 'Quem toma a decisão com base no projeto precisa participar da definição do objetivo e das métricas. O TI é quem conhece os dados; os gerentes são os usuários da ação.',
        },
      ],
    },
    {
      id: 'proj-planning-m3',
      title: 'Hipóteses e Plano',
      briefing: 'Com a pergunta e o escopo definidos, chegou a hora de escrever hipóteses testáveis e o documento de abertura do projeto.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'proj-planning-m3-e1', kind: 'choice',
          prompt: 'Qual destas hipóteses é testável com os dados de matrícula, frequência e plano da academia?',
          options: [
            'Os alunos cancelam porque não gostam da academia',
            'Alunos que vão menos de 2 vezes por semana no primeiro mês cancelam em até 3 meses com mais frequência do que os que vão 2 vezes ou mais',
            'O mercado de academias vai crescer no próximo ano',
            'Um programa de acompanhamento vai resolver o problema',
          ],
          correct: 1,
          explanation: 'Uma hipótese testável define grupos, métrica e comparação que os dados disponíveis conseguem medir. "Não gostam" e "vai resolver" não têm como ser verificados com esses dados.',
        },
        {
          id: 'proj-planning-m3-e2', kind: 'deliverable', evidence: 'text',
          prompt: 'Escolha um tema para o SEU projeto de portfólio (um dataset público real: Kaggle, dados.gov.br, IBGE, etc.) e escreva o documento de abertura (project charter). Cole o texto como evidência.',
          checklist: [
            'Contexto e a decisão de negócio que o projeto apoia, em 2 ou 3 frases',
            'Uma pergunta de negócio principal e até 3 perguntas secundárias',
            'Métrica principal com fórmula explícita (ex.: churn = cancelamentos / clientes no início do mês)',
            'Escopo: o que está dentro e pelo menos 2 itens fora',
            'Stakeholders (quem decide, quem usa) e 2 ou 3 hipóteses testáveis',
          ],
        },
      ],
    },
  ],
  exam: exam('proj-planning', [
    { prompt: 'Qual é o primeiro passo de um projeto de dados bem conduzido?', options: ['Escolher a ferramenta de visualização', 'Entender a decisão de negócio e formular a pergunta', 'Baixar todos os dados disponíveis', 'Treinar um modelo de machine learning'], correct: 1, skill: 'Pergunta de negócio', explanation: 'Sem saber qual decisão o projeto apoia, não dá para escolher dados, métricas nem formato de entrega.' },
    { prompt: 'Uma métrica bem definida precisa ter:', options: ['Um nome bonito e uma cor no dashboard', 'Fórmula, fonte dos dados, periodicidade e um dono que concorda com a definição', 'Pelo menos 3 casas decimais', 'Comparação com concorrentes'], correct: 1, skill: 'Definição de métricas', explanation: 'Duas áreas com fórmulas diferentes para "cliente ativo" chegam a números diferentes. Definição explícita evita discussões sobre o número em vez da decisão.' },
    { prompt: 'O que é "scope creep"?', options: ['A redução do prazo pelo gestor', 'O crescimento descontrolado de pedidos durante o projeto, sem ajuste de prazo ou prioridade', 'Um erro de SQL', 'A fase de testes do dashboard'], correct: 1, skill: 'Escopo', explanation: 'Cada "só mais um gráfico" parece pequeno, mas somados atrasam a entrega. Registrar o que está fora do escopo é a defesa.' },
    { prompt: 'A receita cresceu 10% e o número de clientes cresceu 25%. O que isso indica sobre a receita por cliente?', options: ['Cresceu', 'Ficou igual', 'Caiu', 'Não é possível dizer nada'], correct: 2, skill: 'Métricas de apoio', explanation: '1,10 / 1,25 = 0,88: a receita por cliente caiu cerca de 12%. Métricas de razão revelam o que o total esconde.' },
    { prompt: 'Qual hipótese está bem formulada para um projeto de e-commerce?', options: ['Os clientes são infelizes', 'Pedidos com frete acima de R$ 30 têm taxa de abandono de carrinho maior do que pedidos com frete menor', 'O site é ruim', 'Vamos vender mais no ano que vem'], correct: 1, skill: 'Hipóteses', explanation: 'Ela define grupos comparáveis (frete acima/abaixo de R$ 30) e uma métrica observável (taxa de abandono).' },
  ]),
}

const data: StageDef = {
  id: 'proj-data',
  name: 'Dados',
  subtitle: 'O Escriba dos Registros',
  description: 'Obtenha e entenda os dados: granularidade, dicionário de dados, perfil das tabelas e problemas de qualidade, usando SQL nos Registros de Eldoria.',
  narrative: 'Com o mapa em mãos, você chega aos arquivos de Eldoria. O Escriba avisa: nenhum registro é confiável até ser lido, contado e questionado.',
  artKey: 'database',
  published: true,
  xpReward: 95,
  coinReward: 34,
  boss: theCorruptedLedger,
  missions: [
    {
      id: 'proj-data-m1',
      title: 'Conhecer o Terreno',
      briefing: 'O conselho de Eldoria contratou você para analisar vendas e devoluções. Antes de calcular qualquer coisa, entenda a estrutura das tabelas.',
      exercises: [
        {
          id: 'proj-data-m1-e1', dataset: K,
          prompt: 'Comece o dicionário de dados: liste o nome (column_name) e o tipo (data_type) de cada coluna da tabela sales, consultando information_schema.columns.',
          expectedColumns: ['column_name', 'data_type'],
          solution: "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'sales'",
        },
        {
          id: 'proj-data-m1-e2', kind: 'choice',
          prompt: 'A tabela sales tem sale_id, sale_date, store_id, seller_id, customer_id, product_id, quantity, unit_price e total. Qual é a granularidade (o que cada linha representa)?',
          options: [
            'Um cliente',
            'Um dia de vendas de uma loja',
            'Uma venda de um produto, em certa quantidade, para um cliente, em uma loja e data',
            'Um produto do catálogo',
          ],
          correct: 2,
          explanation: 'Cada linha tem um sale_id único e um único product_id: é uma transação de um produto. Saber a granularidade evita somar coisas no nível errado.',
        },
      ],
    },
    {
      id: 'proj-data-m2',
      title: 'Perfil das Tabelas',
      briefing: 'Contar linhas e procurar ausências é o exame de sangue de um dataset. Faça o perfil antes de confiar nos números.',
      exercises: [
        {
          id: 'proj-data-m2-e1', dataset: K,
          prompt: "Monte o perfil de volume: uma linha por tabela com o nome da tabela (tabela, escrito em minúsculas como no banco: stores, sellers, products, customers, sales, returns) e a quantidade de linhas (linhas).",
          expectedColumns: ['tabela', 'linhas'],
          solution: `SELECT 'stores' AS tabela, COUNT(*) AS linhas FROM stores
UNION ALL SELECT 'sellers', COUNT(*) FROM sellers
UNION ALL SELECT 'products', COUNT(*) FROM products
UNION ALL SELECT 'customers', COUNT(*) FROM customers
UNION ALL SELECT 'sales', COUNT(*) FROM sales
UNION ALL SELECT 'returns', COUNT(*) FROM returns`,
        },
        {
          id: 'proj-data-m2-e2', dataset: K,
          prompt: 'Verifique a integridade do cadastro: liste customer_id e name dos clientes que nunca fizeram nenhuma compra.',
          expectedColumns: ['customer_id', 'name'],
          solution: 'SELECT c.customer_id, c.name FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id WHERE s.sale_id IS NULL',
        },
      ],
    },
    {
      id: 'proj-data-m3',
      title: 'O Livro das Regras',
      briefing: 'Devoluções podem ser totais ou parciais, e isso muda o faturamento líquido. Entenda a regra e registre tudo no dicionário de dados.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'proj-data-m3-e1', dataset: K,
          prompt: "Para cada devolução, mostre return_id, refund, o total da venda original (total) e a coluna tipo: 'total' quando o reembolso é igual ao valor da venda e 'parcial' caso contrário.",
          expectedColumns: ['return_id', 'refund', 'total', 'tipo'],
          solution: "SELECT r.return_id, r.refund, s.total, CASE WHEN r.refund = s.total THEN 'total' ELSE 'parcial' END AS tipo FROM returns r JOIN sales s ON s.sale_id = r.sale_id",
        },
        {
          id: 'proj-data-m3-e2', kind: 'deliverable', evidence: 'text',
          prompt: 'Escreva o dicionário de dados do dataset do SEU projeto de portfólio (o mesmo do project charter). Cole o texto ou uma tabela em Markdown como evidência.',
          checklist: [
            'Fonte dos dados (link ou origem), período coberto e data de extração',
            'Granularidade de cada tabela (o que uma linha representa) e sua chave',
            'Para cada coluna usada: nome, tipo, descrição em linguagem de negócio e unidade/formato',
            'Problemas de qualidade encontrados (nulos, duplicatas, valores inválidos) com contagem',
            'A decisão de tratamento para cada problema (remover, corrigir, manter e sinalizar) e o porquê',
          ],
        },
      ],
    },
  ],
  exam: exam('proj-data', [
    { prompt: 'O que um dicionário de dados deve conter, no mínimo?', options: ['Apenas o nome das tabelas', 'Nome, tipo e significado de negócio de cada coluna, além da granularidade e da chave de cada tabela', 'As consultas SQL usadas na análise', 'Os gráficos do dashboard'], correct: 1, skill: 'Dicionário de dados', explanation: 'O dicionário permite que outra pessoa entenda e reutilize os dados sem precisar perguntar ao autor.' },
    { prompt: 'Você somou a coluna total de uma tabela de itens de pedido e comparou com o total de pedidos do ERP: deu o dobro. Qual a causa mais provável?', options: ['Erro de arredondamento', 'O valor do pedido se repete em cada item (granularidade diferente), gerando dupla contagem', 'O ERP está errado', 'Faltou um ORDER BY'], correct: 1, skill: 'Granularidade', explanation: 'Quando um valor do nível "pedido" aparece repetido no nível "item", somar duplica o resultado. Sempre confira a granularidade.' },
    { prompt: 'Uma coluna de idade tem valores 0, 150 e -3. Qual dimensão de qualidade está em jogo?', options: ['Completude', 'Unicidade', 'Validade', 'Atualidade'], correct: 2, skill: 'Dimensões de qualidade', explanation: 'Os valores existem (não são nulos), mas estão fora do intervalo plausível: é um problema de validade.' },
    { prompt: 'Qual consulta encontra clientes sem nenhuma compra?', options: ['SELECT * FROM customers c JOIN sales s ON s.customer_id = c.customer_id WHERE s.sale_id IS NULL', 'SELECT * FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id WHERE s.sale_id IS NULL', 'SELECT * FROM sales WHERE customer_id IS NULL', 'SELECT DISTINCT customer_id FROM sales'], correct: 1, skill: 'Anti-join', explanation: 'O LEFT JOIN mantém todos os clientes; os que não têm venda ficam com as colunas de sales nulas.' },
    { prompt: 'Você encontrou 2% de linhas com valor nulo em uma coluna importante. O que fazer?', options: ['Apagar todas as linhas e não comentar', 'Preencher com zero sempre', 'Investigar a causa, escolher um tratamento justificado e documentar a decisão e o impacto no resultado', 'Ignorar, porque 2% é pouco'], correct: 2, skill: 'Tratamento de nulos', explanation: 'O tratamento certo depende da causa. O que não pode é a decisão ficar invisível para quem lê a análise.' },
  ]),
}

const analysis: StageDef = {
  id: 'proj-analysis',
  name: 'Análise',
  subtitle: 'O Observatório de Eldoria',
  description: 'Faça a análise exploratória e de negócio: tendências, mix de produtos, faturamento líquido e taxas, e transforme números em conclusões e recomendações.',
  narrative: 'Do alto do Observatório, os registros viram padrões. Mas o Astrônomo-Mor só aceita uma conclusão quando ela vem com o número que a sustenta e a ação que ela sugere.',
  artKey: 'observatory',
  published: true,
  xpReward: 110,
  coinReward: 38,
  boss: theInsightAutomaton,
  missions: [
    {
      id: 'proj-analysis-m1',
      title: 'Tendência no Tempo',
      briefing: 'O conselho quer saber se o reino está vendendo mais ou menos ao longo do semestre.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'proj-analysis-m1-e1', dataset: K, ordered: true,
          prompt: "Mostre o faturamento bruto por mês: mes (no formato 'YYYY-MM') e faturamento (soma de total), em ordem cronológica.",
          expectedColumns: ['mes', 'faturamento'],
          solution: "SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1 ORDER BY 1",
        },
        {
          id: 'proj-analysis-m1-e2', kind: 'answer', format: 'number',
          prompt: 'Usando o resultado mensal, qual foi a variação percentual do faturamento de maio em relação a abril? (arredonde para o inteiro mais próximo, use sinal negativo se for queda)',
          context: {
            table: {
              caption: 'Faturamento mensal de Eldoria',
              columns: ['mes', 'faturamento'],
              rows: [['2026-01', 6474.8], ['2026-02', 5842.8], ['2026-03', 6940.0], ['2026-04', 5442.9], ['2026-05', 4735.2], ['2026-06', 6716.0]],
            },
          },
          answers: [-13],
          explanation: '(4735,20 - 5442,90) / 5442,90 = -0,130, ou seja, queda de 13%. Variação percentual é sempre (novo - antigo) / antigo.',
        },
      ],
    },
    {
      id: 'proj-analysis-m2',
      title: 'O Mix de Categorias',
      briefing: 'Quais categorias sustentam o reino? Volume e valor contam histórias diferentes.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'proj-analysis-m2-e1', dataset: K, ordered: true,
          prompt: 'Para cada categoria de produto, mostre categoria, faturamento (soma de total), qtd_vendas (número de vendas) e ticket_medio (faturamento / qtd_vendas), da categoria de maior faturamento para a de menor.',
          expectedColumns: ['categoria', 'faturamento', 'qtd_vendas', 'ticket_medio'],
          solution: 'SELECT p.category AS categoria, SUM(s.total) AS faturamento, COUNT(*) AS qtd_vendas, SUM(s.total) / COUNT(*) AS ticket_medio FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category ORDER BY faturamento DESC',
        },
        {
          id: 'proj-analysis-m2-e2', kind: 'choice',
          prompt: 'Poções têm o maior número de vendas (37) mas um dos menores faturamentos (R$ 4.274,10); Armaduras lideram o faturamento (R$ 11.508,00) com 25 vendas. Qual conclusão é a mais bem sustentada?',
          context: {
            table: {
              caption: 'Resumo por categoria',
              columns: ['categoria', 'faturamento', 'qtd_vendas'],
              rows: [['Armaduras', 11508.0, 25], ['Artefatos', 9485.0, 11], ['Armas', 7670.0, 21], ['Poções', 4274.1, 37], ['Pergaminhos', 3214.6, 26]],
            },
          },
          options: [
            'Poções devem ser retiradas do catálogo porque faturam pouco',
            'Poções geram tráfego (muitas vendas de ticket baixo) e Armaduras/Artefatos geram valor; vale testar ofertas que levem quem compra Poções a itens de ticket maior',
            'Artefatos são a categoria mais importante porque têm o maior ticket, então todo o estoque deve ir para eles',
            'As categorias têm desempenho igual, porque todas venderam',
          ],
          correct: 1,
          explanation: 'Volume e valor respondem perguntas diferentes. A recomendação boa aproveita os dois papéis e propõe uma ação testável, em vez de cortar ou concentrar tudo.',
        },
      ],
    },
    {
      id: 'proj-analysis-m3',
      title: 'Do Bruto ao Líquido',
      briefing: 'Faturamento bruto engana quando há devoluções. O conselho quer saber quanto realmente ficou em cada loja.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'proj-analysis-m3-e1', dataset: K,
          prompt: 'Para cada store_id, mostre faturamento_bruto (soma de total), reembolsos (soma de refund das devoluções das vendas da loja, 0 se não houver) e faturamento_liquido (bruto - reembolsos).',
          expectedColumns: ['store_id', 'faturamento_bruto', 'reembolsos', 'faturamento_liquido'],
          solution: 'SELECT s.store_id, SUM(s.total) AS faturamento_bruto, COALESCE(SUM(r.refund), 0) AS reembolsos, SUM(s.total) - COALESCE(SUM(r.refund), 0) AS faturamento_liquido FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id',
        },
        {
          id: 'proj-analysis-m3-e2', kind: 'answer', format: 'number',
          prompt: 'Com o resultado acima, qual loja (store_id) tem a maior taxa de reembolso (reembolsos / faturamento bruto)? Ela também é a de maior faturamento bruto: um alerta que só a taxa revela.',
          context: {
            table: {
              caption: 'Bruto e reembolsos por loja',
              columns: ['store_id', 'faturamento_bruto', 'reembolsos'],
              rows: [[1, 5358.8, 198.0], [2, 6070.9, 140.0], [3, 8723.3, 1772.6], [4, 6922.6, 674.6], [5, 4950.6, 152.0], [6, 4125.5, 179.8]],
            },
          },
          answers: [3],
          explanation: 'A loja 3 devolve R$ 1.772,60 de R$ 8.723,30, cerca de 20%, contra menos de 10% nas demais. Olhar só o bruto colocaria a loja 3 como exemplo, quando ela precisa de investigação.',
        },
      ],
    },
  ],
  exam: exam('proj-analysis', [
    { prompt: 'Qual é a diferença entre análise exploratória e análise explicativa?', options: ['Nenhuma, são sinônimos', 'A exploratória é para você descobrir padrões; a explicativa comunica ao público só o que sustenta a conclusão', 'A exploratória usa SQL e a explicativa usa Python', 'A explicativa vem antes da exploratória'], correct: 1, skill: 'EDA vs explicação', explanation: 'Na exploração você testa muitas coisas; na entrega você mostra só o que ajuda a decisão.' },
    { prompt: 'A loja A faturou R$ 100 mil e a loja B R$ 60 mil. Para dizer qual "performa melhor", o que falta?', options: ['Nada, A é melhor', 'Normalizar: por exemplo, faturamento por m², por vendedor, ou atingimento da meta, e considerar devoluções', 'Saber a cor do logotipo', 'Fazer um gráfico de pizza'], correct: 1, skill: 'Comparações justas', explanation: 'Totais absolutos favorecem quem é maior. Taxas e métricas normalizadas permitem comparação justa.' },
    { prompt: 'Vendas de sorvete e afogamentos crescem juntos no verão. O que isso mostra?', options: ['Sorvete causa afogamentos', 'Correlação provavelmente explicada por uma terceira variável (temperatura), não causalidade', 'Que os dados estão errados', 'Que é preciso proibir sorvete'], correct: 1, skill: 'Correlação e causalidade', explanation: 'Uma variável de confusão (calor) aumenta as duas coisas. Correlação sozinha não prova causa.' },
    { prompt: 'Qual frase é uma recomendação acionável?', options: ['As vendas variam bastante', 'A loja 3 tem taxa de reembolso de 20%, o dobro da média: auditar os motivos das devoluções da loja 3 nas próximas 2 semanas antes de enviar mais estoque', 'Os dados são interessantes', 'Precisamos de mais dados'], correct: 1, skill: 'Recomendações', explanation: 'Uma recomendação acionável tem a evidência, a ação, o responsável implícito e um prazo.' },
    { prompt: 'A média do ticket é R$ 300, mas a mediana é R$ 90. O que isso sugere?', options: ['Os dados estão errados', 'Distribuição assimétrica: poucas compras muito grandes puxam a média para cima', 'A média e a mediana deveriam ser iguais', 'A maioria das compras é acima de R$ 300'], correct: 1, skill: 'Estatística descritiva', explanation: 'Quando a média é bem maior que a mediana, há valores extremos à direita. A mediana representa melhor a compra típica.' },
  ]),
}

const dashboard: StageDef = {
  id: 'proj-dashboard',
  name: 'Dashboard',
  subtitle: 'O Salão dos Painéis',
  description: 'Construa o dashboard do projeto: escolha KPIs, defina o público, monte um layout com hierarquia e escolha visuais que respondem perguntas.',
  narrative: 'No Salão dos Painéis, mil telas brilham e quase nenhuma é olhada. Os artesãos do salão ensinam que um painel bom se lê em 5 segundos e leva a uma decisão.',
  artKey: 'dashboard',
  published: true,
  xpReward: 125,
  coinReward: 42,
  boss: theVanityMask,
  missions: [
    {
      id: 'proj-dashboard-m1',
      title: 'Os KPIs Certos',
      briefing: 'Um dashboard começa pela lista curta de indicadores que respondem à pergunta do projeto.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'proj-dashboard-m1-e1', kind: 'choice',
          prompt: 'O dashboard é para o gerente de operações de um e-commerce acompanhar se as entregas estão no prazo. Qual conjunto de KPIs é o mais adequado para a primeira linha do painel?',
          options: [
            'Seguidores no Instagram, visitas ao site e curtidas',
            '% de pedidos entregues no prazo, prazo médio de entrega (dias), pedidos atrasados em aberto, cada um com comparação à meta ou ao mês anterior',
            'Receita total, lucro e número de funcionários',
            'Todas as 25 métricas disponíveis no banco, para não faltar nada',
          ],
          correct: 1,
          explanation: 'KPIs devem estar ligados à pergunta do público (entregas no prazo) e vir com referência (meta ou período anterior) para indicar se o número é bom ou ruim.',
        },
        {
          id: 'proj-dashboard-m1-e2', kind: 'answer', format: 'number',
          prompt: 'Calcule o KPI "% de entregas no prazo" de setembro para o cartão do painel (2 casas decimais).',
          context: {
            table: {
              caption: 'Entregas de setembro',
              columns: ['Status', 'Pedidos'],
              rows: [['No prazo', 1843], ['Atrasado até 2 dias', 212], ['Atrasado 3+ dias', 95]],
            },
          },
          answers: [85.72],
          explanation: '1843 / (1843 + 212 + 95) = 1843 / 2150 = 85,72%. O denominador é o total de pedidos entregues, incluindo todos os atrasados.',
        },
      ],
    },
    {
      id: 'proj-dashboard-m2',
      title: 'Layout e Visuais',
      briefing: 'Com os KPIs definidos, decida onde cada coisa fica e qual gráfico conta cada parte da história.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'proj-dashboard-m2-e1', kind: 'choice',
          prompt: 'Você quer mostrar a evolução do % de entregas no prazo nos últimos 12 meses. Qual visual usar?',
          options: [
            'Gráfico de pizza com uma fatia por mês',
            'Gráfico de linha com os 12 meses no eixo X e uma linha de referência da meta',
            'Tabela com 12 colunas e cores aleatórias',
            'Cartão com o valor do último mês apenas',
          ],
          correct: 1,
          explanation: 'Linhas mostram tendência ao longo do tempo; a linha de meta indica quando o desempenho ficou abaixo do esperado.',
        },
        {
          id: 'proj-dashboard-m2-e2', kind: 'choice',
          prompt: 'Qual princípio de layout faz o leitor encontrar primeiro o que importa?',
          options: [
            'Colocar os gráficos mais coloridos no centro',
            'Distribuir os visuais em ordem alfabética',
            'Seguir a leitura em Z/F: KPIs principais no topo à esquerda, depois os gráficos de explicação e, por último, os detalhes e filtros',
            'Encher a tela para não sobrar espaço em branco',
          ],
          correct: 2,
          explanation: 'Leitores ocidentais começam no canto superior esquerdo. Hierarquia visual e espaço em branco guiam o olhar do resumo para o detalhe.',
        },
      ],
    },
    {
      id: 'proj-dashboard-m3',
      title: 'Publicar o Painel',
      briefing: 'Um dashboard que só existe no seu computador não ajuda ninguém. Hora de construir e publicar o painel do seu projeto.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'proj-dashboard-m3-e1', kind: 'choice',
          prompt: 'Seu dashboard terá dados públicos e vai para o portfólio. Qual forma de publicação permite que um recrutador o veja sem instalar nada nem ter conta corporativa?',
          options: [
            'Enviar o arquivo .pbix por e-mail',
            'Publicar no Tableau Public, Looker Studio ou "Publicar na Web" do Power BI e colocar o link e prints no README',
            'Tirar foto da tela com o celular',
            'Compartilhar o workspace corporativo da empresa onde você trabalha',
          ],
          correct: 1,
          explanation: 'Plataformas de publicação pública abrem no navegador. Nunca use "Publicar na Web" com dados confidenciais: o link fica aberto para qualquer pessoa.',
        },
        {
          id: 'proj-dashboard-m3-e2', kind: 'deliverable', evidence: 'url',
          prompt: 'Construa e publique o dashboard do SEU projeto (Power BI "Publicar na Web", Tableau Public ou Looker Studio). Envie o link público.',
          checklist: [
            'Título com a pergunta de negócio e data de atualização dos dados',
            'No máximo 4 ou 5 KPIs no topo, cada um com referência (meta ou período anterior)',
            'Visuais escolhidos pela pergunta (linha para tempo, barras para comparação), sem pizza 3D nem gauges',
            'Filtros úteis (período, segmento) e rótulos/legendas legíveis',
            'Link testado em uma janela anônima, sem login',
          ],
        },
      ],
    },
  ],
  exam: exam('proj-dashboard', [
    { prompt: 'Qual a diferença entre um KPI e uma métrica qualquer?', options: ['Nenhuma', 'O KPI está ligado a um objetivo e tem meta ou referência; nem toda métrica é indicador-chave', 'O KPI sempre é financeiro', 'O KPI é calculado em DAX'], correct: 1, skill: 'KPIs', explanation: 'Um KPI indica se o objetivo está sendo atingido. Métricas de vaidade, como curtidas, raramente guiam decisões.' },
    { prompt: 'Para comparar o faturamento de 12 categorias, qual visual é mais eficiente?', options: ['Pizza com 12 fatias', 'Barras horizontais ordenadas do maior para o menor', 'Mapa', 'Gráfico de dispersão'], correct: 1, skill: 'Escolha de visual', explanation: 'O olho compara comprimentos alinhados com muito mais precisão do que ângulos de fatias.' },
    { prompt: 'Um dashboard para a diretoria e outro para analistas devem diferir em:', options: ['Nada', 'Nível de detalhe: diretoria vê resumo e exceções; analistas precisam de detalhe e filtros para investigar', 'Só na paleta de cores', 'Diretores preferem tabelas grandes'], correct: 1, skill: 'Público', explanation: 'O mesmo dado serve públicos diferentes em níveis diferentes. Conheça quem vai usar antes de desenhar.' },
    { prompt: 'Por que mostrar "R$ 1,2 mi" sozinho em um cartão é fraco?', options: ['Porque deveria ter 2 casas decimais', 'Porque sem referência (meta, mês anterior, ano anterior) o leitor não sabe se é bom ou ruim', 'Porque cartões são proibidos em dashboards', 'Porque o valor deveria estar em dólar'], correct: 1, skill: 'Contexto do KPI', explanation: 'Números ganham significado com comparação. Adicione variação e meta ao cartão.' },
    { prompt: 'Uso de cor em dashboard: qual prática é a melhor?', options: ['Uma cor diferente para cada visual', 'Cor neutra para o contexto e uma cor de destaque só para o que exige atenção, mantendo o significado consistente', 'Vermelho e verde em todos os gráficos', 'Gradientes coloridos para chamar atenção'], correct: 1, skill: 'Cor e destaque', explanation: 'Cor é um sinal. Se tudo é colorido, nada se destaca. Lembre também de daltonismo: não dependa só de vermelho/verde.' },
  ]),
}

const portfolio: StageDef = {
  id: 'proj-portfolio',
  name: 'Portfólio',
  subtitle: 'A Biblioteca dos Projetos Publicados',
  description: 'Organize o repositório, use Git e GitHub direito, escreva um README que vende o projeto em 30 segundos e publique com segurança.',
  narrative: 'Na Biblioteca dos Projetos Publicados, só entram obras que outra pessoa consegue ler, rodar e entender sem o autor por perto. A serpente que guarda a porta sente o cheiro de segredos esquecidos no código.',
  artKey: 'book',
  published: true,
  xpReward: 140,
  coinReward: 46,
  boss: portfolioBoss,
  nightmare: repositoryNightmare,
  missions: [
    {
      id: 'proj-portfolio-m1',
      title: 'O Repositório',
      briefing: 'Todo projeto de portfólio mora em um repositório organizado e seguro.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'proj-portfolio-m1-e1', kind: 'choice',
          prompt: 'Qual estrutura de repositório é a mais adequada para um projeto de análise?',
          options: [
            'Todos os arquivos na raiz: notebooks, CSVs, prints e o .pbix',
            'Uma pasta "coisas" com tudo dentro',
            'README.md na raiz, data/ (com README de fonte; dados grandes ou sensíveis fora do Git), notebooks/ ou sql/ numerados na ordem de execução, dashboard/, images/ e requirements.txt',
            'Um único notebook enorme com dados embutidos',
          ],
          correct: 2,
          explanation: 'Uma estrutura previsível permite que outra pessoa entenda a ordem do trabalho e reproduza a análise.',
        },
        {
          id: 'proj-portfolio-m1-e2', kind: 'deliverable', evidence: 'url',
          prompt: 'Crie no GitHub o repositório público do SEU projeto, com a estrutura de pastas e pelo menos 3 commits com mensagens descritivas. Envie o link do repositório.',
          checklist: [
            'Nome do repositório descritivo em kebab-case (ex.: analise-churn-assinaturas)',
            'Pastas organizadas (data/, sql/ ou notebooks/, images/) e requirements.txt quando houver Python',
            '.gitignore incluindo .env, arquivos grandes e dados pessoais',
            'Pelo menos 3 commits com mensagens no formato verbo + o que mudou',
            'Descrição curta e tópicos (topics) preenchidos na página do repositório',
          ],
        },
      ],
    },
    {
      id: 'proj-portfolio-m2',
      title: 'Os Feitiços do Git',
      briefing: 'Git é o diário do projeto. Quem sabe usá-lo trabalha em equipe sem medo.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'proj-portfolio-m2-e1', kind: 'answer',
          prompt: 'Você editou o README.md e quer prepará-lo (colocar na staging area) para o próximo commit. Qual comando completo você executa?',
          answers: ['git add README.md', 'git add ./README.md'],
          explanation: 'git add move a alteração para a staging area; depois, git commit -m "mensagem" grava e git push envia para o GitHub.',
        },
        {
          id: 'proj-portfolio-m2-e2', kind: 'choice',
          prompt: 'Você commitou um arquivo clientes.csv com CPFs e já fez push para um repositório público. O que é correto afirmar?',
          options: [
            'Basta rodar git rm clientes.csv e fazer um novo commit: o arquivo some do GitHub',
            'O arquivo continua no histórico; é preciso reescrever o histórico (ex.: git filter-repo) ou recriar o repositório, avisar quem for responsável pelos dados e adicioná-lo ao .gitignore',
            'Basta tornar o repositório privado e público de novo',
            'Não há problema, CPFs não são dados pessoais',
          ],
          correct: 1,
          explanation: 'Commits antigos guardam o arquivo. CPF é dado pessoal pela LGPD, então o vazamento exige remoção do histórico e comunicação a quem responde pelos dados.',
        },
      ],
    },
    {
      id: 'proj-portfolio-m3',
      title: 'O README que Vende',
      briefing: 'O recrutador lê seu README por 30 segundos. Ele precisa sair sabendo o problema, o que você fez e o resultado.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'proj-portfolio-m3-e1', kind: 'choice',
          prompt: 'Qual ordem de seções funciona melhor em um README de projeto de dados para portfólio?',
          options: [
            'Instalação → Licença → Ferramentas → (no fim) Resultados',
            'Título + resumo com o resultado principal → Contexto e pergunta → Dados → Metodologia → Principais insights e recomendações → Dashboard/prints → Como reproduzir → Próximos passos e limitações',
            'Agradecimentos → Biografia do autor → Ferramentas',
            'Só os links, sem texto',
          ],
          correct: 1,
          explanation: 'A pirâmide invertida coloca o mais importante primeiro: o leitor apressado vê o resultado, e quem quer detalhes encontra metodologia e reprodução depois.',
        },
        {
          id: 'proj-portfolio-m3-e2', kind: 'deliverable', evidence: 'url',
          prompt: 'Escreva o README.md do SEU projeto e publique no repositório. Envie o link do README no GitHub.',
          checklist: [
            'Abertura de 2 ou 3 linhas com o problema e o principal resultado em número',
            'Seções de contexto/pergunta, dados (fonte e link), metodologia e insights com recomendações',
            'Print ou GIF do dashboard e link para a versão publicada',
            'Instruções de reprodução (como obter os dados e rodar o código)',
            'Limitações da análise e próximos passos',
          ],
        },
      ],
    },
  ],
  exam: exam('proj-portfolio', [
    { prompt: 'O que o arquivo .gitignore faz?', options: ['Apaga arquivos do computador', 'Lista arquivos e pastas que o Git não deve rastrear, como .env, caches e dados sensíveis', 'Esconde o repositório no GitHub', 'Ignora erros de commit'], correct: 1, skill: '.gitignore', explanation: 'Arquivos listados no .gitignore não entram no staging. Atenção: ele não remove o que já foi commitado.' },
    { prompt: 'Qual a ordem do fluxo básico para enviar uma alteração ao GitHub?', options: ['git push → git add → git commit', 'git commit → git add → git push', 'git add → git commit → git push', 'git clone → git push → git add'], correct: 2, skill: 'Fluxo do Git', explanation: 'add prepara, commit grava no histórico local e push envia para o repositório remoto.' },
    { prompt: 'Qual é a melhor mensagem de commit?', options: ['"update"', '"Corrige cálculo do ticket médio excluindo pedidos cancelados"', '"asdfgh"', '"mudanças"'], correct: 1, skill: 'Commits', explanation: 'Mensagens descritivas transformam o histórico em documentação: dá para entender o que mudou sem abrir o código.' },
    { prompt: 'Seu dataset original tem 2 GB. Como lidar com ele no repositório?', options: ['Commitar mesmo assim', 'Deixar fora do Git (no .gitignore), explicar no README onde baixar e incluir, se útil, uma amostra pequena', 'Dividir em 100 arquivos para caber', 'Converter para PDF'], correct: 1, skill: 'Dados no repositório', explanation: 'O GitHub bloqueia arquivos acima de 100 MB, e repositórios pesados são ruins de clonar. Documente a origem e mantenha uma amostra.' },
    { prompt: 'Para que serve fixar (pin) repositórios no perfil do GitHub?', options: ['Para impedir que outros os vejam', 'Para destacar até 6 repositórios no topo do perfil, mostrando seus melhores projetos ao recrutador', 'Para fazer backup', 'Para receber estrelas automaticamente'], correct: 1, skill: 'Publicação', explanation: 'Os repositórios fixados são a vitrine do perfil. Fixe projetos completos com README, não exercícios de curso.' },
  ]),
}

const finalStage: StageDef = {
  id: 'proj-final',
  name: 'Projeto Final',
  subtitle: 'A Forja do Projeto Completo',
  description: 'Una tudo em um projeto ponta a ponta: pergunta, dados, análise, dashboard, README, publicação e apresentação executiva.',
  narrative: 'No centro do Project Realm arde a Forja. Ali, cada etapa aprendida vira uma peça da armadura. Só quem entrega o projeto inteiro, do pedido vago à recomendação publicada, enfrenta o dragão que devora projetos pela metade.',
  artKey: 'rocket',
  published: true,
  xpReward: 150,
  coinReward: 50,
  boss: projectFinalBoss,
  nightmare: devourerNightmare,
  missions: [
    {
      id: 'proj-final-m1',
      title: 'Do Pedido à Pergunta',
      briefing: 'Um novo cliente chega com um problema. Você vai conduzir o projeto inteiro, começando pelas decisões de enquadramento.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'proj-final-m1-e1', kind: 'choice',
          prompt: 'Uma rede de farmácias diz: "nossos remédios vencem no estoque". Qual plano de projeto é o mais completo?',
          options: [
            'Fazer um gráfico de estoque por loja e enviar',
            'Pergunta: quais produtos e lojas concentram perdas por vencimento e quanto isso custa? Métrica: R$ perdidos / R$ em estoque. Dados: estoque, validade, vendas. Entrega: análise + dashboard + recomendação de redistribuição entre lojas',
            'Pedir todos os dados da empresa e ver o que aparece',
            'Treinar uma rede neural para prever vendas',
          ],
          correct: 1,
          explanation: 'O plano completo conecta pergunta, métrica com fórmula, dados necessários e formato de entrega ligado a uma ação.',
        },
        {
          id: 'proj-final-m1-e2', kind: 'answer', format: 'number',
          prompt: 'No último trimestre, a farmácia descartou R$ 18.600 em produtos vencidos, com estoque médio de R$ 620.000. Qual a taxa de perda por vencimento, em %? (2 casas decimais)',
          answers: [3],
          explanation: '18.600 / 620.000 = 0,03 = 3,00%. Essa é a linha de base para medir se a redistribuição funcionou.',
        },
      ],
    },
    {
      id: 'proj-final-m2',
      title: 'Da Análise à Recomendação',
      briefing: 'Com a análise pronta, você precisa transformar resultados em uma história que convence quem decide.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'proj-final-m2-e1', kind: 'answer', format: 'number',
          prompt: 'A análise mostrou que 3 lojas concentram 70% da perda trimestral de R$ 18.600. Se a redistribuição reduzir pela metade a perda dessas 3 lojas, quantos reais por trimestre a rede economiza?',
          answers: [6510],
          explanation: '70% de 18.600 = 13.020; metade disso = 6.510 reais por trimestre. Estimar o impacto em dinheiro ajuda a diretoria a priorizar.',
        },
        {
          id: 'proj-final-m2-e2', kind: 'choice',
          prompt: 'Qual estrutura de apresentação executiva (5 minutos) funciona melhor?',
          options: [
            'Começar pela metodologia e pelo código, terminar com os resultados se der tempo',
            'Resposta primeiro: recomendação e impacto em R$ → 2 ou 3 evidências que a sustentam → riscos e limitações → próximo passo e o que se pede da diretoria',
            'Mostrar todos os 30 gráficos explorados, para provar o esforço',
            'Ler o README em voz alta',
          ],
          correct: 1,
          explanation: 'Executivos querem a conclusão e o que precisam decidir. Evidências e limitações sustentam a recomendação; a metodologia fica no apêndice.',
        },
      ],
    },
    {
      id: 'proj-final-m3',
      title: 'A Entrega Completa',
      briefing: 'Chegou a hora de entregar o projeto ponta a ponta no seu portfólio, pronto para ser enviado a qualquer recrutador.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'proj-final-m3-e1', kind: 'deliverable', evidence: 'url',
          prompt: 'Finalize e publique o SEU projeto completo no GitHub. Envie o link do repositório final.',
          checklist: [
            'README com problema, pergunta, resultado principal em número e recomendação',
            'Código da análise (SQL e/ou notebooks) organizado e executável na ordem indicada',
            'Dicionário de dados e decisões de limpeza documentadas',
            'Link do dashboard publicado e prints no README',
            'Repositório fixado (pinned) no seu perfil do GitHub',
          ],
        },
        {
          id: 'proj-final-m3-e2', kind: 'deliverable', evidence: 'text',
          prompt: 'Escreva o resumo executivo do SEU projeto (no máximo 1 página), como se fosse enviado à diretoria. Cole o texto.',
          checklist: [
            'Primeira frase com a recomendação principal e o impacto estimado',
            '2 ou 3 achados com números que sustentam a recomendação',
            'Limitações dos dados e da análise, em linguagem simples',
            'Próximos passos concretos com responsável ou prazo',
          ],
        },
      ],
    },
  ],
  exam: exam('proj-final', [
    { prompt: 'Qual sequência representa um projeto de dados ponta a ponta?', options: ['Dashboard → dados → pergunta', 'Pergunta e escopo → dados e qualidade → análise → dashboard/comunicação → documentação e publicação', 'Modelo → pergunta → README', 'Dados → modelo → publicação'], correct: 1, skill: 'Ciclo do projeto', explanation: 'Cada etapa depende da anterior; começar pela ferramenta costuma gerar painéis que não respondem nada.' },
    { prompt: 'Uma análise mostrou que clientes que usam o app gastam 40% mais. O que dizer à diretoria?', options: ['O app faz os clientes gastarem 40% mais', 'Há associação: clientes que usam o app gastam mais, mas quem já gasta mais pode ser quem baixa o app; um teste controlado mediria o efeito causal', 'Os dados estão errados', 'Que é preciso obrigar todos a usar o app'], correct: 1, skill: 'Correlação e causalidade', explanation: 'Sem experimento, a diferença pode ser autosseleção. Comunique a evidência com o nível de certeza correto.' },
    { prompt: 'Por que documentar as limitações da análise?', options: ['Para parecer humilde', 'Para que a decisão seja tomada sabendo o grau de confiança e para orientar os próximos passos', 'Porque é obrigatório por lei', 'Não se deve documentar limitações'], correct: 1, skill: 'Limitações', explanation: 'Limitações bem escritas aumentam a credibilidade e evitam que a análise seja usada fora do seu alcance.' },
    { prompt: 'Qual destes projetos de portfólio chama mais atenção de um recrutador de vaga júnior?', options: ['Análise do Titanic igual a milhares de outras', 'Projeto com dado real e pergunta de negócio clara, SQL + dashboard publicado, README com resultado em número e recomendação', 'Repositório com 40 exercícios de curso', 'Um notebook sem README'], correct: 1, skill: 'Portfólio', explanation: 'Recrutadores procuram evidência de raciocínio de negócio e comunicação, não só sintaxe.' },
    { prompt: 'A diretoria pergunta "quanto vamos ganhar?" e sua estimativa tem incerteza alta. Qual a melhor resposta?', options: ['Dar um número exato para parecer confiante', 'Dar um intervalo com as premissas explícitas (ex.: entre R$ 4 mil e R$ 8 mil por trimestre, se a redistribuição atingir 30% a 60% das perdas) e propor um piloto para medir', 'Dizer que não é possível estimar', 'Mudar de assunto'], correct: 1, skill: 'Comunicação de incerteza', explanation: 'Intervalos com premissas são honestos e úteis; um piloto reduz a incerteza antes do investimento total.' },
  ]),
}

export const projectRealm: CampaignDef = {
  id: 'project-realm',
  subjectId: 'projects',
  name: 'Project Realm',
  tagline: 'Do pedido vago ao projeto publicado.',
  narrative: 'O Project Realm é a terra onde as habilidades viram obras. Aqui você conduz um projeto de dados de verdade: descobre a pergunta certa, doma dados imperfeitos, extrai conclusões, constrói o painel e publica tudo no seu portfólio. Cada fase forja uma peça do projeto que vai abrir as portas do Career Realm.',
  stages: [planning, data, analysis, dashboard, portfolio, finalStage].map(balance),
}
