import type { ContentExtra } from './apply.ts'

const K = 'kingdom'

/** Two new missions per stage: an applied business case and a pitfalls mission. */
export const extra: ContentExtra = {
  missions: {
    // ------------------------------------------------------------------ DATAS
    'sql-dates': [
      {
        title: 'A Vigília do Mercador',
        briefing: 'O gerente comercial quer um painel de ritmo do semestre: semanas, lojas paradas, clientes sumidos, prazos de devolução e a correria do fim do mês.',
        difficulty: 'medium',
        exercises: [{
          dataset: K, difficulty: 'medium',
          prompt: 'O gerente acompanha o reino semana a semana. Para cada semana com vendas, mostre a data da segunda-feira que abre a semana (semana, como data), o número de vendas (vendas) e o faturamento (faturamento). Dica: no PostgreSQL, a semana de date_trunc começa na segunda-feira.',
          expectedColumns: ['semana', 'vendas', 'faturamento'],
          solution: "SELECT date_trunc('week', sale_date)::date AS semana, COUNT(*) AS vendas, SUM(total) AS faturamento FROM sales GROUP BY 1",
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'Alguma loja está parada? Para cada loja, mostre name, a data da sua última venda (ultima_venda) e há quantos dias ela estava sem vender em 30/06/2026 (dias_sem_vender).',
          expectedColumns: ['name', 'ultima_venda', 'dias_sem_vender'],
          solution: "SELECT st.name, MAX(s.sale_date) AS ultima_venda, DATE '2026-06-30' - MAX(s.sale_date) AS dias_sem_vender FROM stores st JOIN sales s ON s.store_id = st.store_id GROUP BY st.store_id, st.name",
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'O time de relacionamento quer reativar clientes sumidos. Liste name, tier e a data da última compra (ultima_compra) dos clientes que já compraram, mas cuja última compra aconteceu mais de 45 dias antes de 30/06/2026.',
          expectedColumns: ['name', 'tier', 'ultima_compra'],
          solution: "SELECT c.name, c.tier, MAX(s.sale_date) AS ultima_compra FROM customers c JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.customer_id, c.name, c.tier HAVING DATE '2026-06-30' - MAX(s.sale_date) > 45",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'A política do reino aceita devoluções em até 10 dias depois da venda. Para cada loja com devoluções, mostre name, quantas devoluções chegaram dentro do prazo, com até 10 dias (no_prazo), e quantas chegaram depois (fora_do_prazo).',
          expectedColumns: ['name', 'no_prazo', 'fora_do_prazo'],
          solution: 'SELECT st.name, SUM(CASE WHEN r.returned_on - s.sale_date <= 10 THEN 1 ELSE 0 END) AS no_prazo, SUM(CASE WHEN r.returned_on - s.sale_date > 10 THEN 1 ELSE 0 END) AS fora_do_prazo FROM returns r JOIN sales s ON s.sale_id = r.sale_id JOIN stores st ON st.store_id = s.store_id GROUP BY st.store_id, st.name',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Os vendedores correm para bater a meta no fim do mês? Para cada mês, mostre o primeiro dia do mês (mes, como data), o faturamento do mês (faturamento) e o faturamento dos últimos 7 dias do mês (ultimos_7_dias), por exemplo de 25 a 31 de janeiro ou de 22 a 28 de fevereiro.',
          expectedColumns: ['mes', 'faturamento', 'ultimos_7_dias'],
          solution: "SELECT date_trunc('month', sale_date)::date AS mes, SUM(total) AS faturamento, SUM(CASE WHEN sale_date >= (date_trunc('month', sale_date) + interval '1 month')::date - 7 THEN total ELSE 0 END) AS ultimos_7_dias FROM sales GROUP BY 1",
        }],
      },
      {
        title: 'Os Paradoxos de Chronos',
        briefing: 'O tempo engana quem tem pressa: anos que se misturam, meses curtos, contagens que perdem um dia e meses vazios que somem da média. Chronos cobra cada descuido.',
        difficulty: 'medium',
        exercises: [{
          dataset: K, difficulty: 'medium',
          prompt: 'Quantos clientes se cadastraram em cada mês? Mostre o primeiro dia do mês de cadastro (mes, como data, por exemplo 2025-03-01) e a quantidade de cadastros (cadastros). Atenção: os cadastros (joined_on) se espalham por mais de um ano.',
          expectedColumns: ['mes', 'cadastros'],
          solution: "SELECT date_trunc('month', joined_on)::date AS mes, COUNT(*) AS cadastros FROM customers GROUP BY 1",
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'O caixa registra cada reembolso no dia da devolução (returned_on), não no dia da venda. Quanto saiu do caixa em reembolsos (refund) em junho de 2026? Mostre uma coluna, reembolsos.',
          expectedColumns: ['reembolsos'],
          solution: "SELECT SUM(refund) AS reembolsos FROM returns WHERE returned_on >= DATE '2026-06-01' AND returned_on < DATE '2026-07-01'",
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'O Festival dos Pergaminhos durou de 10/03/2026 a 20/03/2026, incluindo os dois dias. Mostre o número de vendas no período (vendas), a duração do festival em dias, contando o primeiro e o último (dias), e a média de vendas por dia (vendas_por_dia, com casas decimais).',
          expectedColumns: ['vendas', 'dias', 'vendas_por_dia'],
          solution: "SELECT COUNT(*) AS vendas, DATE '2026-03-20' - DATE '2026-03-10' + 1 AS dias, 1.0 * COUNT(*) / (DATE '2026-03-20' - DATE '2026-03-10' + 1) AS vendas_por_dia FROM sales WHERE sale_date BETWEEN DATE '2026-03-10' AND DATE '2026-03-20'",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'O tesoureiro desconfia das vendas lançadas no último dia de cada mês. Liste sale_id e sale_date das vendas feitas no último dia do respectivo mês. Lembre que nem todo mês termina no dia 31.',
          expectedColumns: ['sale_id', 'sale_date'],
          solution: "SELECT sale_id, sale_date FROM sales WHERE sale_date = (date_trunc('month', sale_date) + interval '1 month')::date - 1",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Qual foi o faturamento médio mensal de cada loja no semestre, de janeiro a junho de 2026? Mostre store_id e media_mensal (arredondada a 2 casas). Um mês em que a loja não vendeu nada conta como faturamento zero.',
          expectedColumns: ['store_id', 'media_mensal'],
          solution: "SELECT store_id, ROUND(SUM(total) / 6, 2) AS media_mensal FROM sales WHERE sale_date >= DATE '2026-01-01' AND sale_date < DATE '2026-07-01' GROUP BY store_id",
        }],
      },
    ],

    // ------------------------------------------------------------- SUBQUERIES
    'sql-subqueries': [
      {
        title: 'Os Rastros na Caverna',
        briefing: 'Antes da nova campanha, o time de relacionamento quer seguir os rastros dos clientes: quem sumiu, quem gasta acima do reino e quem já explorou todas as categorias.',
        difficulty: 'medium',
        exercises: [{
          dataset: K, difficulty: 'medium',
          prompt: 'Liste customer_id e name dos clientes que compraram no primeiro trimestre (janeiro a março de 2026), mas não fizeram nenhuma compra em junho de 2026.',
          expectedColumns: ['customer_id', 'name'],
          solution: "SELECT c.customer_id, c.name FROM customers c WHERE c.customer_id IN (SELECT customer_id FROM sales WHERE sale_date < DATE '2026-04-01') AND NOT EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id AND s.sale_date >= DATE '2026-06-01' AND s.sale_date < DATE '2026-07-01')",
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'Quais clientes compram, em média, mais caro que o reino? Liste name e o ticket médio do cliente (ticket_medio, arredondado a 2 casas) dos clientes cujo ticket médio é maior que o ticket médio de todas as vendas.',
          expectedColumns: ['name', 'ticket_medio'],
          solution: 'SELECT c.name, ROUND(AVG(s.total), 2) AS ticket_medio FROM customers c JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.customer_id, c.name HAVING AVG(s.total) > (SELECT AVG(total) FROM sales)',
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'A campanha vai começar pelo produto que mais faturou no semestre. Liste o name dos clientes que compraram esse produto pelo menos uma vez (cada cliente uma vez).',
          expectedColumns: ['name'],
          solution: 'SELECT name FROM customers WHERE customer_id IN (SELECT customer_id FROM sales WHERE product_id = (SELECT product_id FROM sales GROUP BY product_id ORDER BY SUM(total) DESC LIMIT 1))',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Quem está gastando mais com o tempo? Liste name, o gasto no 1º trimestre (gasto_t1, janeiro a março) e o gasto no 2º trimestre (gasto_t2, abril a junho) dos clientes que gastaram mais no 2º trimestre do que no 1º. Um trimestre sem compras vale 0.',
          expectedColumns: ['name', 'gasto_t1', 'gasto_t2'],
          solution: "SELECT name, gasto_t1, gasto_t2 FROM (SELECT c.name, COALESCE((SELECT SUM(s.total) FROM sales s WHERE s.customer_id = c.customer_id AND s.sale_date < DATE '2026-04-01'), 0) AS gasto_t1, COALESCE((SELECT SUM(s.total) FROM sales s WHERE s.customer_id = c.customer_id AND s.sale_date >= DATE '2026-04-01' AND s.sale_date < DATE '2026-07-01'), 0) AS gasto_t2 FROM customers c) t WHERE gasto_t2 > gasto_t1",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Os exploradores completos ganharão um título. Liste customer_id e name dos clientes que compraram produtos de todas as categorias que existem no catálogo.',
          expectedColumns: ['customer_id', 'name'],
          solution: 'SELECT c.customer_id, c.name FROM customers c WHERE c.customer_id IN (SELECT s.customer_id FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY s.customer_id HAVING COUNT(DISTINCT p.category) = (SELECT COUNT(DISTINCT category) FROM products))',
        }],
      },
      {
        title: 'Ecos Enganosos',
        briefing: 'Nas cavernas, uma subquery mal formulada devolve silêncio, erro ou a resposta errada com cara de certa. Aprenda a distinguir o eco verdadeiro do falso.',
        difficulty: 'hard',
        exercises: [{
          dataset: K, difficulty: 'medium',
          prompt: 'O marketing quer fazer eventos nas cidades onde nenhum cliente bronze mora. Liste name e city das lojas cuja cidade não aparece entre as cidades dos clientes de nível bronze. Cuidado: alguns clientes não têm cidade cadastrada (NULL).',
          expectedColumns: ['name', 'city'],
          solution: "SELECT st.name, st.city FROM stores st WHERE NOT EXISTS (SELECT 1 FROM customers c WHERE c.tier = 'bronze' AND c.city = st.city)",
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'Liste sale_id, store_id e total das vendas feitas em lojas da região Sul cujo total supera o ticket médio das vendas dessa mesma região. Atenção: a região Sul tem mais de uma loja.',
          expectedColumns: ['sale_id', 'store_id', 'total'],
          solution: "SELECT sale_id, store_id, total FROM sales WHERE store_id IN (SELECT store_id FROM stores WHERE region = 'Sul') AND total > (SELECT AVG(total) FROM sales WHERE store_id IN (SELECT store_id FROM stores WHERE region = 'Sul'))",
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'Quais vendedores já fecharam alguma venda com total acima de 1000? Liste o name desses vendedores, cada um uma vez.',
          expectedColumns: ['name'],
          solution: 'SELECT se.name FROM sellers se WHERE EXISTS (SELECT 1 FROM sales s WHERE s.seller_id = se.seller_id AND s.total > 1000)',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Liste name, tier e o gasto total (gasto) dos clientes cujo gasto total é maior que o gasto total médio dos clientes compradores do mesmo nível. Compare gasto de cliente com gasto de cliente, não com o valor de uma venda.',
          expectedColumns: ['name', 'tier', 'gasto'],
          solution: 'SELECT g.name, g.tier, g.gasto FROM (SELECT c.customer_id, c.name, c.tier, SUM(s.total) AS gasto FROM customers c JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.customer_id, c.name, c.tier) g WHERE g.gasto > (SELECT AVG(g2.gasto) FROM (SELECT c2.customer_id, c2.tier, SUM(s2.total) AS gasto FROM customers c2 JOIN sales s2 ON s2.customer_id = c2.customer_id GROUP BY c2.customer_id, c2.tier) g2 WHERE g2.tier = g.tier)',
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'O cronista quer fechar o livro com as vendas do último dia com movimento no semestre. Liste sale_id, sale_date e total de todas as vendas feitas na data mais recente registrada.',
          expectedColumns: ['sale_id', 'sale_date', 'total'],
          solution: 'SELECT sale_id, sale_date, total FROM sales WHERE sale_date = (SELECT MAX(sale_date) FROM sales)',
        }],
      },
    ],

    // -------------------------------------------------------------------- CTE
    'sql-cte': [
      {
        title: 'O Grimório dos Segmentos',
        briefing: 'O marketing quer dividir os clientes em segmentos de valor, etapa por etapa, antes de desenhar as campanhas do próximo semestre.',
        difficulty: 'hard',
        exercises: [{
          dataset: K, difficulty: 'medium',
          prompt: 'Primeira etapa do mapa: para cada cliente que comprou, mostre customer_id, o número de compras (compras), o gasto total (gasto) e há quantos dias ele estava sem comprar em 30/06/2026 (dias_sem_comprar).',
          expectedColumns: ['customer_id', 'compras', 'gasto', 'dias_sem_comprar'],
          solution: "SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto, DATE '2026-06-30' - MAX(sale_date) AS dias_sem_comprar FROM sales GROUP BY customer_id",
        }, {
          dataset: K, difficulty: 'medium',
          prompt: "Agora classifique cada cliente que comprou. Mostre customer_id e segmento: 'Campeão' para gasto total de pelo menos 2500; 'Fiel' para quem não é Campeão e tem pelo menos 6 compras; 'Ocasional' para os demais.",
          expectedColumns: ['customer_id', 'segmento'],
          solution: "WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto FROM sales GROUP BY customer_id) SELECT customer_id, CASE WHEN gasto >= 2500 THEN 'Campeão' WHEN compras >= 6 THEN 'Fiel' ELSE 'Ocasional' END AS segmento FROM base",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: "Com os mesmos segmentos (Campeão: gasto de pelo menos 2500; Fiel: não Campeão com pelo menos 6 compras; Ocasional: os demais), mostre para cada segmento quantos clientes ele tem (clientes) e o gasto médio por cliente (gasto_medio, arredondado a 2 casas).",
          expectedColumns: ['segmento', 'clientes', 'gasto_medio'],
          solution: "WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto FROM sales GROUP BY customer_id), seg AS (SELECT customer_id, gasto, CASE WHEN gasto >= 2500 THEN 'Campeão' WHEN compras >= 6 THEN 'Fiel' ELSE 'Ocasional' END AS segmento FROM base) SELECT segmento, COUNT(*) AS clientes, ROUND(AVG(gasto), 2) AS gasto_medio FROM seg GROUP BY segmento",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Alerta de esfriamento: liste name e dias_sem_comprar (dias entre a última compra e 30/06/2026) dos clientes do segmento Fiel (não Campeão, com pelo menos 6 compras; Campeão é quem gastou pelo menos 2500) que estão há mais de 20 dias sem comprar.',
          expectedColumns: ['name', 'dias_sem_comprar'],
          solution: "WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto, DATE '2026-06-30' - MAX(sale_date) AS dias_sem_comprar FROM sales GROUP BY customer_id), fieis AS (SELECT * FROM base WHERE gasto < 2500 AND compras >= 6) SELECT c.name, f.dias_sem_comprar FROM fieis f JOIN customers c ON c.customer_id = f.customer_id WHERE f.dias_sem_comprar > 20",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Quanto cada segmento sustenta o reino? Com as mesmas regras de segmento, mostre segmento e o percentual do faturamento total do reino que vem dos seus clientes (pct_faturamento, de 0 a 100, arredondado a 2 casas).',
          expectedColumns: ['segmento', 'pct_faturamento'],
          solution: "WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto FROM sales GROUP BY customer_id), seg AS (SELECT gasto, CASE WHEN gasto >= 2500 THEN 'Campeão' WHEN compras >= 6 THEN 'Fiel' ELSE 'Ocasional' END AS segmento FROM base), tot AS (SELECT segmento, SUM(gasto) AS fat FROM seg GROUP BY segmento) SELECT segmento, ROUND(100.0 * fat / (SELECT SUM(fat) FROM tot), 2) AS pct_faturamento FROM tot",
        }],
      },
      {
        title: 'Mapas Mal Traçados',
        briefing: 'Uma etapa errada no mapa leva o grupo inteiro ao abismo: divisões que truncam, JOINs que multiplicam, médias que esquecem quem ficou de fora e empates que somem.',
        difficulty: 'hard',
        exercises: [{
          dataset: K, difficulty: 'medium',
          prompt: 'Que percentual das vendas do semestre foi devolvido? Conte as vendas e as devoluções em etapas e mostre uma coluna, pct_devolvidas (de 0 a 100, com casas decimais).',
          expectedColumns: ['pct_devolvidas'],
          solution: 'WITH v AS (SELECT COUNT(*) AS vendas FROM sales), d AS (SELECT COUNT(*) AS devolvidas FROM returns) SELECT 100.0 * d.devolvidas / v.vendas AS pct_devolvidas FROM v, d',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Para cada loja, mostre store_id, quantos vendedores ela tem cadastrados (vendedores) e o faturamento da loja (faturamento). Confira se o faturamento não ficou maior do que deveria.',
          expectedColumns: ['store_id', 'vendedores', 'faturamento'],
          solution: 'WITH v AS (SELECT store_id, COUNT(*) AS vendedores FROM sellers GROUP BY store_id), f AS (SELECT store_id, SUM(total) AS faturamento FROM sales GROUP BY store_id) SELECT v.store_id, v.vendedores, f.faturamento FROM v JOIN f ON f.store_id = v.store_id',
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'Qual é o gasto médio por cliente cadastrado? Considere todos os clientes da tabela customers: quem nunca comprou entra na média com gasto 0. Mostre uma coluna, gasto_medio, arredondada a 2 casas.',
          expectedColumns: ['gasto_medio'],
          solution: 'WITH g AS (SELECT customer_id, SUM(total) AS gasto FROM sales GROUP BY customer_id) SELECT ROUND(AVG(COALESCE(g.gasto, 0)), 2) AS gasto_medio FROM customers c LEFT JOIN g ON g.customer_id = c.customer_id',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Para cada loja, mostre name e o número de vendas de produtos da categoria Artefatos (vendas_artefatos). Todas as lojas devem aparecer; as que não venderam nenhum Artefato aparecem com 0.',
          expectedColumns: ['name', 'vendas_artefatos'],
          solution: "WITH a AS (SELECT s.store_id, COUNT(*) AS n FROM sales s JOIN products p ON p.product_id = s.product_id WHERE p.category = 'Artefatos' GROUP BY s.store_id) SELECT st.name, COALESCE(a.n, 0) AS vendas_artefatos FROM stores st LEFT JOIN a ON a.store_id = st.store_id",
        }, {
          dataset: K, difficulty: 'medium',
          prompt: "Qual foi o mês mais fraco do semestre em número de vendas? Mostre mes ('YYYY-MM') e vendas. Se mais de um mês empatar com o menor número, todos devem aparecer.",
          expectedColumns: ['mes', 'vendas'],
          solution: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) AS vendas FROM sales GROUP BY 1) SELECT mes, vendas FROM m WHERE vendas = (SELECT MIN(vendas) FROM m)",
        }],
      },
    ],

    // ------------------------------------------------------- WINDOW FUNCTIONS
    'sql-window-functions': [
      {
        title: 'A Corrida das Lojas',
        briefing: 'O conselho transformou o semestre numa corrida entre as lojas. Quem liderou cada mês, com que folga, e quando cada loja chegou à metade do seu caminho?',
        difficulty: 'hard',
        exercises: [{
          dataset: K, difficulty: 'medium',
          prompt: "Para cada loja e cada mês em que ela vendeu, mostre store_id, mes ('YYYY-MM'), faturamento e a posição da loja naquele mês (posicao, 1 = maior faturamento do mês).",
          expectedColumns: ['store_id', 'mes', 'faturamento', 'posicao'],
          solution: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2) SELECT store_id, mes, faturamento, RANK() OVER (PARTITION BY mes ORDER BY faturamento DESC) AS posicao FROM m",
        }, {
          dataset: K, difficulty: 'medium',
          prompt: "Para cada loja e cada mês em que ela vendeu, mostre store_id, mes ('YYYY-MM') e quanto a loja representou do faturamento do reino naquele mês (pct_do_mes, de 0 a 100, arredondado a 2 casas).",
          expectedColumns: ['store_id', 'mes', 'pct_do_mes'],
          solution: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2) SELECT store_id, mes, ROUND(100.0 * faturamento / SUM(faturamento) OVER (PARTITION BY mes), 2) AS pct_do_mes FROM m",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: "Quem liderou cada mês e com que peso? Para cada mês ('YYYY-MM', mes), mostre o store_id da loja de maior faturamento e quanto ela representou do faturamento do reino naquele mês (pct_do_mes, de 0 a 100, arredondado a 2 casas).",
          expectedColumns: ['mes', 'store_id', 'pct_do_mes'],
          solution: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2), r AS (SELECT mes, store_id, RANK() OVER (PARTITION BY mes ORDER BY faturamento DESC) AS posicao, 100.0 * faturamento / SUM(faturamento) OVER (PARTITION BY mes) AS pct FROM m) SELECT mes, store_id, ROUND(pct, 2) AS pct_do_mes FROM r WHERE posicao = 1",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Placar da corrida: para cada loja que liderou pelo menos um mês em faturamento, mostre store_id e em quantos meses ela foi a líder (meses_na_lideranca).',
          expectedColumns: ['store_id', 'meses_na_lideranca'],
          solution: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2), r AS (SELECT store_id, RANK() OVER (PARTITION BY mes ORDER BY faturamento DESC) AS posicao FROM m) SELECT store_id, COUNT(*) AS meses_na_lideranca FROM r WHERE posicao = 1 GROUP BY store_id",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: "Em que mês cada loja chegou à metade do seu faturamento do semestre? Para cada loja, mostre store_id e o primeiro mês ('YYYY-MM', mes_metade) em que o faturamento acumulado da loja, mês a mês, atingiu pelo menos 50% do faturamento total dela no semestre.",
          expectedColumns: ['store_id', 'mes_metade'],
          solution: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2), a AS (SELECT store_id, mes, SUM(faturamento) OVER (PARTITION BY store_id ORDER BY mes) AS acumulado, SUM(faturamento) OVER (PARTITION BY store_id) AS total_loja FROM m) SELECT store_id, MIN(mes) AS mes_metade FROM a WHERE acumulado >= 0.5 * total_loja GROUP BY store_id",
        }],
      },
      {
        title: 'Ilusões do Observatório',
        briefing: 'As lentes do observatório distorcem a visão de quem não as ajusta: empates, molduras padrão, filtros na hora errada e meses que desaparecem da linha do tempo.',
        difficulty: 'hard',
        exercises: [{
          dataset: K, difficulty: 'medium',
          prompt: 'Ranqueie os clientes que compraram pelo número de compras. Mostre customer_id, compras e posicao (1 = quem mais comprou). Clientes com o mesmo número de compras dividem a posição, e a posição seguinte não pula números.',
          expectedColumns: ['customer_id', 'compras', 'posicao'],
          solution: 'WITH c AS (SELECT customer_id, COUNT(*) AS compras FROM sales GROUP BY customer_id) SELECT customer_id, compras, DENSE_RANK() OVER (ORDER BY compras DESC) AS posicao FROM c',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Para cada venda de junho de 2026, mostre sale_id e o faturamento acumulado da loja no ano até aquela venda, inclusive (acumulado_no_ano), acumulando desde janeiro por sale_date e, em caso de empate, por sale_id.',
          expectedColumns: ['sale_id', 'acumulado_no_ano'],
          solution: "WITH a AS (SELECT sale_id, sale_date, SUM(total) OVER (PARTITION BY store_id ORDER BY sale_date, sale_id) AS acumulado_no_ano FROM sales) SELECT sale_id, acumulado_no_ano FROM a WHERE sale_date >= DATE '2026-06-01' AND sale_date < DATE '2026-07-01'",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Para cada venda, mostre sale_id e o total da última venda do semestre feita pelo mesmo vendedor (ultima_venda_vendedor), pela ordem de sale_date. Toda venda de um vendedor deve mostrar o mesmo valor.',
          expectedColumns: ['sale_id', 'ultima_venda_vendedor'],
          solution: 'SELECT sale_id, LAST_VALUE(total) OVER (PARTITION BY seller_id ORDER BY sale_date ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS ultima_venda_vendedor FROM sales',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: "De fevereiro a junho de 2026, para cada loja e cada mês em que ela vendeu, mostre store_id, mes ('YYYY-MM'), faturamento e o faturamento da loja no mês imediatamente anterior do calendário (mes_anterior), com 0 quando a loja não vendeu nada nesse mês anterior.",
          expectedColumns: ['store_id', 'mes', 'faturamento', 'mes_anterior'],
          solution: "WITH m AS (SELECT store_id, date_trunc('month', sale_date)::date AS m, SUM(total) AS faturamento FROM sales GROUP BY 1, 2) SELECT a.store_id, to_char(a.m, 'YYYY-MM') AS mes, a.faturamento, COALESCE(b.faturamento, 0) AS mes_anterior FROM m a LEFT JOIN m b ON b.store_id = a.store_id AND b.m = (a.m - interval '1 month')::date WHERE a.m >= DATE '2026-02-01'",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Para cada cliente que comprou, mostre customer_id, sale_id e total da sua última compra. Se o cliente fez mais de uma compra no mesmo dia, vale a de maior sale_id. Uma linha por cliente.',
          expectedColumns: ['customer_id', 'sale_id', 'total'],
          solution: 'WITH r AS (SELECT customer_id, sale_id, total, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date DESC, sale_id DESC) AS rn FROM sales) SELECT customer_id, sale_id, total FROM r WHERE rn = 1',
        }],
      },
    ],

    // ----------------------------------------------------------- BUSINESS SQL
    'sql-business': [
      {
        title: 'O Enigma da Receita de Maio',
        briefing: 'Maio teve o maior número de vendas do semestre e, mesmo assim, o pior faturamento. O conselho quer entender o que aconteceu antes de mudar as metas.',
        difficulty: 'hard',
        exercises: [{
          dataset: K, difficulty: 'medium',
          prompt: "Compare abril e maio de 2026. Para cada um dos dois meses, mostre mes ('YYYY-MM'), vendas (número de vendas), faturamento, ticket_medio (arredondado a 2 casas) e itens_por_venda (média de quantity, arredondada a 2 casas).",
          expectedColumns: ['mes', 'vendas', 'faturamento', 'ticket_medio', 'itens_por_venda'],
          solution: "SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) AS vendas, SUM(total) AS faturamento, ROUND(AVG(total), 2) AS ticket_medio, ROUND(AVG(quantity), 2) AS itens_por_venda FROM sales WHERE sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-06-01' GROUP BY 1",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Onde o dinheiro sumiu? Para cada category, mostre o faturamento de abril de 2026 (abril), o de maio de 2026 (maio) e a variação (variacao = maio - abril). Um mês sem vendas na categoria vale 0.',
          expectedColumns: ['category', 'abril', 'maio', 'variacao'],
          solution: "SELECT p.category, SUM(CASE WHEN s.sale_date < DATE '2026-05-01' THEN s.total ELSE 0 END) AS abril, SUM(CASE WHEN s.sale_date >= DATE '2026-05-01' THEN s.total ELSE 0 END) AS maio, SUM(CASE WHEN s.sale_date >= DATE '2026-05-01' THEN s.total ELSE -s.total END) AS variacao FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.sale_date >= DATE '2026-04-01' AND s.sale_date < DATE '2026-06-01' GROUP BY p.category",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'O mix mudou? Para cada category, mostre a fatia que ela teve no número de vendas de abril de 2026 (pct_vendas_abril) e no número de vendas de maio de 2026 (pct_vendas_maio), de 0 a 100, arredondadas a 2 casas.',
          expectedColumns: ['category', 'pct_vendas_abril', 'pct_vendas_maio'],
          solution: "WITH c AS (SELECT p.category, COUNT(*) FILTER (WHERE s.sale_date < DATE '2026-05-01') AS abril, COUNT(*) FILTER (WHERE s.sale_date >= DATE '2026-05-01') AS maio FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.sale_date >= DATE '2026-04-01' AND s.sale_date < DATE '2026-06-01' GROUP BY p.category) SELECT category, ROUND(100.0 * abril / SUM(abril) OVER (), 2) AS pct_vendas_abril, ROUND(100.0 * maio / SUM(maio) OVER (), 2) AS pct_vendas_maio FROM c",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Quais vendedores faturaram menos em maio de 2026 do que em abril de 2026? Mostre name do vendedor, abril e maio (faturamento de cada mês, 0 quando não houve venda no mês).',
          expectedColumns: ['name', 'abril', 'maio'],
          solution: "WITH f AS (SELECT seller_id, SUM(CASE WHEN sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-05-01' THEN total ELSE 0 END) AS abril, SUM(CASE WHEN sale_date >= DATE '2026-05-01' AND sale_date < DATE '2026-06-01' THEN total ELSE 0 END) AS maio FROM sales GROUP BY seller_id) SELECT se.name, f.abril, f.maio FROM f JOIN sellers se ON se.seller_id = f.seller_id WHERE f.maio < f.abril",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Os clientes de abril voltaram? Mostre numa linha quantos clientes diferentes compraram em abril de 2026 (compraram_abril) e quantos desses clientes compraram de novo em maio de 2026 (voltaram_maio).',
          expectedColumns: ['compraram_abril', 'voltaram_maio'],
          solution: "WITH a AS (SELECT DISTINCT customer_id FROM sales WHERE sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-05-01') SELECT COUNT(*) AS compraram_abril, COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = a.customer_id AND s.sale_date >= DATE '2026-05-01' AND s.sale_date < DATE '2026-06-01')) AS voltaram_maio FROM a",
        }],
      },
      {
        title: 'Os Sofismas do Conselho',
        briefing: 'No conselho, números bonitos escondem armadilhas: denominadores errados, médias que mentem e empates que somem do pódio.',
        difficulty: 'hard',
        exercises: [{
          dataset: K, difficulty: 'medium',
          prompt: 'Quanto do faturamento do semestre voltou para os clientes? Algumas devoluções foram reembolsadas só em parte. Mostre uma coluna, pct_reembolsado: a soma dos reembolsos (refund) sobre o faturamento total, de 0 a 100, arredondada a 2 casas.',
          expectedColumns: ['pct_reembolsado'],
          solution: 'SELECT ROUND(100.0 * (SELECT SUM(refund) FROM returns) / SUM(total), 2) AS pct_reembolsado FROM sales',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Qual nível converte melhor? Para cada tier, mostre quantos clientes estão cadastrados (cadastrados), quantos compraram pelo menos uma vez (compradores) e a taxa de conversão (pct_conversao = compradores sobre cadastrados, de 0 a 100, arredondada a 2 casas).',
          expectedColumns: ['tier', 'cadastrados', 'compradores', 'pct_conversao'],
          solution: 'WITH c AS (SELECT c.tier, c.customer_id, EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id) AS comprou FROM customers c) SELECT tier, COUNT(*) AS cadastrados, COUNT(*) FILTER (WHERE comprou) AS compradores, ROUND(100.0 * COUNT(*) FILTER (WHERE comprou) / COUNT(*), 2) AS pct_conversao FROM c GROUP BY tier',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Qual é o preço médio realmente praticado por item em cada categoria? Para cada category, mostre preco_medio: o faturamento dividido pelo número de itens vendidos (soma de quantity), arredondado a 2 casas.',
          expectedColumns: ['category', 'preco_medio'],
          solution: 'SELECT p.category, ROUND(SUM(s.total) / SUM(s.quantity), 2) AS preco_medio FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'O conselho quer premiar os 5 produtos mais vendidos em número de vendas. Mostre product_id e vendas desses produtos; se houver empate na 5ª posição, todos os empatados entram.',
          expectedColumns: ['product_id', 'vendas'],
          solution: 'WITH v AS (SELECT product_id, COUNT(*) AS vendas FROM sales GROUP BY product_id), r AS (SELECT product_id, vendas, RANK() OVER (ORDER BY vendas DESC) AS posicao FROM v) SELECT product_id, vendas FROM r WHERE posicao <= 5',
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'Quantos clientes diferentes compraram no 1º trimestre de 2026 (janeiro a março)? Um cliente que comprou em mais de um mês conta uma vez só. Mostre uma coluna, clientes.',
          expectedColumns: ['clientes'],
          solution: "SELECT COUNT(DISTINCT customer_id) AS clientes FROM sales WHERE sale_date >= DATE '2026-01-01' AND sale_date < DATE '2026-04-01'",
        }],
      },
    ],

    // --------------------------------------------------------- SQL FINAL BOSS
    'sql-final-boss': [
      {
        title: 'O Dossiê das Recompensas',
        briefing: 'O rei vai premiar os vendedores do semestre. O dossiê precisa ser impecável: faturamento líquido, clientes fiéis, melhor mês, bônus e o placar das regiões.',
        difficulty: 'hard',
        exercises: [{
          dataset: K, difficulty: 'hard',
          prompt: 'Para cada vendedor, mostre name (do vendedor), loja (nome da loja), faturamento, reembolsos (soma de refund das devoluções das vendas dele, 0 se não houver) e liquido (faturamento - reembolsos).',
          expectedColumns: ['name', 'loja', 'faturamento', 'reembolsos', 'liquido'],
          solution: 'WITH f AS (SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id), d AS (SELECT s.seller_id, SUM(r.refund) AS reembolsos FROM returns r JOIN sales s ON s.sale_id = r.sale_id GROUP BY s.seller_id) SELECT se.name, st.name AS loja, f.faturamento, COALESCE(d.reembolsos, 0) AS reembolsos, f.faturamento - COALESCE(d.reembolsos, 0) AS liquido FROM sellers se JOIN stores st ON st.store_id = se.store_id JOIN f ON f.seller_id = se.seller_id LEFT JOIN d ON d.seller_id = se.seller_id',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Quem cultiva clientes fiéis? Para cada vendedor, mostre name, quantos clientes diferentes ele atendeu (clientes) e quantos desses clientes compraram com ele pelo menos 2 vezes (clientes_recorrentes).',
          expectedColumns: ['name', 'clientes', 'clientes_recorrentes'],
          solution: 'WITH c AS (SELECT seller_id, customer_id, COUNT(*) AS compras FROM sales GROUP BY seller_id, customer_id) SELECT se.name, COUNT(*) AS clientes, COUNT(*) FILTER (WHERE c.compras >= 2) AS clientes_recorrentes FROM c JOIN sellers se ON se.seller_id = c.seller_id GROUP BY se.seller_id, se.name',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: "Para cada vendedor, mostre name, o seu mês de maior faturamento (mes, 'YYYY-MM') e o faturamento dele nesse mês (faturamento).",
          expectedColumns: ['name', 'mes', 'faturamento'],
          solution: "WITH m AS (SELECT seller_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2), r AS (SELECT *, RANK() OVER (PARTITION BY seller_id ORDER BY faturamento DESC) AS rk FROM m) SELECT se.name, r.mes, r.faturamento FROM r JOIN sellers se ON se.seller_id = r.seller_id WHERE r.rk = 1",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Regra do bônus: recebe 5% do próprio faturamento líquido (faturamento - reembolsos) o vendedor cujo líquido está acima da média de líquido dos vendedores da mesma região da loja. Liste name, region e bonus (arredondado a 2 casas) dos premiados.',
          expectedColumns: ['name', 'region', 'bonus'],
          solution: 'WITH f AS (SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id), d AS (SELECT s.seller_id, SUM(r.refund) AS reembolsos FROM returns r JOIN sales s ON s.sale_id = r.sale_id GROUP BY s.seller_id), l AS (SELECT se.name, st.region, f.faturamento - COALESCE(d.reembolsos, 0) AS liquido FROM sellers se JOIN stores st ON st.store_id = se.store_id JOIN f ON f.seller_id = se.seller_id LEFT JOIN d ON d.seller_id = se.seller_id), m AS (SELECT *, AVG(liquido) OVER (PARTITION BY region) AS media_regiao FROM l) SELECT name, region, ROUND(0.05 * liquido, 2) AS bonus FROM m WHERE liquido > media_regiao',
        }, {
          dataset: K, difficulty: 'hard', ordered: true,
          prompt: 'O placar final das regiões: para cada region, mostre o faturamento líquido (liquido = faturamento - reembolsos das vendas das lojas da região), pct_liquido (percentual do líquido do reino, de 0 a 100, arredondado a 2 casas) e posicao (1 para o maior líquido), do maior para o menor.',
          expectedColumns: ['region', 'liquido', 'pct_liquido', 'posicao'],
          solution: 'WITH f AS (SELECT st.region, SUM(s.total) AS faturamento FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region), d AS (SELECT st.region, SUM(r.refund) AS reembolsos FROM returns r JOIN sales s ON s.sale_id = r.sale_id JOIN stores st ON st.store_id = s.store_id GROUP BY st.region), l AS (SELECT f.region, f.faturamento - COALESCE(d.reembolsos, 0) AS liquido FROM f LEFT JOIN d ON d.region = f.region) SELECT region, liquido, ROUND(100.0 * liquido / SUM(liquido) OVER (), 2) AS pct_liquido, RANK() OVER (ORDER BY liquido DESC) AS posicao FROM l ORDER BY liquido DESC',
        }],
      },
      {
        title: 'As Últimas Armadilhas do Trono',
        briefing: 'O Soberano guardou para o fim os erros que derrubam relatórios inteiros. Um descuido aqui e o reino decide com números falsos.',
        difficulty: 'hard',
        exercises: [{
          dataset: K, difficulty: 'hard',
          prompt: 'Para cada category, mostre quantos produtos ela tem no catálogo (produtos) e o faturamento da categoria no semestre (faturamento).',
          expectedColumns: ['category', 'produtos', 'faturamento'],
          solution: 'WITH c AS (SELECT category, COUNT(*) AS produtos FROM products GROUP BY category), f AS (SELECT p.category, SUM(s.total) AS faturamento FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category) SELECT c.category, c.produtos, COALESCE(f.faturamento, 0) AS faturamento FROM c LEFT JOIN f ON f.category = c.category',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Quantos clientes fizeram a segunda compra em até 30 dias depois da primeira? Uma segunda compra exatamente 30 dias depois conta. Ordene as compras de cada cliente por sale_date e sale_id. Mostre uma coluna, clientes.',
          expectedColumns: ['clientes'],
          solution: 'WITH o AS (SELECT customer_id, sale_date, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS n FROM sales) SELECT COUNT(*) AS clientes FROM o a JOIN o b ON b.customer_id = a.customer_id AND a.n = 1 AND b.n = 2 WHERE b.sale_date - a.sale_date <= 30',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Para cada loja, mostre store_id, o faturamento de março de 2026 (marco), o de abril de 2026 (abril) e variacao_pct = 100 * (abril - marco) / marco, arredondada a 2 casas. Um mês sem vendas vale 0, e quando marco for 0, variacao_pct deve ficar NULL.',
          expectedColumns: ['store_id', 'marco', 'abril', 'variacao_pct'],
          solution: "WITH m AS (SELECT store_id, SUM(CASE WHEN sale_date >= DATE '2026-03-01' AND sale_date < DATE '2026-04-01' THEN total ELSE 0 END) AS marco, SUM(CASE WHEN sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-05-01' THEN total ELSE 0 END) AS abril FROM sales GROUP BY store_id) SELECT store_id, marco, abril, ROUND(100.0 * (abril - marco) / NULLIF(marco, 0), 2) AS variacao_pct FROM m",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Liste as categorias que representam mais de 20% do faturamento total do reino. Mostre category e pct (o percentual da categoria no faturamento de todas as categorias, de 0 a 100, arredondado a 2 casas).',
          expectedColumns: ['category', 'pct'],
          solution: 'WITH f AS (SELECT p.category, SUM(s.total) AS fat FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category), t AS (SELECT category, 100.0 * fat / SUM(fat) OVER () AS pct FROM f) SELECT category, ROUND(pct, 2) AS pct FROM t WHERE pct > 20',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Para cada tier com devoluções, mostre quantos clientes diferentes devolveram alguma compra (clientes) e o total reembolsado a esses clientes (reembolsado). Um cliente que devolveu duas vezes conta uma vez só.',
          expectedColumns: ['tier', 'clientes', 'reembolsado'],
          solution: 'SELECT c.tier, COUNT(DISTINCT s.customer_id) AS clientes, SUM(r.refund) AS reembolsado FROM returns r JOIN sales s ON s.sale_id = r.sale_id JOIN customers c ON c.customer_id = s.customer_id GROUP BY c.tier',
        }],
      },
    ],
  },
}
