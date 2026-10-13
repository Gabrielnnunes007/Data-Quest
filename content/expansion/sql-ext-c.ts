import type { ContentExtra } from '../extra/apply.ts'
import { an, ch, sq, tbl } from './sql-kit.ts'

/** Sexto exercício das missões de BUSINESS SQL e duas missões novas. */
const ext: ContentExtra = {
  exercises: {
    'sql-business-m1': [
      sq({
        p: 'Cada nível do programa de fidelidade vai homenagear seu maior cliente. Para cada tier, mostre o customer_id do cliente que mais gastou no semestre.',
        cols: ['tier', 'customer_id'],
        sol: `SELECT tier, customer_id
FROM (
  SELECT c.tier, c.customer_id,
         ROW_NUMBER() OVER (PARTITION BY c.tier ORDER BY SUM(s.total) DESC) AS rn
  FROM customers c
  JOIN sales s ON s.customer_id = c.customer_id
  GROUP BY c.tier, c.customer_id
) t
WHERE rn = 1`,
        sk: ['sql.top-n-group', 'sql.window-rank', 'sql.business-metric'],
        h: [
          '"Maior cliente" precisa de uma definição: aqui, quem tem o maior gasto total no semestre.',
          'Calcule o gasto de cada cliente, numere os clientes dentro de cada nível pelo gasto e fique com o primeiro.',
          'ROW_NUMBER() OVER (PARTITION BY tier ORDER BY SUM(total) DESC) numera dentro do nível; o filtro rn = 1 vai numa consulta de fora.',
        ],
        why: 'O ranking por nível transforma "o melhor de cada grupo" em um filtro simples. A definição de melhor (maior gasto total, e não a maior compra única ou o maior número de compras) é uma decisão de negócio que deve ser explícita.',
        err: [
          [`SELECT tier, customer_id FROM (SELECT c.tier, c.customer_id, ROW_NUMBER() OVER (PARTITION BY c.tier ORDER BY SUM(s.total) ASC) AS rn FROM customers c JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.tier, c.customer_id) t WHERE rn = 1`, 'Em ordem crescente, o primeiro é quem menos gastou. O destaque do nível é quem mais gastou.'],
          [`SELECT tier, customer_id FROM (SELECT c.tier, c.customer_id, ROW_NUMBER() OVER (PARTITION BY c.tier ORDER BY MAX(s.total) DESC) AS rn FROM customers c JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.tier, c.customer_id) t WHERE rn = 1`, 'MAX(total) elege quem fez a maior compra única, não quem gastou mais no semestre. O critério pedido é o gasto total.'],
        ],
      }),
    ],
    'sql-business-m2': [
      sq({
        p: 'Os clientes ouro compram valores mais altos por venda do que os demais? Mostre numa linha o ticket médio das vendas de clientes ouro (ticket_ouro) e o ticket médio das vendas de todos os outros níveis (ticket_demais), ambos arredondados a 2 casas.',
        cols: ['ticket_ouro', 'ticket_demais'],
        sol: `SELECT ROUND(AVG(s.total) FILTER (WHERE c.tier = 'ouro'), 2) AS ticket_ouro,
       ROUND(AVG(s.total) FILTER (WHERE c.tier <> 'ouro'), 2) AS ticket_demais
FROM sales s
JOIN customers c ON c.customer_id = s.customer_id`,
        sk: ['sql.conditional-agg', 'sql.business-metric'],
        h: [
          'As duas médias vêm das mesmas vendas, separadas pelo nível do cliente. Isso cabe numa linha só.',
          'Cada média condicional pode usar FILTER (WHERE ...) ou um CASE sem ELSE dentro do AVG.',
          'Para ticket_demais, a condição é tier diferente de ouro. Um ELSE 0 puxaria a média para baixo.',
        ],
        why: 'A agregação condicional calcula as duas médias lado a lado sem duas consultas. O FILTER (ou um CASE sem ELSE) descarta as vendas fora do grupo em vez de contá-las como zero, e é isso que mantém a média honesta.',
        err: [
          [`SELECT ROUND(AVG(CASE WHEN c.tier = 'ouro' THEN s.total ELSE 0 END), 2) AS ticket_ouro, ROUND(AVG(CASE WHEN c.tier <> 'ouro' THEN s.total ELSE 0 END), 2) AS ticket_demais FROM sales s JOIN customers c ON c.customer_id = s.customer_id`, 'O ELSE 0 coloca as vendas do outro grupo na média com valor zero, e ambas as médias despencam. Deixe o CASE sem ELSE ou use FILTER.'],
          [`SELECT ROUND(AVG(s.total) FILTER (WHERE c.tier = 'ouro'), 2) AS ticket_ouro, ROUND(AVG(s.total), 2) AS ticket_demais FROM sales s JOIN customers c ON c.customer_id = s.customer_id`, 'ticket_demais inclui as vendas ouro. A comparação deve ser entre ouro e os outros níveis.'],
        ],
      }),
    ],
    'sql-business-m3': [
      sq({
        p: 'O conselho quer saber quais regiões estão crescendo. Para cada region, mostre o crescimento percentual do faturamento de junho de 2026 em relação a janeiro de 2026 (crescimento_pct, arredondado a 2 casas; negativo quando houve queda).',
        cols: ['region', 'crescimento_pct'],
        sol: `SELECT st.region,
       ROUND(100.0 * (
         SUM(s.total) FILTER (WHERE s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01')
         - SUM(s.total) FILTER (WHERE s.sale_date >= '2026-01-01' AND s.sale_date < '2026-02-01')
       ) / SUM(s.total) FILTER (WHERE s.sale_date >= '2026-01-01' AND s.sale_date < '2026-02-01'), 2) AS crescimento_pct
FROM sales s
JOIN stores st ON st.store_id = s.store_id
GROUP BY st.region`,
        sk: ['sql.growth', 'sql.conditional-agg', 'sql.dates'],
        h: [
          'A base de comparação do crescimento é o valor antigo (janeiro), não o novo.',
          'Calcule o faturamento de janeiro e o de junho como duas colunas condicionais, dentro do mesmo GROUP BY por região.',
          '(junho - janeiro) / janeiro, multiplicado por 100.0 para sair em porcentagem. Repita as somas condicionais na fórmula.',
        ],
        why: 'Crescimento percentual é (novo - antigo) / antigo, e o denominador é sempre o período de partida. As duas somas condicionais colocam janeiro e junho lado a lado e permitem o cálculo numa só passada.',
        err: [
          [`SELECT st.region, ROUND(100.0 * (SUM(s.total) FILTER (WHERE s.sale_date >= '2026-06-01') - SUM(s.total) FILTER (WHERE s.sale_date < '2026-02-01')) / SUM(s.total) FILTER (WHERE s.sale_date >= '2026-06-01'), 2) AS crescimento_pct FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region`, 'O denominador é o valor de junho, o período de chegada. O crescimento se mede sobre a base de janeiro.'],
        ],
      }),
    ],
    'sql-business-m4': [
      sq({
        p: 'O valor médio por venda caiu em quase todas as categorias de abril para maio de 2026. Para cada categoria vendida nos dois meses, mostre category, ticket_abril, ticket_maio (médias de total por venda, arredondadas a 2 casas) e queda (ticket_abril - ticket_maio, 2 casas), da maior queda para a menor.',
        cols: ['category', 'ticket_abril', 'ticket_maio', 'queda'],
        ordered: true,
        sol: `WITH t AS (
  SELECT p.category,
         AVG(s.total) FILTER (WHERE s.sale_date >= '2026-04-01' AND s.sale_date < '2026-05-01') AS ab,
         AVG(s.total) FILTER (WHERE s.sale_date >= '2026-05-01' AND s.sale_date < '2026-06-01') AS ma
  FROM sales s
  JOIN products p ON p.product_id = s.product_id
  GROUP BY p.category
)
SELECT category, ROUND(ab, 2) AS ticket_abril, ROUND(ma, 2) AS ticket_maio, ROUND(ab - ma, 2) AS queda
FROM t
WHERE ab IS NOT NULL AND ma IS NOT NULL
ORDER BY queda DESC`,
        sk: ['sql.conditional-agg', 'sql.null-logic', 'sql.business-metric'],
        h: [
          'Uma categoria sem vendas num dos meses não tem ticket nesse mês: o valor é desconhecido (NULL), não zero.',
          'Calcule as duas médias condicionais por categoria numa CTE e exclua as categorias em que alguma delas é NULL.',
          'Ordene pela diferença, da maior queda para a menor.',
        ],
        why: 'Sem vendas, a média é NULL, e isso é diferente de uma média zero. Filtrar as categorias que não aparecem nos dois meses evita fingir que a comparação existe. A categoria Artefatos, que não vendeu em abril, fica de fora.',
        err: [
          [`WITH t AS (SELECT p.category, AVG(s.total) FILTER (WHERE s.sale_date >= '2026-04-01' AND s.sale_date < '2026-05-01') AS ab, AVG(s.total) FILTER (WHERE s.sale_date >= '2026-05-01' AND s.sale_date < '2026-06-01') AS ma FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category) SELECT category, ROUND(ab, 2) AS ticket_abril, ROUND(ma, 2) AS ticket_maio, ROUND(ab - ma, 2) AS queda FROM t ORDER BY queda DESC`, 'Artefatos não vendeu em abril; sem o filtro de NULL ela aparece com ticket_abril vazio, e não há queda a medir.'],
          [`WITH t AS (SELECT p.category, SUM(s.total) FILTER (WHERE s.sale_date >= '2026-04-01' AND s.sale_date < '2026-05-01') AS ab, SUM(s.total) FILTER (WHERE s.sale_date >= '2026-05-01' AND s.sale_date < '2026-06-01') AS ma FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category) SELECT category, ROUND(ab, 2) AS ticket_abril, ROUND(ma, 2) AS ticket_maio, ROUND(ab - ma, 2) AS queda FROM t WHERE ab IS NOT NULL AND ma IS NOT NULL ORDER BY queda DESC`, 'SUM mede o faturamento do mês, não o valor médio por venda. Ticket é média.'],
        ],
      }),
    ],
    'sql-business-m5': [
      sq({
        p: 'O setor de qualidade quer saber qual categoria é a mais problemática. Mostre a categoria com a maior taxa de devolução, medida como o percentual das vendas da categoria que foram devolvidas: category e pct_devolvidas (de 0 a 100, arredondado a 2 casas).',
        cols: ['category', 'pct_devolvidas'],
        sol: `SELECT p.category,
       ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 2) AS pct_devolvidas
FROM sales s
JOIN products p ON p.product_id = s.product_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY p.category
ORDER BY pct_devolvidas DESC
LIMIT 1`,
        sk: ['sql.business-metric', 'sql.share-of-total', 'sql.left-join'],
        h: [
          'Taxa é uma razão: devoluções da categoria divididas pelas vendas da categoria. A categoria com mais devoluções absolutas pode não ser a com maior taxa.',
          'LEFT JOIN com returns preserva as vendas sem devolução, que precisam estar no denominador.',
          'COUNT(r.return_id) conta só as devolvidas e COUNT(*) conta todas as vendas. Ordene pela taxa e fique com a primeira linha.',
        ],
        why: 'Contagem absoluta favorece categorias com muitas vendas. A taxa normaliza pelo volume: Artefatos vende pouco, mas devolve uma fatia maior do que vende, e por isso lidera a taxa mesmo sem ter o maior número de devoluções.',
        err: [
          [`SELECT p.category, ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 2) AS pct_devolvidas FROM sales s JOIN products p ON p.product_id = s.product_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY p.category ORDER BY COUNT(r.return_id) DESC, p.category LIMIT 1`, 'Ordenar pela quantidade absoluta de devoluções escolhe a categoria que vende mais, não a que devolve mais proporcionalmente. Ordene pela taxa.'],
          [`SELECT p.category, ROUND(100.0 * SUM(r.refund) / SUM(s.total), 2) AS pct_devolvidas FROM sales s JOIN products p ON p.product_id = s.product_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY p.category ORDER BY pct_devolvidas DESC LIMIT 1`, 'Essa razão mede o valor reembolsado sobre o faturamento, não o percentual das vendas devolvidas. A taxa pedida conta vendas.'],
        ],
      }),
    ],
  },

  missions: {
    'sql-business': [
      {
        title: 'O Painel do Mercador',
        briefing: 'O Mercador-Chefe só confia em números que ele mesmo sabe explicar. Cada indicador do painel precisa de uma definição clara: o que entra no numerador, o que entra no denominador e quem fica de fora.',
        difficulty: 'hard',
        exercises: [
          sq({
            p: 'Para cada mês no formato YYYY-MM (mes), mostre quantos clientes diferentes compraram (clientes_ativos) e quanto cada cliente ativo rendeu em média naquele mês (receita_por_cliente, arredondada a 2 casas).',
            cols: ['mes', 'clientes_ativos', 'receita_por_cliente'],
            sol: `SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes,
       COUNT(DISTINCT customer_id) AS clientes_ativos,
       ROUND(SUM(total) / COUNT(DISTINCT customer_id), 2) AS receita_por_cliente
FROM sales
GROUP BY TO_CHAR(sale_date, 'YYYY-MM')`,
            sk: ['sql.business-metric', 'sql.count-distinct', 'sql.dates'],
            h: [
              'O denominador é o número de clientes ativos no mês, não o número de vendas.',
              'Um cliente que compra duas vezes no mês continua sendo um cliente. Qual agregação conta pessoas distintas?',
              'COUNT(DISTINCT customer_id) conta clientes e deve ser o divisor da soma de total, dentro do mesmo GROUP BY por mês.',
            ],
            why: 'Receita por cliente ativo e ticket médio são métricas diferentes: uma divide pelas pessoas, a outra pelas vendas. COUNT(DISTINCT customer_id) garante que o cliente que compra várias vezes no mês seja contado uma vez.',
            err: [
              [`SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, COUNT(DISTINCT customer_id) AS clientes_ativos, ROUND(SUM(total) / COUNT(*), 2) AS receita_por_cliente FROM sales GROUP BY TO_CHAR(sale_date, 'YYYY-MM')`, 'Dividir por COUNT(*) dá o ticket médio por venda. Receita por cliente divide pelos clientes distintos.'],
              [`SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, (SELECT COUNT(DISTINCT customer_id) FROM sales) AS clientes_ativos, ROUND(SUM(total) / (SELECT COUNT(DISTINCT customer_id) FROM sales), 2) AS receita_por_cliente FROM sales GROUP BY TO_CHAR(sale_date, 'YYYY-MM')`, 'Os clientes ativos do mês foram trocados pelos clientes do semestre inteiro. A contagem precisa ser feita mês a mês.'],
            ],
          }),
          sq({
            p: 'Qual a taxa de recompra? Mostre numa linha quantos clientes compraram (compradores), quantos compraram 2 vezes ou mais (recorrentes) e o percentual de recorrentes sobre os compradores (pct_recompra, de 0 a 100, arredondado a 2 casas).',
            cols: ['compradores', 'recorrentes', 'pct_recompra'],
            sol: `WITH compras AS (
  SELECT customer_id, COUNT(*) AS n
  FROM sales
  GROUP BY customer_id
)
SELECT COUNT(*) AS compradores,
       COUNT(*) FILTER (WHERE n >= 2) AS recorrentes,
       ROUND(100.0 * COUNT(*) FILTER (WHERE n >= 2) / COUNT(*), 2) AS pct_recompra
FROM compras`,
            sk: ['sql.business-metric', 'sql.cte', 'sql.conditional-agg'],
            h: [
              'Defina quem está no denominador: quem comprou pelo menos uma vez. Cadastrados que nunca compraram não podem recomprar.',
              'Conte as compras por cliente numa CTE; depois cada linha da CTE é um comprador.',
              'Na consulta final, COUNT(*) conta compradores e COUNT(*) FILTER (WHERE n >= 2) conta recorrentes.',
            ],
            why: 'Recompra só faz sentido entre quem já comprou. Usar a base de cadastrados (inclui quem nunca comprou) deprimiria a taxa por um motivo alheio ao comportamento de recompra. A CTE reduz o dado a uma linha por cliente, a granularidade da pergunta.',
            err: [
              [`WITH compras AS (SELECT customer_id, COUNT(*) AS n FROM sales GROUP BY customer_id) SELECT COUNT(*) AS compradores, COUNT(*) FILTER (WHERE n >= 2) AS recorrentes, ROUND(100.0 * COUNT(*) FILTER (WHERE n >= 2) / (SELECT COUNT(*) FROM customers), 2) AS pct_recompra FROM compras`, 'O denominador usou todos os clientes cadastrados, inclusive os que nunca compraram. A taxa de recompra é sobre os compradores.'],
              [`WITH compras AS (SELECT customer_id, COUNT(*) AS n FROM sales GROUP BY customer_id) SELECT COUNT(*) AS compradores, COUNT(*) FILTER (WHERE n >= 5) AS recorrentes, ROUND(100.0 * COUNT(*) FILTER (WHERE n >= 5) / COUNT(*), 2) AS pct_recompra FROM compras`, 'O limite está alto demais: recorrente é quem comprou 2 vezes ou mais, e clientes com 4 compras, por exemplo, ficam de fora com n >= 5.'],
            ],
          }),
          sq({
            p: 'O reino depende demais de poucos clientes? Mostre uma coluna, pct_top3: o percentual do faturamento total que vem dos 3 clientes que mais gastaram (de 0 a 100, arredondado a 2 casas).',
            cols: ['pct_top3'],
            sol: `WITH gasto AS (
  SELECT customer_id, SUM(total) AS gasto
  FROM sales
  GROUP BY customer_id
)
SELECT ROUND(100.0 * (SELECT SUM(gasto) FROM (SELECT gasto FROM gasto ORDER BY gasto DESC LIMIT 3) top3)
             / (SELECT SUM(gasto) FROM gasto), 2) AS pct_top3`,
            sk: ['sql.share-of-total', 'sql.pareto', 'sql.limit'],
            h: [
              'Há dois valores: o gasto dos três maiores clientes e o gasto de todos.',
              'Calcule o gasto por cliente numa CTE. Os 3 maiores saem de um ORDER BY ... DESC LIMIT 3 numa subquery.',
              'Divida a soma dos três maiores pela soma de todos os clientes, com 100.0 multiplicando para virar porcentagem.',
            ],
            why: 'A concentração de receita é um indicador de risco: se os três maiores clientes representam uma fatia grande, perder um deles dói. Numerador (top 3) e denominador (todos) saem da mesma CTE, o que evita divergência de definição.',
            err: [
              [`WITH gasto AS (SELECT customer_id, SUM(total) AS gasto FROM sales GROUP BY customer_id) SELECT ROUND(100.0 * (SELECT SUM(gasto) FROM (SELECT gasto FROM gasto ORDER BY gasto DESC LIMIT 5) top3) / (SELECT SUM(gasto) FROM gasto), 2) AS pct_top3`, 'O LIMIT está em 5. A pergunta pede os 3 clientes que mais gastaram.'],
              [`WITH gasto AS (SELECT customer_id, SUM(total) AS gasto FROM sales GROUP BY customer_id) SELECT ROUND(100.0 * (SELECT SUM(gasto) FROM (SELECT gasto FROM gasto ORDER BY gasto ASC LIMIT 3) top3) / (SELECT SUM(gasto) FROM gasto), 2) AS pct_top3`, 'ASC pega os 3 que menos gastaram. Os maiores vêm da ordem decrescente.'],
            ],
          }),
          sq({
            p: 'Para cada loja, mostre store_id, em quantos dias diferentes ela vendeu (dias_ativos) e o faturamento médio por dia ativo (fat_por_dia_ativo, arredondado a 2 casas).',
            cols: ['store_id', 'dias_ativos', 'fat_por_dia_ativo'],
            sol: `SELECT store_id,
       COUNT(DISTINCT sale_date) AS dias_ativos,
       ROUND(SUM(total) / COUNT(DISTINCT sale_date), 2) AS fat_por_dia_ativo
FROM sales
GROUP BY store_id`,
            sk: ['sql.business-metric', 'sql.count-distinct', 'sql.dates'],
            h: [
              'O divisor é o número de dias em que a loja realmente vendeu, não o número de vendas e nem os dias do semestre.',
              'Um dia com várias vendas deve contar uma só vez. Qual agregação conta datas diferentes?',
              'COUNT(DISTINCT sale_date) conta os dias ativos, e o faturamento médio por dia ativo é SUM(total) dividido por ele.',
            ],
            why: 'Faturamento por dia ativo mede a intensidade da loja nos dias em que ela funciona. Dividir pelo número de vendas daria o ticket, e dividir pelos dias do calendário misturaria intensidade com a frequência de dias vendendo.',
            err: [
              [`SELECT store_id, COUNT(DISTINCT sale_date) AS dias_ativos, ROUND(SUM(total) / COUNT(*), 2) AS fat_por_dia_ativo FROM sales GROUP BY store_id`, 'Dividir por COUNT(*) dá o ticket médio por venda. O divisor deve ser o número de dias com venda.'],
              [`SELECT store_id, COUNT(DISTINCT sale_date) AS dias_ativos, ROUND(SUM(total) / 181, 2) AS fat_por_dia_ativo FROM sales GROUP BY store_id`, 'Dividir por 181 dias do semestre mede o faturamento por dia de calendário, e não por dia ativo. O divisor muda de loja para loja.'],
            ],
          }),
          sq({
            p: 'O ticket médio bruto ignora o que voltou para os clientes. Mostre numa linha o ticket médio bruto (ticket_bruto: faturamento dividido pelo número de vendas) e o ticket médio líquido (ticket_liquido: faturamento menos os reembolsos, dividido pelo mesmo número de vendas), ambos arredondados a 2 casas.',
            cols: ['ticket_bruto', 'ticket_liquido'],
            sol: `SELECT ROUND(SUM(s.total) / COUNT(*), 2) AS ticket_bruto,
       ROUND((SUM(s.total) - COALESCE(SUM(r.refund), 0)) / COUNT(*), 2) AS ticket_liquido
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id`,
            sk: ['sql.business-metric', 'sql.left-join', 'sql.coalesce'],
            h: [
              'As vendas sem devolução precisam continuar na conta, pois o denominador é o número total de vendas.',
              'Um LEFT JOIN com returns mantém todas as vendas e acrescenta o reembolso só onde ele existe.',
              'No líquido, subtraia a soma dos reembolsos (COALESCE para o caso sem devolução) do faturamento e divida por COUNT(*).',
            ],
            why: 'O LEFT JOIN preserva o universo de vendas, e como cada venda tem no máximo uma devolução, não há duplicação. Os dois tickets compartilham o mesmo denominador, de modo que a diferença entre eles mede apenas o que foi devolvido.',
            err: [
              [`SELECT ROUND(SUM(s.total) / COUNT(*), 2) AS ticket_bruto, ROUND((SUM(s.total) - COALESCE(SUM(r.refund), 0)) / COUNT(*), 2) AS ticket_liquido FROM sales s JOIN returns r ON r.sale_id = s.sale_id`, 'O INNER JOIN deixa só as vendas devolvidas, e ambos os tickets passam a descrever apenas elas. Use LEFT JOIN para manter todas as vendas.'],
            ],
          }),
          sq({
            p: 'Qual categoria domina cada região? Para cada region, mostre a categoria de maior faturamento (category) e quanto ela representa do faturamento da região (pct_da_regiao, de 0 a 100, arredondado a 2 casas).',
            cols: ['region', 'category', 'pct_da_regiao'],
            sol: `WITH rc AS (
  SELECT st.region, p.category, SUM(s.total) AS fat
  FROM sales s
  JOIN stores st ON st.store_id = s.store_id
  JOIN products p ON p.product_id = s.product_id
  GROUP BY st.region, p.category
),
r AS (
  SELECT region, category, fat,
         ROW_NUMBER() OVER (PARTITION BY region ORDER BY fat DESC) AS pos,
         SUM(fat) OVER (PARTITION BY region) AS fat_regiao
  FROM rc
)
SELECT region, category, ROUND(100.0 * fat / fat_regiao, 2) AS pct_da_regiao
FROM r
WHERE pos = 1`,
            sk: ['sql.top-n-group', 'sql.share-of-total', 'sql.window-agg'],
            h: [
              'Duas respostas por região: quem é o líder e qual é a sua fatia. As duas dependem do total da própria região.',
              'Agregue por região e categoria numa CTE. Depois, no mesmo SELECT, numere as categorias de cada região e some a região inteira com janelas.',
              'ROW_NUMBER() OVER (PARTITION BY region ORDER BY fat DESC) elege a líder e SUM(fat) OVER (PARTITION BY region) dá o denominador. Filtre pos = 1 numa consulta de fora.',
            ],
            why: 'As duas janelas usam a mesma partição por região, então o líder e o denominador saem na mesma passada. Filtrar o líder antes de calcular a soma da região perderia o denominador.',
            err: [
              [`WITH rc AS (SELECT st.region, p.category, SUM(s.total) AS fat FROM sales s JOIN stores st ON st.store_id = s.store_id JOIN products p ON p.product_id = s.product_id GROUP BY st.region, p.category), r AS (SELECT region, category, fat, ROW_NUMBER() OVER (PARTITION BY region ORDER BY fat DESC) AS pos, SUM(fat) OVER () AS fat_regiao FROM rc) SELECT region, category, ROUND(100.0 * fat / fat_regiao, 2) AS pct_da_regiao FROM r WHERE pos = 1`, 'A soma sem PARTITION BY é o faturamento do reino. A fatia pedida é sobre o faturamento da própria região.'],
              [`WITH rc AS (SELECT st.region, p.category, SUM(s.total) AS fat FROM sales s JOIN stores st ON st.store_id = s.store_id JOIN products p ON p.product_id = s.product_id GROUP BY st.region, p.category), r AS (SELECT region, category, fat, ROW_NUMBER() OVER (PARTITION BY region ORDER BY fat ASC) AS pos, SUM(fat) OVER (PARTITION BY region) AS fat_regiao FROM rc) SELECT region, category, ROUND(100.0 * fat / fat_regiao, 2) AS pct_da_regiao FROM r WHERE pos = 1`, 'Em ordem crescente, a primeira é a categoria que MENOS fatura na região. A dominante vem da ordem decrescente.'],
            ],
          }),
          an({
            p: 'O conselho pede a "taxa de devolução" e dois analistas calcularam números diferentes. Com os dados do contexto, qual é a taxa de devolução medida em número de vendas, ou seja, o percentual das vendas que foram devolvidas? Responda com duas casas decimais.',
            ctx: tbl('Resumo do semestre', ['Indicador', 'Valor'], [['Vendas', 120], ['Vendas com devolução', 11], ['Faturamento (R$)', 36151.7], ['Total reembolsado (R$)', 3117], ['Clientes que compraram', 17]]),
            ans: [9.17],
            sk: ['sql.business-metric', 'sql.interpretation'],
            h: [
              'A pergunta define a unidade: número de vendas, não dinheiro.',
              'Numerador: quantas vendas foram devolvidas. Denominador: quantas vendas existem no total.',
              'Divida 11 por 120 e multiplique por 100.',
            ],
            why: '11 / 120 = 9,17%. O outro analista dividiu o valor reembolsado pelo faturamento (3117 / 36151,70 = 8,62%), que é uma taxa em dinheiro. As duas são legítimas, mas respondem a perguntas diferentes, e o painel precisa dizer qual está mostrando.',
            err: [[8.62, 'Esse é o valor reembolsado sobre o faturamento (taxa em dinheiro). A pergunta pede a taxa em número de vendas.']],
          }),
        ],
      },
      {
        title: 'As Decisões do Conselho',
        briefing: 'Chega a hora de decidir: fechar, reforçar, reativar. O conselho não quer tabelas, quer a lista de quem agir e o argumento numérico que sustenta cada decisão.',
        difficulty: 'hard',
        exercises: [
          sq({
            p: 'O conselho investigará as lojas que faturam bem, mas devolvem demais. Liste store_id, faturamento e pct_devolvidas (percentual de vendas devolvidas, 2 casas) das lojas com faturamento acima da média das lojas E taxa de devolução acima da taxa geral da rede (devoluções sobre vendas de todas as lojas).',
            cols: ['store_id', 'faturamento', 'pct_devolvidas'],
            sol: `WITH loja AS (
  SELECT s.store_id, SUM(s.total) AS fat, COUNT(*) AS vendas, COUNT(r.return_id) AS devolucoes
  FROM sales s
  LEFT JOIN returns r ON r.sale_id = s.sale_id
  GROUP BY s.store_id
)
SELECT store_id, fat AS faturamento, ROUND(100.0 * devolucoes / vendas, 2) AS pct_devolvidas
FROM loja
WHERE fat > (SELECT AVG(fat) FROM loja)
  AND 1.0 * devolucoes / vendas > (SELECT 1.0 * SUM(devolucoes) / SUM(vendas) FROM loja)`,
            sk: ['sql.cte', 'sql.business-metric', 'sql.interpretation'],
            h: [
              'São duas comparações, cada uma contra uma referência da rede: uma de faturamento e outra de taxa.',
              'Agregue por loja numa CTE, incluindo as vendas sem devolução (LEFT JOIN), e use a própria CTE para calcular as duas referências.',
              'A taxa geral da rede é SUM(devoluções) / SUM(vendas) das lojas, e não a média das taxas. Combine as duas condições com AND.',
            ],
            why: 'AND exige que a loja seja boa em faturamento E ruim em qualidade, que é o perfil a investigar. A taxa de referência é a taxa da rede inteira, calculada pelas somas, para que lojas grandes pesem mais que lojas pequenas.',
            err: [
              [`WITH loja AS (SELECT s.store_id, SUM(s.total) AS fat, COUNT(*) AS vendas, COUNT(r.return_id) AS devolucoes FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id) SELECT store_id, fat AS faturamento, ROUND(100.0 * devolucoes / vendas, 2) AS pct_devolvidas FROM loja WHERE fat > (SELECT AVG(fat) FROM loja) OR 1.0 * devolucoes / vendas > (SELECT 1.0 * SUM(devolucoes) / SUM(vendas) FROM loja)`, 'Com OR basta cumprir uma das condições, e a lista inclui lojas que só faturam bem ou só devolvem muito. O perfil exige as duas ao mesmo tempo.'],
              [`WITH loja AS (SELECT s.store_id, SUM(s.total) AS fat, COUNT(*) AS vendas, COUNT(r.return_id) AS devolucoes FROM sales s JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id) SELECT store_id, fat AS faturamento, ROUND(100.0 * devolucoes / vendas, 2) AS pct_devolvidas FROM loja WHERE fat > (SELECT AVG(fat) FROM loja) AND 1.0 * devolucoes / vendas > (SELECT 1.0 * SUM(devolucoes) / SUM(vendas) FROM loja)`, 'O INNER JOIN com returns descarta as vendas sem devolução: o faturamento encolhe e a taxa vira 100%. Use LEFT JOIN.'],
            ],
          }),
          sq({
            p: 'O time de relacionamento quer os clientes em queda forte. Liste customer_id, gasto_t1 (janeiro a março de 2026) e gasto_t2 (abril a junho de 2026) dos clientes que compraram no primeiro trimestre e cujo gasto no segundo trimestre foi de no máximo metade do gasto do primeiro.',
            cols: ['customer_id', 'gasto_t1', 'gasto_t2'],
            sol: `WITH g AS (
  SELECT customer_id,
         SUM(total) FILTER (WHERE sale_date < '2026-04-01') AS gasto_t1,
         COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-04-01'), 0) AS gasto_t2
  FROM sales
  GROUP BY customer_id
)
SELECT customer_id, gasto_t1, gasto_t2
FROM g
WHERE gasto_t1 IS NOT NULL AND gasto_t2 <= 0.5 * gasto_t1`,
            sk: ['sql.conditional-agg', 'sql.growth', 'sql.coalesce'],
            h: [
              'Cada cliente precisa de duas colunas lado a lado, uma por trimestre, antes de ser comparado.',
              'Use somas condicionais por data. Um cliente que não comprou no 2º trimestre deve valer 0 nessa coluna, e quem não comprou no 1º não tem queda para medir.',
              '"No máximo metade" é gasto_t2 <= 0.5 * gasto_t1, com o igual incluído.',
            ],
            why: 'A soma condicional produz NULL quando não há linha no período. No T2, o NULL vira 0 (o cliente parou de comprar, que é a queda máxima); no T1, o NULL significa "sem base de comparação" e o cliente fica fora.',
            err: [
              [`WITH g AS (SELECT customer_id, SUM(total) FILTER (WHERE sale_date < '2026-04-01') AS gasto_t1, COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-04-01'), 0) AS gasto_t2 FROM sales GROUP BY customer_id) SELECT customer_id, gasto_t1, gasto_t2 FROM g WHERE gasto_t1 IS NOT NULL AND gasto_t2 < gasto_t1`, 'Esse filtro devolve qualquer queda, pequena ou grande. O pedido é de uma queda de pelo menos 50%.'],
              [`WITH g AS (SELECT customer_id, SUM(total) FILTER (WHERE sale_date < '2026-04-01') AS gasto_t1, COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-04-01'), 0) AS gasto_t2 FROM sales GROUP BY customer_id) SELECT customer_id, gasto_t1, gasto_t2 FROM g WHERE gasto_t1 IS NOT NULL AND gasto_t2 < 0.4 * gasto_t1`, 'O corte de 40% deixa de fora clientes que perderam entre 50% e 60%. "No máximo metade" é 0.5 com o igual incluído.'],
            ],
          }),
          sq({
            p: 'O almoxarifado quer identificar produtos que só vendem em parte do semestre. Liste product_id, name e meses_com_venda (quantos meses diferentes tiveram venda) dos produtos que venderam em no máximo 4 dos 6 meses.',
            cols: ['product_id', 'name', 'meses_com_venda'],
            sol: `SELECT p.product_id, p.name,
       COUNT(DISTINCT DATE_TRUNC('month', s.sale_date)) AS meses_com_venda
FROM products p
JOIN sales s ON s.product_id = p.product_id
GROUP BY p.product_id, p.name
HAVING COUNT(DISTINCT DATE_TRUNC('month', s.sale_date)) <= 4`,
            sk: ['sql.count-distinct', 'sql.having', 'sql.date-trunc'],
            h: [
              'A unidade de contagem é o mês em que houve venda, não a venda.',
              'Trunque a data para o primeiro dia do mês e conte os valores distintos por produto.',
              'O filtro é sobre um agregado, então vai no HAVING: no máximo 4 inclui o 4.',
            ],
            why: 'DATE_TRUNC reduz cada data ao mês, e COUNT(DISTINCT ...) conta quantos meses diferentes aparecem. A condição sobre essa contagem pertence ao HAVING, e a fronteira "no máximo 4" pede <=.',
            err: [
              [`SELECT p.product_id, p.name, COUNT(*) AS meses_com_venda FROM products p JOIN sales s ON s.product_id = p.product_id GROUP BY p.product_id, p.name HAVING COUNT(*) <= 4`, 'COUNT(*) conta vendas, não meses. Um produto com 5 vendas no mesmo mês teria "5 meses".'],
            ],
          }),
          sq({
            p: 'A diretoria só abre vagas em lojas onde o faturamento por vendedor cadastrado passa de 3000. Para cada loja nessa condição, mostre store_id e fat_por_vendedor (faturamento da loja dividido pelo número de vendedores cadastrados nela, arredondado a 2 casas).',
            cols: ['store_id', 'fat_por_vendedor'],
            sol: `WITH vendedores AS (
  SELECT store_id, COUNT(*) AS qtd
  FROM sellers
  GROUP BY store_id
),
faturamento AS (
  SELECT store_id, SUM(total) AS fat
  FROM sales
  GROUP BY store_id
)
SELECT f.store_id, ROUND(f.fat / v.qtd, 2) AS fat_por_vendedor
FROM faturamento f
JOIN vendedores v ON v.store_id = f.store_id
WHERE f.fat / v.qtd > 3000`,
            sk: ['sql.cte-chain', 'sql.fan-out', 'sql.business-metric'],
            h: [
              'Dois níveis diferentes: vendedores cadastrados na loja e vendas da loja. Juntá-los diretamente multiplica as linhas.',
              'Resuma cada lado por loja em sua própria CTE e junte os resumos pelo store_id, uma linha para cada lado.',
              'Divida o faturamento da loja pelo número de vendedores cadastrados e aplique o filtro de 3000 nesse resultado.',
            ],
            why: 'Pré-agregar cada lado por loja antes do JOIN mantém a relação 1:1 entre os resumos. Juntar sellers com sales diretamente repetiria cada venda uma vez por vendedor e dobraria o faturamento da loja.',
            err: [
              [`SELECT st.store_id, ROUND(SUM(s.total) / COUNT(DISTINCT se.seller_id), 2) AS fat_por_vendedor FROM stores st JOIN sellers se ON se.store_id = st.store_id JOIN sales s ON s.store_id = st.store_id GROUP BY st.store_id HAVING SUM(s.total) / COUNT(DISTINCT se.seller_id) > 3000`, 'Juntar sellers e sales pela loja repete cada venda uma vez por vendedor: o faturamento dobra e lojas que não passam de 3000 entram na lista. Pré-agregue cada lado.'],
            ],
          }),
          ch({
            p: 'O conselho quer cortar a categoria que menos contribui para o reino. Nenhuma métrica sozinha resolve: o resumo do contexto mostra que Artefatos vende pouco e devolve muito, mas também tem as vendas de maior valor. Qual combinação sustenta melhor a decisão?',
            ctx: tbl('Resumo por categoria', ['Categoria', 'Vendas', 'Faturamento', 'Devoluções'], [['Armaduras', 25, 11508, 2], ['Armas', 21, 7670, 1], ['Artefatos', 11, 9485, 2], ['Pergaminhos', 26, 3214.6, 3], ['Poções', 37, 4274.1, 3]]),
            opts: [
              'Faturamento líquido de reembolsos, junto com a tendência dos últimos meses e a quantidade de clientes distintos que a compram.',
              'Apenas o número de vendas, porque quem vende menos é quem menos contribui.',
              'Apenas a taxa de devolução, porque a categoria que mais devolve é sempre a pior.',
              'A ordem alfabética das categorias, para não favorecer nenhuma.',
            ],
            ok: 0,
            sk: ['sql.business-metric', 'sql.interpretation'],
            h: [
              'Veja o que cada métrica deixa escondido: Artefatos tem poucas vendas, mas o faturamento é o segundo maior.',
              'Uma decisão de corte combina valor (quanto entra de verdade), risco (devoluções) e direção (tendência), e olha quantas pessoas dependem da categoria.',
              'Procure a opção que une o líquido dos reembolsos com tendência e alcance de clientes, em vez de usar um único número.',
            ],
            why: 'Contar vendas ignora o valor (Artefatos tem poucas vendas e muito faturamento). A taxa de devolução sozinha ignora o tamanho do negócio. O faturamento líquido, a tendência e o alcance de clientes combinam valor, risco e direção, que é o que uma decisão de corte pede.',
            err: [
              [1, 'O número de vendas ignora o valor: Artefatos tem poucas vendas e faturamento alto.'],
              [2, 'Uma taxa alta com poucas vendas pode ser pouco material. A taxa é um alerta, não um critério único.'],
            ],
          }),
          sq({
            p: 'O prêmio de melhor vendedor combina três critérios: faturamento total, número de clientes diferentes atendidos e ticket médio. Rankeie os vendedores em cada critério (1 = melhor, empates dividem a mesma posição) e some as três posições (score; quanto menor, melhor). Mostre seller_id e score dos 3 melhores, do menor para o maior score.',
            cols: ['seller_id', 'score'],
            ordered: true,
            sol: `WITH m AS (
  SELECT seller_id, SUM(total) AS fat, COUNT(DISTINCT customer_id) AS clientes, AVG(total) AS ticket
  FROM sales
  GROUP BY seller_id
),
r AS (
  SELECT seller_id,
         RANK() OVER (ORDER BY fat DESC) AS r_fat,
         RANK() OVER (ORDER BY clientes DESC) AS r_clientes,
         RANK() OVER (ORDER BY ticket DESC) AS r_ticket
  FROM m
)
SELECT seller_id, r_fat + r_clientes + r_ticket AS score
FROM r
ORDER BY score
LIMIT 3`,
            sk: ['sql.window-rank', 'sql.cte-chain', 'sql.top-n-group'],
            h: [
              'Cada critério gera uma coluna de métrica; cada métrica gera sua própria posição.',
              'Calcule as três métricas por vendedor numa CTE e, na seguinte, use RANK() OVER (ORDER BY ... DESC) uma vez por critério.',
              'Some as três posições, ordene pelo score crescente (menor é melhor) e limite a 3 linhas.',
            ],
            why: 'Transformar métricas em posições coloca critérios de escalas muito diferentes (reais, pessoas, reais por venda) na mesma régua. A soma das posições é simples de explicar, e a ordem crescente reflete que 1 é a melhor colocação.',
            err: [
              [`WITH m AS (SELECT seller_id, SUM(total) AS fat, COUNT(DISTINCT customer_id) AS clientes, AVG(total) AS ticket FROM sales GROUP BY seller_id), r AS (SELECT seller_id, RANK() OVER (ORDER BY fat DESC) AS r_fat, RANK() OVER (ORDER BY clientes DESC) AS r_clientes, RANK() OVER (ORDER BY ticket DESC) AS r_ticket FROM m) SELECT seller_id, r_fat + r_clientes + r_ticket AS score FROM r ORDER BY score DESC LIMIT 3`, 'Ordem decrescente do score lista os piores colocados. Como 1 é a melhor posição, o menor score é o melhor.'],
              [`WITH m AS (SELECT seller_id, SUM(total) AS fat, COUNT(DISTINCT customer_id) AS clientes, AVG(total) AS ticket FROM sales GROUP BY seller_id), r AS (SELECT seller_id, RANK() OVER (ORDER BY fat ASC) AS r_fat, RANK() OVER (ORDER BY clientes ASC) AS r_clientes, RANK() OVER (ORDER BY ticket ASC) AS r_ticket FROM m) SELECT seller_id, r_fat + r_clientes + r_ticket AS score FROM r ORDER BY score LIMIT 3`, 'As posições foram calculadas em ordem crescente: a posição 1 ficou com o PIOR vendedor de cada critério. Ranqueie do maior para o menor.'],
            ],
          }),
        ],
      },
    ],
  },
}

export default ext
