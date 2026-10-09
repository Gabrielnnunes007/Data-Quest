import type { DrillDef } from './types.ts'

/**
 * Treinos práticos fora da campanha.
 *
 * Code Review de SQL: a query de um colega roda sem erro, mas entrega o número
 * errado. O jogador acha o defeito, corrige e mede o estrago.
 *
 * Caso do Stakeholder: um pedido vago de negócio. O jogador escolhe a pergunta
 * certa antes de abrir o editor, responde com dados e escolhe como comunicar.
 *
 * Todos os números das etapas de resposta foram conferidos contra os datasets.
 */

const K = 'kingdom'
const F = 'forest'

const REVIEW_XP = 120
const REVIEW_COINS = 40
const CASE_XP = 180
const CASE_COINS = 60

export const drills: DrillDef[] = [
  // ===========================================================================
  // Code Review de SQL
  // ===========================================================================
  {
    id: 'cr-net-revenue',
    mode: 'review',
    title: 'O faturamento líquido que sumiu',
    briefing: 'A analista Mirela montou o faturamento líquido por loja (vendas menos reembolsos) para a reunião de diretoria. Três lojas apareceram com faturamento zero e o gerente do Mercado de Eldoria jura que vendeu o semestre inteiro. Revise a query dela.',
    context: {
      code: {
        language: 'sql',
        source: `SELECT st.name AS loja,
       SUM(s.total) - SUM(r.refund) AS liquido
FROM sales s
JOIN stores st ON st.store_id = s.store_id
JOIN returns r ON r.sale_id = s.sale_id
GROUP BY st.name;`,
      },
    },
    difficulty: 'medium',
    requiresStage: 'sql-join',
    skill: 'LEFT JOIN',
    xpReward: REVIEW_XP,
    coinReward: REVIEW_COINS,
    steps: [
      {
        kind: 'choice',
        prompt: 'Por que três lojas aparecem com faturamento líquido zero?',
        options: [
          'O `GROUP BY st.name` agrupa lojas com o mesmo nome e soma tudo em uma só.',
          'O `JOIN returns` é um INNER JOIN: só sobram as vendas que tiveram devolução, e o resultado fica sendo "vendas devolvidas menos reembolso".',
          'O `SUM(r.refund)` devolve NULL e qualquer conta com NULL vira zero.',
          'Falta um `WHERE s.total > 0` para descartar vendas canceladas.',
        ],
        correct: 1,
        explanation: 'INNER JOIN só mantém linhas que existem nas duas tabelas. Como apenas 11 das 120 vendas tiveram devolução, a query soma só essas 11, e em várias lojas o reembolso foi do valor total da venda, daí o zero. Para manter todas as vendas, a tabela de devoluções precisa entrar com LEFT JOIN.',
      },
      {
        dataset: K,
        prompt: 'Corrija a query: mostre o faturamento líquido de cada loja, ou seja, a soma de `total` de todas as vendas menos a soma dos reembolsos das vendas que foram devolvidas. Lojas sem devolução devem continuar aparecendo. Colunas: loja, liquido.',
        expectedColumns: ['loja', 'liquido'],
        solution: `SELECT st.name AS loja,
       SUM(s.total) - COALESCE(SUM(r.refund), 0) AS liquido
FROM sales s
JOIN stores st ON st.store_id = s.store_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY st.name`,
      },
      {
        kind: 'answer',
        format: 'number',
        prompt: 'Com a query corrigida, qual é o faturamento líquido do Mercado de Eldoria? Digite só o número, com ponto nas casas decimais (ex.: 1234.50).',
        answers: [5160.8],
        explanation: 'O Mercado de Eldoria faturou 5160.80 líquidos. O relatório original mostrava 0.00, um erro do faturamento inteiro da loja. Repare também no COALESCE: em uma loja sem nenhuma devolução, SUM(r.refund) seria NULL e a subtração inteira viraria NULL.',
      },
    ],
  },
  {
    id: 'cr-where-having',
    mode: 'review',
    title: 'O filtro no lugar errado',
    briefing: 'O diretor comercial pediu: "quais lojas têm ticket médio acima de 300?". O estagiário Tobias mandou esta query, e todas as seis lojas apareceram com ticket médio acima de 480. Bom demais para ser verdade.',
    context: {
      code: {
        language: 'sql',
        source: `SELECT st.name AS loja,
       ROUND(AVG(s.total), 2) AS ticket_medio
FROM sales s
JOIN stores st ON st.store_id = s.store_id
WHERE s.total > 300
GROUP BY st.name;`,
      },
    },
    difficulty: 'medium',
    requiresStage: 'sql-group-by',
    skill: 'WHERE x HAVING',
    xpReward: REVIEW_XP,
    coinReward: REVIEW_COINS,
    steps: [
      {
        kind: 'choice',
        prompt: 'O que essa query realmente calcula?',
        options: [
          'O ticket médio de cada loja, mostrando só as lojas acima de 300. Está certa.',
          'O ticket médio só das vendas acima de 300 de cada loja. O WHERE filtra as vendas antes de agrupar, então a média já nasce inflada.',
          'A soma das vendas acima de 300, porque o ROUND transforma AVG em SUM.',
          'Ela daria erro, porque não se pode usar WHERE junto com GROUP BY.',
        ],
        correct: 1,
        explanation: 'A ordem lógica é FROM → WHERE → GROUP BY → HAVING → SELECT. O WHERE corta linhas antes da agregação, então as vendas pequenas nem entram na média. Para filtrar pelo resultado da agregação (a média da loja), o filtro vai no HAVING.',
      },
      {
        dataset: K,
        prompt: 'Corrija a query para responder a pergunta do diretor: as lojas cujo ticket médio (média de `total` de todas as vendas da loja) é maior que 300, com o ticket arredondado em 2 casas. Colunas: loja, ticket_medio.',
        expectedColumns: ['loja', 'ticket_medio'],
        solution: `SELECT st.name AS loja,
       ROUND(AVG(s.total), 2) AS ticket_medio
FROM sales s
JOIN stores st ON st.store_id = s.store_id
GROUP BY st.name
HAVING AVG(s.total) > 300`,
      },
      {
        kind: 'answer',
        format: 'number',
        prompt: 'O relatório original listou 6 lojas. Quantas lojas realmente têm ticket médio acima de 300?',
        answers: [2],
        explanation: 'Só duas: Torre de Thornwall (364.35) e Empório de Myrr (363.47). As outras quatro ficam entre 243 e 292. O relatório errado levaria o diretor a achar que todas as lojas vendem itens caros.',
      },
    ],
  },
  {
    id: 'cr-null-city',
    mode: 'review',
    title: 'Os clientes que desapareceram',
    briefing: 'O time de marketing vai mandar uma campanha para todos os clientes que NÃO são de Eldoria. A query abaixo contou 14 clientes, mas o cadastro tem 20 clientes e só 3 são de Eldoria. Onde foram parar os outros 3?',
    context: {
      code: {
        language: 'sql',
        source: `SELECT COUNT(*) AS clientes
FROM customers
WHERE city <> 'Eldoria';`,
      },
    },
    difficulty: 'easy',
    requiresStage: 'sql-filters',
    skill: 'NULL',
    xpReward: REVIEW_XP,
    coinReward: REVIEW_COINS,
    steps: [
      {
        kind: 'choice',
        prompt: 'Por que 3 clientes ficaram de fora?',
        options: [
          'São clientes com `city` NULL. `NULL <> \'Eldoria\'` não é verdadeiro, é desconhecido, e o WHERE só mantém linhas verdadeiras.',
          'O operador `<>` diferencia maiúsculas e minúsculas, e esses clientes têm "eldoria" em minúsculas.',
          'COUNT(*) ignora linhas com algum valor NULL.',
          'Há clientes duplicados e o banco conta cada cliente uma vez só.',
        ],
        correct: 0,
        explanation: 'Qualquer comparação com NULL resulta em NULL (desconhecido), e o WHERE descarta tudo o que não for TRUE. Três clientes não têm cidade cadastrada e sumiram em silêncio. COUNT(*) conta linhas, inclusive com NULL; quem ignora NULL é COUNT(coluna).',
      },
      {
        dataset: K,
        prompt: 'Corrija a query para contar todos os clientes que não são de Eldoria, incluindo os que não têm cidade cadastrada. Coluna: clientes.',
        expectedColumns: ['clientes'],
        solution: `SELECT COUNT(*) AS clientes
FROM customers
WHERE city IS NULL OR city <> 'Eldoria'`,
      },
      {
        kind: 'choice',
        prompt: 'Os 3 clientes sem cidade devem receber a campanha "para quem não é de Eldoria"?',
        options: [
          'Sim, sem dúvida: se não diz Eldoria, não é de Eldoria.',
          'Não dá para saber pelos dados: cidade vazia não quer dizer "outra cidade". O certo é avisar o marketing e deixar a decisão com quem conhece a campanha.',
          'Não, linhas com NULL devem sempre ser apagadas antes de qualquer análise.',
        ],
        correct: 1,
        explanation: 'Corrigir o SQL resolve a contagem, mas NULL é ausência de informação, não um valor. Um cliente sem cidade pode morar em Eldoria. Num ambiente real, você entrega os dois números (14 com cidade conhecida, 17 incluindo os sem cidade) e explica a diferença.',
      },
    ],
  },
  {
    id: 'cr-join-fanout',
    mode: 'review',
    title: 'O faturamento que dobrou',
    briefing: 'Um colega queria mostrar o vendedor junto com cada venda e acabou mudando a query de faturamento por loja. Desde então, o faturamento de todas as lojas dobrou no painel. O financeiro já perguntou se foi um semestre recorde.',
    context: {
      code: {
        language: 'sql',
        source: `SELECT st.name AS loja,
       SUM(s.total) AS faturamento
FROM sales s
JOIN sellers se ON se.store_id = s.store_id
JOIN stores st ON st.store_id = s.store_id
GROUP BY st.name;`,
      },
    },
    difficulty: 'medium',
    requiresStage: 'sql-join',
    skill: 'Duplicação no JOIN',
    xpReward: REVIEW_XP,
    coinReward: REVIEW_COINS,
    steps: [
      {
        kind: 'choice',
        prompt: 'O que está duplicando o faturamento?',
        options: [
          'O `GROUP BY st.name` deveria ser `GROUP BY st.store_id`.',
          'A tabela sales tem vendas repetidas e precisaria de DISTINCT.',
          'O JOIN com sellers usa `store_id`. Cada loja tem 2 vendedores, então cada venda casa com os 2 e aparece duas vezes antes do SUM.',
          'O JOIN com stores deveria vir antes do JOIN com sellers.',
        ],
        correct: 2,
        explanation: 'Quando a chave do JOIN não é única do lado de lá, cada linha se multiplica pelo número de correspondências (fan-out). A venda tem o vendedor certo em `seller_id`; ligar pela loja junta a venda com todos os vendedores da loja. Ao revisar um JOIN, pergunte sempre: essa chave é única na outra tabela?',
      },
      {
        dataset: K,
        prompt: 'Corrija a query: faturamento (soma de `total`) por loja, mantendo o JOIN com sellers, mas pela chave certa. Colunas: loja, faturamento.',
        expectedColumns: ['loja', 'faturamento'],
        solution: `SELECT st.name AS loja,
       SUM(s.total) AS faturamento
FROM sales s
JOIN sellers se ON se.seller_id = s.seller_id
JOIN stores st ON st.store_id = s.store_id
GROUP BY st.name`,
      },
      {
        kind: 'choice',
        prompt: 'Qual verificação rápida teria pegado esse erro antes de chegar ao financeiro?',
        options: [
          'Comparar o total geral do painel com um `SELECT SUM(total) FROM sales` direto na tabela.',
          'Rodar a query duas vezes e ver se o resultado muda.',
          'Trocar todos os JOIN por LEFT JOIN.',
        ],
        correct: 0,
        explanation: 'Reconciliar com a fonte é o teste mais barato que existe: a soma por loja tem que bater com a soma da tabela. Contar linhas antes e depois de cada JOIN (`COUNT(*)`) também denuncia fan-out na hora.',
      },
    ],
  },
  {
    id: 'cr-integer-division',
    mode: 'review',
    title: 'Taxa de devolução zero',
    briefing: 'O painel de qualidade mostra taxa de devolução 0 em todas as categorias. O gerente de qualidade adorou, mas o atendimento recebeu 11 devoluções no semestre. Revise a query.',
    context: {
      code: {
        language: 'sql',
        source: `SELECT p.category AS categoria,
       COUNT(r.return_id) / COUNT(*) AS taxa
FROM sales s
JOIN products p ON p.product_id = s.product_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY p.category;`,
      },
    },
    difficulty: 'medium',
    requiresStage: 'sql-case',
    skill: 'Divisão inteira',
    xpReward: REVIEW_XP,
    coinReward: REVIEW_COINS,
    steps: [
      {
        kind: 'choice',
        prompt: 'Por que todas as taxas saem 0?',
        options: [
          'O LEFT JOIN zera as devoluções que não têm venda.',
          'COUNT devolve inteiro, e no Postgres inteiro dividido por inteiro é divisão inteira: 2 / 25 dá 0.',
          'COUNT(r.return_id) conta NULL como 0 e por isso o numerador é sempre 0.',
          'Falta um ORDER BY para a taxa aparecer.',
        ],
        correct: 1,
        explanation: 'Em Postgres (e em SQL Server), int / int descarta a parte decimal. Multiplicar por 100.0 (ou converter com ::numeric) antes de dividir transforma a conta em decimal. O LEFT JOIN e o COUNT(r.return_id) estavam certos: é assim que se conta só as vendas devolvidas.',
      },
      {
        dataset: K,
        prompt: 'Corrija a query para mostrar a taxa de devolução em porcentagem (vendas devolvidas / vendas × 100), arredondada em 1 casa decimal. Colunas: categoria, taxa_pct.',
        expectedColumns: ['categoria', 'taxa_pct'],
        solution: `SELECT p.category AS categoria,
       ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 1) AS taxa_pct
FROM sales s
JOIN products p ON p.product_id = s.product_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY p.category`,
      },
      {
        kind: 'answer',
        format: 'text',
        prompt: 'Qual categoria tem a maior taxa de devolução?',
        answers: ['Artefatos'],
        explanation: 'Artefatos: 18.2% (2 devoluções em 11 vendas). Mas cuidado ao levar isso adiante: com só 11 vendas, uma devolução a mais ou a menos muda a taxa em 9 pontos.',
      },
    ],
  },
  {
    id: 'cr-date-range',
    mode: 'review',
    title: 'O último dia de maio',
    briefing: 'O fechamento de maio do relatório mensal não bate com o sistema de caixa: faltam 304.00. A query do relatório está abaixo.',
    context: {
      code: {
        language: 'sql',
        source: `SELECT COUNT(*) AS vendas,
       SUM(total) AS faturamento
FROM sales
WHERE sale_date BETWEEN '2026-05-01' AND '2026-05-30';`,
      },
    },
    difficulty: 'easy',
    requiresStage: 'sql-dates',
    skill: 'Intervalo de datas',
    xpReward: REVIEW_XP,
    coinReward: REVIEW_COINS,
    steps: [
      {
        kind: 'choice',
        prompt: 'Qual é o defeito?',
        options: [
          'BETWEEN não funciona com datas, só com números.',
          'Maio tem 31 dias. O intervalo para no dia 30 e a venda do dia 31 ficou de fora.',
          'BETWEEN exclui as duas pontas, então o dia 1º também ficou de fora.',
          'A coluna sale_date deveria ser convertida para texto antes de comparar.',
        ],
        correct: 1,
        explanation: 'BETWEEN inclui as duas pontas, mas a ponta final estava errada. O padrão mais seguro para períodos é o intervalo semiaberto: `>= primeiro dia AND < primeiro dia do mês seguinte`. Ele não depende de quantos dias o mês tem e continua certo se a coluna virar timestamp (com horas).',
      },
      {
        dataset: K,
        prompt: 'Reescreva a query com um intervalo semiaberto (`>=` no início e `<` no primeiro dia do mês seguinte) para pegar maio inteiro. Colunas: vendas, faturamento.',
        expectedColumns: ['vendas', 'faturamento'],
        solution: `SELECT COUNT(*) AS vendas,
       SUM(total) AS faturamento
FROM sales
WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01'`,
      },
      {
        kind: 'choice',
        prompt: 'Se `sale_date` fosse um timestamp (com hora), o que aconteceria com `BETWEEN \'2026-05-01\' AND \'2026-05-31\'`?',
        options: [
          'Funcionaria perfeitamente.',
          'Perderia quase o dia 31 inteiro: \'2026-05-31\' vira 31/05 à meia-noite, e uma venda às 14h do dia 31 fica de fora.',
          'Daria erro de tipo.',
        ],
        correct: 1,
        explanation: 'Uma data sem hora vira meia-noite quando comparada com timestamp. Por isso o intervalo semiaberto (`< \'2026-06-01\'`) é o padrão em times de dados: funciona igual para date e timestamp.',
      },
    ],
  },
  {
    id: 'cr-rank-partition',
    mode: 'review',
    title: 'O campeão de cada loja',
    briefing: 'O RH quer premiar o vendedor número 1 de CADA loja no semestre. A query do colega devolveu só um vendedor, quando deveriam ser seis.',
    context: {
      code: {
        language: 'sql',
        source: `WITH fat AS (
  SELECT s.store_id, se.name AS vendedor, SUM(s.total) AS faturamento
  FROM sales s
  JOIN sellers se ON se.seller_id = s.seller_id
  GROUP BY s.store_id, se.name
)
SELECT st.name AS loja, vendedor, faturamento
FROM (
  SELECT f.*, RANK() OVER (ORDER BY faturamento DESC) AS posicao
  FROM fat f
) r
JOIN stores st ON st.store_id = r.store_id
WHERE posicao = 1;`,
      },
    },
    difficulty: 'hard',
    requiresStage: 'sql-window-functions',
    skill: 'PARTITION BY',
    xpReward: REVIEW_XP,
    coinReward: REVIEW_COINS,
    steps: [
      {
        kind: 'choice',
        prompt: 'Por que só um vendedor aparece?',
        options: [
          'RANK() empata vendedores com o mesmo faturamento e descarta os outros.',
          'Sem PARTITION BY, o ranking é um só para todos os 12 vendedores: só o primeiro do reino inteiro tem posição 1.',
          'O WHERE posicao = 1 deveria ser HAVING posicao = 1.',
          'A CTE agrupa por nome, e nomes repetidos se fundem.',
        ],
        correct: 1,
        explanation: 'PARTITION BY reinicia a numeração a cada grupo. Com `PARTITION BY store_id`, cada loja tem o seu próprio 1º lugar. Sem ele, a janela é a tabela inteira.',
      },
      {
        dataset: K,
        prompt: 'Corrija a query para trazer o vendedor de maior faturamento de cada loja. Colunas: loja, vendedor, faturamento.',
        expectedColumns: ['loja', 'vendedor', 'faturamento'],
        solution: `WITH fat AS (
  SELECT s.store_id, se.name AS vendedor, SUM(s.total) AS faturamento
  FROM sales s
  JOIN sellers se ON se.seller_id = s.seller_id
  GROUP BY s.store_id, se.name
)
SELECT st.name AS loja, vendedor, faturamento
FROM (
  SELECT f.*, RANK() OVER (PARTITION BY f.store_id ORDER BY faturamento DESC) AS posicao
  FROM fat f
) r
JOIN stores st ON st.store_id = r.store_id
WHERE posicao = 1`,
      },
      {
        kind: 'answer',
        format: 'text',
        prompt: 'Quem é o campeão da Torre de Thornwall?',
        answers: ['Helia'],
        explanation: 'Helia, com 3817.70. Na query original ela nem apareceria: no ranking geral do reino ela é a 4ª.',
      },
    ],
  },
  {
    id: 'cr-avg-of-avg',
    mode: 'review',
    title: 'A média das médias',
    briefing: 'O painel regional calcula o ticket médio de cada região tirando a média dos tickets médios das lojas. O controller desconfia: "a loja que vende menos pesa igual à que vende mais?". Revise.',
    context: {
      code: {
        language: 'sql',
        source: `WITH por_loja AS (
  SELECT st.region, st.store_id, AVG(s.total) AS ticket
  FROM sales s
  JOIN stores st ON st.store_id = s.store_id
  GROUP BY st.region, st.store_id
)
SELECT region AS regiao, ROUND(AVG(ticket), 2) AS ticket_medio
FROM por_loja
GROUP BY region;`,
      },
    },
    difficulty: 'hard',
    requiresStage: 'sql-cte',
    skill: 'Média ponderada',
    xpReward: REVIEW_XP,
    coinReward: REVIEW_COINS,
    steps: [
      {
        kind: 'choice',
        prompt: 'O controller tem razão?',
        options: [
          'Não. A média das médias é sempre igual à média geral.',
          'Sim. A média das médias dá o mesmo peso a cada loja, não importa quantas vendas ela fez. O ticket médio da região é a soma das vendas dividida pelo número de vendas.',
          'Sim, mas só porque o ROUND está arredondando cedo demais.',
          'Não, o problema é que a CTE deveria agrupar por nome da loja.',
        ],
        correct: 1,
        explanation: 'A média das médias só coincide com a média geral quando todos os grupos têm o mesmo tamanho. O Mercado de Eldoria tem 22 vendas e o Bazar de Lunaris 17, então o Bazar pesa mais do que deveria. Sempre que agregar uma métrica já agregada, pergunte qual é o peso de cada parte.',
      },
      {
        dataset: K,
        prompt: 'Calcule o ticket médio correto de cada região: soma de `total` dividida pela quantidade de vendas da região, arredondado em 2 casas. Colunas: regiao, ticket_medio.',
        expectedColumns: ['regiao', 'ticket_medio'],
        solution: `SELECT st.region AS regiao,
       ROUND(SUM(s.total) / COUNT(*), 2) AS ticket_medio
FROM sales s
JOIN stores st ON st.store_id = s.store_id
GROUP BY st.region`,
      },
      {
        kind: 'answer',
        format: 'text',
        prompt: 'Duas regiões não mudaram nada com a correção. Em qual das outras duas o ticket correto ficou MAIOR do que o do painel antigo?',
        answers: ['Sul'],
        explanation: 'Sul: o painel dizia 266.90 e o certo é 268.33, porque a loja de ticket maior (Forja de Valdris) também é a que vende mais. No Norte acontece o contrário (267.40 → 264.34). Leste e Oeste têm uma loja só, então média das médias e média geral coincidem.',
      },
    ],
  },

  // ===========================================================================
  // Caso do Stakeholder
  // ===========================================================================
  {
    id: 'case-sales-drop',
    mode: 'stakeholder',
    title: '"As vendas caíram"',
    briefing: 'Mensagem da diretora comercial, Odette, numa sexta às 17h: "As vendas caíram. Preciso entender o que aconteceu até segunda." Nada mais. Antes de abrir o editor, você precisa entender o pedido.',
    difficulty: 'medium',
    requiresStage: 'sql-dates',
    skill: 'Investigação de queda',
    xpReward: CASE_XP,
    coinReward: CASE_COINS,
    steps: [
      {
        kind: 'choice',
        prompt: 'Qual é a melhor primeira pergunta para a Odette?',
        options: [
          '"Você quer em Power BI ou em Excel?"',
          '"Caíram comparando qual período com qual, e você está olhando faturamento ou quantidade de vendas?"',
          '"Posso puxar todas as tabelas do banco e te mandar?"',
          '"Qual loja você acha que é a culpada?"',
        ],
        correct: 1,
        explanation: '"Vendas" pode ser faturamento, número de pedidos ou itens, e "caíram" sempre é em relação a algum período. Sem essas duas definições, qualquer número que você entregar pode estar respondendo outra pergunta. O formato do entregável vem depois.',
      },
      {
        dataset: K,
        prompt: 'A Odette respondeu: **"Faturamento. Maio contra abril, o painel mostrou queda."**\n\nMonte o comparativo dos dois meses: para abril e maio de 2026, a quantidade de vendas, o faturamento (soma de `total`) e o ticket médio arredondado em 2 casas. Identifique o mês no formato `2026-04`. Colunas: mes, vendas, faturamento, ticket_medio.',
        expectedColumns: ['mes', 'vendas', 'faturamento', 'ticket_medio'],
        solution: `SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes,
       COUNT(*) AS vendas,
       SUM(total) AS faturamento,
       ROUND(AVG(total), 2) AS ticket_medio
FROM sales
WHERE sale_date >= '2026-04-01' AND sale_date < '2026-06-01'
GROUP BY TO_CHAR(sale_date, 'YYYY-MM')`,
      },
      {
        kind: 'choice',
        prompt: 'O que os números mostram?',
        options: [
          'Os clientes sumiram: houve menos vendas em maio.',
          'O número de vendas subiu (19 → 22), mas o ticket médio despencou (286.47 → 215.24). A queda veio do valor de cada venda, não do movimento.',
          'Não houve queda, a diferença é arredondamento.',
          'Maio tem menos dias úteis, então a queda é esperada.',
        ],
        correct: 1,
        explanation: 'Decompor faturamento em quantidade × ticket é o primeiro passo de qualquer investigação de queda. Aqui o movimento até cresceu: o que caiu foi o valor médio. A próxima pergunta natural é: quais categorias deixaram de vender os itens caros?',
      },
      {
        dataset: K,
        prompt: 'Aprofunde: para cada categoria de produto, mostre o faturamento de abril, o de maio e a variação (maio menos abril). Categoria sem venda em um mês conta como 0 naquele mês. Colunas: categoria, abril, maio, variacao.',
        expectedColumns: ['categoria', 'abril', 'maio', 'variacao'],
        solution: `SELECT p.category AS categoria,
       COALESCE(SUM(s.total) FILTER (WHERE s.sale_date < '2026-05-01'), 0) AS abril,
       COALESCE(SUM(s.total) FILTER (WHERE s.sale_date >= '2026-05-01'), 0) AS maio,
       COALESCE(SUM(s.total) FILTER (WHERE s.sale_date >= '2026-05-01'), 0)
         - COALESCE(SUM(s.total) FILTER (WHERE s.sale_date < '2026-05-01'), 0) AS variacao
FROM sales s
JOIN products p ON p.product_id = s.product_id
WHERE s.sale_date >= '2026-04-01' AND s.sale_date < '2026-06-01'
GROUP BY p.category`,
      },
      {
        kind: 'choice',
        prompt: 'Qual mensagem você manda para a Odette?',
        options: [
          '"Segue a query em anexo, os números estão lá."',
          '"O faturamento caiu 13% (5442.90 → 4735.20), mas o movimento subiu: foram 22 vendas contra 19. A queda está no valor por venda, puxada por Armaduras (−1212.00) e Poções (−668.30). Sugiro olhar se houve desconto ou falta de estoque dessas linhas em maio."',
          '"As vendas caíram em quase todas as categorias, precisamos vender mais."',
        ],
        correct: 1,
        explanation: 'Uma boa resposta para stakeholder começa pela conclusão, traz os números que a sustentam e termina com a próxima ação. Repare que Artefatos e Pergaminhos até cresceram: "caiu em tudo" seria falso.',
      },
    ],
  },
  {
    id: 'case-best-seller',
    mode: 'stakeholder',
    title: '"Quem é o melhor vendedor?"',
    briefing: 'O dono da rede, Mestre Aldric, quer dar um bônus ao melhor vendedor do semestre e pediu: "me diga quem é o melhor vendedor". Você já sabe que "melhor" esconde uma decisão.',
    difficulty: 'medium',
    requiresStage: 'sql-join',
    skill: 'Definição de métrica',
    xpReward: CASE_XP,
    coinReward: CASE_COINS,
    steps: [
      {
        kind: 'choice',
        prompt: 'O que você precisa combinar com o Aldric antes de calcular?',
        options: [
          'O critério: faturamento bruto, faturamento líquido de devoluções ou número de vendas. Cada um pode coroar uma pessoa diferente.',
          'A cor do gráfico do ranking.',
          'Se o bônus vai ser pago em dinheiro ou em folga.',
          'Nada, o melhor vendedor é obviamente quem vendeu mais vezes.',
        ],
        correct: 0,
        explanation: 'Uma métrica de premiação muda comportamento: se o bônus for por faturamento bruto, vale a pena empurrar venda que depois volta como devolução. Definir o critério com quem decide é parte do trabalho de dados.',
      },
      {
        dataset: K,
        prompt: 'O Aldric respondeu: **"Faturamento líquido. Venda que voltou não conta."**\n\nMonte o ranking: para cada vendedor, o faturamento bruto (soma de `total`) e o líquido (bruto menos os reembolsos das suas vendas devolvidas). Mostre só os 3 primeiros pelo líquido, do maior para o menor. Colunas: vendedor, bruto, liquido.',
        expectedColumns: ['vendedor', 'bruto', 'liquido'],
        ordered: true,
        solution: `SELECT se.name AS vendedor,
       SUM(s.total) AS bruto,
       SUM(s.total) - COALESCE(SUM(r.refund), 0) AS liquido
FROM sales s
JOIN sellers se ON se.seller_id = s.seller_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY se.name
ORDER BY liquido DESC
LIMIT 3`,
      },
      {
        kind: 'answer',
        format: 'text',
        prompt: 'Pelo faturamento bruto, Faela seria a 2ª colocada. Quem fica em 2º lugar pelo líquido?',
        answers: ['Aric'],
        explanation: 'Aric (3706.00). Faela perdeu 818.00 em devoluções e caiu para 4º. Edrin continua em 1º nos dois critérios, mas por uma margem bem menor no líquido: 38.70 sobre o Aric.',
      },
      {
        kind: 'choice',
        prompt: 'Edrin lidera com 3744.70 contra 3706.00 do Aric. Como você apresenta isso?',
        options: [
          '"O melhor vendedor é o Edrin." Ponto final.',
          '"Pelo critério combinado, Edrin lidera, mas a diferença para o Aric é de apenas 38.70 (1%). Uma única devolução muda o resultado. Vale considerar premiar os dois ou fechar o critério antes de anunciar."',
          '"Os dados não permitem concluir nada."',
        ],
        correct: 1,
        explanation: 'Responder a pergunta e mostrar a fragilidade da resposta são as duas coisas que diferenciam um analista sênior. O dado sustenta "Edrin está na frente", não "Edrin é claramente melhor".',
      },
    ],
  },
  {
    id: 'case-gold-customers',
    mode: 'stakeholder',
    title: '"Os clientes ouro valem a pena?"',
    briefing: 'A gerente de relacionamento, Sylvie, está decidindo se mantém os benefícios do nível ouro. Ela pergunta: "os clientes ouro gastam mais que os outros?"',
    difficulty: 'medium',
    requiresStage: 'sql-join',
    skill: 'Denominador certo',
    xpReward: CASE_XP,
    coinReward: CASE_COINS,
    steps: [
      {
        kind: 'choice',
        prompt: '"Gastam mais" pode ser medido de mais de um jeito. Qual pergunta resolve a ambiguidade?',
        options: [
          '"Você quer saber o gasto total de cada cliente no semestre ou o valor de cada compra (ticket médio)?"',
          '"Quantos clientes ouro existem?"',
          '"Posso excluir os clientes que não compraram?"',
          '"Qual é o orçamento dos benefícios?"',
        ],
        correct: 0,
        explanation: 'Um cliente pode gastar mais no total porque compra mais vezes, mesmo com compras menores. São duas métricas diferentes e podem apontar para lados opostos.',
      },
      {
        dataset: K,
        prompt: 'A Sylvie respondeu: **"As duas. E quero a média por cliente do nível, contando também quem não comprou nada, porque o benefício é pago para todos."**\n\nPara cada nível (`tier`), mostre: o número de clientes do nível, o faturamento total, o gasto médio por cliente (faturamento / clientes do nível, 2 casas) e o ticket médio por compra (2 casas). Colunas: nivel, clientes, faturamento, gasto_por_cliente, ticket_medio.',
        expectedColumns: ['nivel', 'clientes', 'faturamento', 'gasto_por_cliente', 'ticket_medio'],
        solution: `SELECT c.tier AS nivel,
       COUNT(DISTINCT c.customer_id) AS clientes,
       COALESCE(SUM(s.total), 0) AS faturamento,
       ROUND(COALESCE(SUM(s.total), 0) / COUNT(DISTINCT c.customer_id), 2) AS gasto_por_cliente,
       ROUND(AVG(s.total), 2) AS ticket_medio
FROM customers c
LEFT JOIN sales s ON s.customer_id = c.customer_id
GROUP BY c.tier`,
      },
      {
        kind: 'choice',
        prompt: 'O que os dados dizem para a Sylvie?',
        options: [
          'Ouro lidera em tudo: maior gasto por cliente e maior ticket.',
          'Ouro tem o maior gasto por cliente (2246.17), mas não o maior ticket: o bronze compra mais caro por vez (334.90 contra 306.30). O cliente ouro vale mais porque compra com mais frequência.',
          'Bronze é o melhor nível em tudo e o ouro deveria acabar.',
          'Não há diferença relevante entre os níveis.',
        ],
        correct: 1,
        explanation: 'Esse é o tipo de resposta que muda a decisão: se o valor do ouro está na frequência, os benefícios que estimulam recompra (frete, pontos) fazem mais sentido do que desconto por compra. Repare também no LEFT JOIN: com INNER JOIN, quem não comprou sumiria e o gasto por cliente ficaria inflado.',
      },
    ],
  },
  {
    id: 'case-returns',
    mode: 'stakeholder',
    title: '"Qual categoria dá mais problema?"',
    briefing: 'O gerente de qualidade, Bartolo, vai renegociar com fornecedores e pergunta: "qual categoria dá mais devolução?". Ele quer levar um número para a reunião.',
    difficulty: 'medium',
    requiresStage: 'sql-case',
    skill: 'Taxa e volume',
    xpReward: CASE_XP,
    coinReward: CASE_COINS,
    steps: [
      {
        kind: 'choice',
        prompt: 'Antes de rodar qualquer coisa, o que você confirma com o Bartolo?',
        options: [
          '"Mais devolução" em quantidade absoluta, em taxa (devoluções / vendas) ou em valor reembolsado?',
          '"Você prefere o gráfico em barras ou em pizza?"',
          '"Posso ignorar as devoluções sem motivo preenchido?"',
          '"Quer o resultado em inglês?"',
        ],
        correct: 0,
        explanation: 'A categoria com mais devoluções absolutas costuma ser só a que mais vende. Para comparar fornecedores de tamanhos diferentes, a taxa é mais justa, e o valor reembolsado mostra o impacto no caixa.',
      },
      {
        dataset: K,
        prompt: 'O Bartolo respondeu: **"Quero a taxa em quantidade e também quanto isso pesa em dinheiro."**\n\nPara cada categoria: vendas, devoluções, taxa de devolução em % (1 casa) e o percentual do faturamento que voltou em reembolso (soma de refund / soma de total × 100, 1 casa). Colunas: categoria, vendas, devolucoes, taxa_pct, reembolso_pct.',
        expectedColumns: ['categoria', 'vendas', 'devolucoes', 'taxa_pct', 'reembolso_pct'],
        solution: `SELECT p.category AS categoria,
       COUNT(*) AS vendas,
       COUNT(r.return_id) AS devolucoes,
       ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 1) AS taxa_pct,
       ROUND(100.0 * COALESCE(SUM(r.refund), 0) / SUM(s.total), 1) AS reembolso_pct
FROM sales s
JOIN products p ON p.product_id = s.product_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY p.category`,
      },
      {
        kind: 'choice',
        prompt: 'Armas tem a menor taxa em quantidade (4.8%), mas 8.1% do faturamento voltou em reembolso. Como isso é possível?',
        options: [
          'Erro na query: as duas taxas precisam ser iguais.',
          'Foi uma única devolução, mas de uma venda grande (620.00). Em quantidade pesa pouco; em dinheiro, pesa muito.',
          'Armas tem devoluções sem motivo, que contam em dobro.',
        ],
        correct: 1,
        explanation: 'Taxa por quantidade e taxa por valor respondem perguntas diferentes. Uma devolução cara distorce a taxa por valor; muitas devoluções baratas distorcem a taxa por quantidade. Por isso vale mostrar as duas.',
      },
      {
        kind: 'choice',
        prompt: 'Artefatos lidera nas duas taxas (18.2% e 17.4%). O que você diz ao Bartolo?',
        options: [
          '"Artefatos é a pior categoria, pode cortar o fornecedor."',
          '"Artefatos tem as maiores taxas, mas são só 2 devoluções em 11 vendas. É um sinal para investigar os dois casos, não uma prova contra o fornecedor."',
          '"Não dá para dizer nada com tão poucos dados."',
        ],
        correct: 1,
        explanation: 'Amostra pequena não invalida o dado, mas muda o tom da conclusão. Com 11 vendas, uma devolução a menos derrubaria a taxa para 9.1%. Levar os dois casos concretos para a reunião vale mais do que o percentual.',
      },
    ],
  },
  {
    id: 'case-regions',
    mode: 'stakeholder',
    title: '"Como foi o semestre por região?"',
    briefing: 'O conselho do reino pediu ao diretor de expansão, Corvin, "um panorama das regiões". Ele repassou o pedido assim mesmo para você.',
    difficulty: 'hard',
    requiresStage: 'sql-case',
    skill: 'Comparação de períodos',
    xpReward: CASE_XP,
    coinReward: CASE_COINS,
    steps: [
      {
        kind: 'choice',
        prompt: '"Panorama" é vago. Qual pergunta transforma isso em uma análise?',
        options: [
          '"Qual decisão o conselho vai tomar com esse panorama?"',
          '"Quantas abas a planilha deve ter?"',
          '"Posso usar os dados de 2025 também?"',
          '"Quer que eu mostre todas as colunas das tabelas?"',
        ],
        correct: 0,
        explanation: 'Perguntar pela decisão é o atalho para descobrir a métrica. Um panorama para decidir onde abrir loja é diferente de um panorama para cortar custos.',
      },
      {
        dataset: K,
        prompt: 'O Corvin respondeu: **"Eles querem saber onde o negócio está crescendo e onde está encolhendo. Compare o 2º trimestre (abr-jun) com o 1º (jan-mar)."**\n\nPara cada região: faturamento do 1º trimestre, do 2º trimestre e o crescimento em % ((T2 / T1 − 1) × 100, 1 casa). Colunas: regiao, t1, t2, crescimento_pct.',
        expectedColumns: ['regiao', 't1', 't2', 'crescimento_pct'],
        solution: `SELECT st.region AS regiao,
       SUM(s.total) FILTER (WHERE s.sale_date < '2026-04-01') AS t1,
       SUM(s.total) FILTER (WHERE s.sale_date >= '2026-04-01') AS t2,
       ROUND(100.0 * (SUM(s.total) FILTER (WHERE s.sale_date >= '2026-04-01')
                    / SUM(s.total) FILTER (WHERE s.sale_date < '2026-04-01') - 1), 1) AS crescimento_pct
FROM sales s
JOIN stores st ON st.store_id = s.store_id
GROUP BY st.region`,
      },
      {
        kind: 'answer',
        format: 'text',
        prompt: 'Qual região mais encolheu do 1º para o 2º trimestre?',
        answers: ['Sul'],
        explanation: 'Sul: de 7077.10 para 3119.30, uma queda de 55.9%. Oeste também caiu (−40.8%), enquanto Norte e Leste cresceram 43%.',
      },
      {
        kind: 'choice',
        prompt: 'Qual é o resumo certo para o conselho?',
        options: [
          '"O reino está estável: duas regiões sobem e duas descem."',
          '"O semestre está dividido: Norte e Leste cresceram 43% no 2º trimestre, enquanto Sul (−55.9%) e Oeste (−40.8%) encolheram. O Sul era a maior região no 1º trimestre e virou a 3ª. Recomendo investigar o Sul primeiro."',
          '"O Sul está em crise e precisa fechar lojas."',
        ],
        correct: 1,
        explanation: 'O resumo bom diz o que mudou, quanto mudou, por que importa (o Sul era o maior) e o próximo passo. Recomendar fechar lojas com dois trimestres de dado é ir além do que os números sustentam.',
      },
    ],
  },
  {
    id: 'case-forest-bonus',
    mode: 'stakeholder',
    title: '"Quem merece o bônus de junho?"',
    briefing: 'A mestra da Guilda dos Coletores, Ondina, quer premiar quem "melhorou em junho". Ela comenta que a Gaia Orvalho parece estar "voando". Você tem o histórico de colheitas no pandas.',
    difficulty: 'hard',
    requiresStage: 'py-dates',
    skill: 'Comparação com linha de base',
    xpReward: CASE_XP,
    coinReward: CASE_COINS,
    steps: [
      {
        kind: 'choice',
        prompt: '"Melhorou em junho" em relação a quê? Qual pergunta você faz?',
        options: [
          '"Comparado só com maio, ou com a média dos meses anteriores? E melhorar é em quilos ou em valor?"',
          '"A Gaia é sua amiga?"',
          '"Posso usar os dados de 2025?"',
          '"Quer o resultado em CSV?"',
        ],
        correct: 0,
        explanation: 'Comparar com um único mês é frágil: um mês ruim anterior faz qualquer um parecer ótimo. Uma linha de base (a média de vários meses) é mais justa. E quilos e valor podem contar histórias diferentes, porque as espécies têm preços diferentes.',
      },
      {
        kind: 'python',
        dataset: F,
        prompt: 'A Ondina respondeu: **"Em valor. Compare junho com a média mensal de janeiro a maio. Mês sem colheita conta como zero."**\n\nPara cada coletor que colheu em 2026 (use `harvests` e o nome em `collectors`), calcule: o valor colhido em junho e a média mensal de jan-mai (soma de jan a mai dividida por 5). Guarde em resultado um DataFrame com as colunas coletor, junho, media_jan_mai.',
        expectedColumns: ['coletor', 'junho', 'media_jan_mai'],
        starter: "h = harvests.merge(collectors, on='collector_id')\njunho = ...\nbase = ...\nresultado = ...",
        solution: `h = harvests.merge(collectors, on='collector_id')
junho = h[h['harvest_date'] >= '2026-06-01'].groupby('name')['value'].sum()
base = h[h['harvest_date'] < '2026-06-01'].groupby('name')['value'].sum() / 5
resultado = pd.DataFrame({'junho': junho, 'media_jan_mai': base}).fillna(0).rename_axis('coletor').reset_index()`,
      },
      {
        kind: 'answer',
        format: 'number',
        prompt: 'Quantos coletores tiveram junho acima da própria média de janeiro a maio?',
        answers: [5],
        explanation: 'Cinco: Ayla, Bento, Davi, Gaia e Iris. A Gaia realmente voou (4667.35 contra 888.57 de média, mais de 5 vezes), mas a Iris passou por pouco (1505.52 contra 1417.25).',
      },
      {
        kind: 'choice',
        prompt: 'Por que a regra "mês sem colheita conta como zero" importa?',
        options: [
          'Não importa: o pandas trata os dois casos do mesmo jeito.',
          'Se você calcular a média só dos meses em que houve colheita (um groupby por mês seguido de mean), um coletor que ficou meses parado ganha uma média alta e parece ter piorado em junho. A regra de negócio decide o denominador.',
          'Porque o pandas não aceita meses vazios.',
        ],
        correct: 1,
        explanation: 'Média mensal de quem não trabalhou em alguns meses é uma armadilha clássica: groupby + mean ignora os meses ausentes, porque eles nem viram linha. Quando o denominador importa, deixe-o explícito (aqui, dividir por 5).',
      },
    ],
  },
]
