import type { ContentExtra } from './apply.ts'

const K = 'kingdom'

export const extra: ContentExtra = {
  exercises: {
    // ------------------------------------------------------------------ DATAS
    'sql-dates-m1': [{
      dataset: K, difficulty: 'medium',
      prompt: 'O cronista quer o faturamento de cada mês do ano. Mostre o número do mês (mes, de 1 a 12) e a soma de total das vendas daquele mês (faturamento).',
      expectedColumns: ['mes', 'faturamento'],
      solution: 'SELECT EXTRACT(MONTH FROM sale_date) AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1',
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'Quantas vendas cada loja fez em fins de semana (sábado ou domingo)? Mostre store_id e a quantidade (vendas_fim_de_semana).',
      expectedColumns: ['store_id', 'vendas_fim_de_semana'],
      solution: 'SELECT store_id, COUNT(*) AS vendas_fim_de_semana FROM sales WHERE EXTRACT(DOW FROM sale_date) IN (0, 6) GROUP BY store_id',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Para cada mês (mes, de 1 a 12), mostre quantas vendas aconteceram em dias úteis, de segunda a sexta (uteis), e quantas no fim de semana (fim_de_semana).',
      expectedColumns: ['mes', 'uteis', 'fim_de_semana'],
      solution: 'SELECT EXTRACT(MONTH FROM sale_date) AS mes, SUM(CASE WHEN EXTRACT(DOW FROM sale_date) BETWEEN 1 AND 5 THEN 1 ELSE 0 END) AS uteis, SUM(CASE WHEN EXTRACT(DOW FROM sale_date) IN (0, 6) THEN 1 ELSE 0 END) AS fim_de_semana FROM sales GROUP BY 1',
    }],
    'sql-dates-m2': [{
      dataset: K, difficulty: 'medium',
      prompt: 'Há quantos anos completos cada loja estava aberta em 30/06/2026? Mostre name e os anos completos (anos), usando a data de abertura opened_on.',
      expectedColumns: ['name', 'anos'],
      solution: "SELECT name, EXTRACT(YEAR FROM AGE(DATE '2026-06-30', opened_on)) AS anos FROM stores",
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'A qualidade quer as devoluções lentas. Liste return_id e os dias entre a venda e a devolução (dias) apenas das devoluções que aconteceram mais de 10 dias depois da venda.',
      expectedColumns: ['return_id', 'dias'],
      solution: 'SELECT r.return_id, r.returned_on - s.sale_date AS dias FROM returns r JOIN sales s ON s.sale_id = r.sale_id WHERE r.returned_on - s.sale_date > 10',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Quanto tempo cada cliente demorou para comprar pela primeira vez? Para cada cliente que comprou, mostre customer_id e os dias entre o cadastro (joined_on) e a primeira compra (dias_ate_primeira_compra).',
      expectedColumns: ['customer_id', 'dias_ate_primeira_compra'],
      solution: 'SELECT c.customer_id, MIN(s.sale_date) - c.joined_on AS dias_ate_primeira_compra FROM customers c JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.customer_id, c.joined_on',
    }],
    'sql-dates-m3': [{
      dataset: K, difficulty: 'medium',
      prompt: 'Para cada trimestre (trimestre, 1 a 4), mostre a quantidade de vendas (vendas) e o ticket médio (ticket_medio, arredondado a 2 casas).',
      expectedColumns: ['trimestre', 'vendas', 'ticket_medio'],
      solution: 'SELECT EXTRACT(QUARTER FROM sale_date) AS trimestre, COUNT(*) AS vendas, ROUND(AVG(total), 2) AS ticket_medio FROM sales GROUP BY 1',
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'O tesoureiro quer o fechamento por loja e trimestre. Mostre store_id, trimestre (1 a 4) e o faturamento (faturamento) de cada combinação.',
      expectedColumns: ['store_id', 'trimestre', 'faturamento'],
      solution: 'SELECT store_id, EXTRACT(QUARTER FROM sale_date) AS trimestre, SUM(total) AS faturamento FROM sales GROUP BY 1, 2',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Para cada mês, mostre o primeiro dia do mês como data (mes, por exemplo 2026-01-01), o faturamento da primeira quinzena, dias 1 a 15 (primeira_quinzena), e o da segunda quinzena, do dia 16 em diante (segunda_quinzena).',
      expectedColumns: ['mes', 'primeira_quinzena', 'segunda_quinzena'],
      solution: "SELECT date_trunc('month', sale_date)::date AS mes, SUM(CASE WHEN EXTRACT(DAY FROM sale_date) <= 15 THEN total ELSE 0 END) AS primeira_quinzena, SUM(CASE WHEN EXTRACT(DAY FROM sale_date) > 15 THEN total ELSE 0 END) AS segunda_quinzena FROM sales GROUP BY 1",
    }],

    // ------------------------------------------------------------- SUBQUERIES
    'sql-subqueries-m1': [{
      dataset: K, difficulty: 'medium',
      prompt: 'Quantas vendas tiveram total acima do ticket médio de todas as vendas? Mostre uma coluna, qtd.',
      expectedColumns: ['qtd'],
      solution: 'SELECT COUNT(*) AS qtd FROM sales WHERE total > (SELECT AVG(total) FROM sales)',
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'O antiquário quer acompanhar o item mais caro do catálogo. Liste sale_id, quantity e total de todas as vendas do produto de maior unit_price.',
      expectedColumns: ['sale_id', 'quantity', 'total'],
      solution: 'SELECT sale_id, quantity, total FROM sales WHERE product_id = (SELECT product_id FROM products WHERE unit_price = (SELECT MAX(unit_price) FROM products))',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Entre as vendas de abril de 2026, liste as que ficaram acima da média de total de abril: mostre sale_id, total e quanto ela superou essa média (acima_da_media, arredondado a 2 casas).',
      expectedColumns: ['sale_id', 'total', 'acima_da_media'],
      solution: "SELECT sale_id, total, ROUND(total - (SELECT AVG(total) FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01'), 2) AS acima_da_media FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01' AND total > (SELECT AVG(total) FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01')",
    }],
    'sql-subqueries-m2': [{
      dataset: K, difficulty: 'medium',
      prompt: 'Quais produtos são mais caros que a média da própria categoria? Liste name, category e unit_price.',
      expectedColumns: ['name', 'category', 'unit_price'],
      solution: 'SELECT p.name, p.category, p.unit_price FROM products p WHERE p.unit_price > (SELECT AVG(p2.unit_price) FROM products p2 WHERE p2.category = p.category)',
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'O gerente desconfia de vendedores parados. Liste seller_id e name dos vendedores que não fizeram nenhuma venda em junho de 2026.',
      expectedColumns: ['seller_id', 'name'],
      solution: "SELECT se.seller_id, se.name FROM sellers se WHERE NOT EXISTS (SELECT 1 FROM sales s WHERE s.seller_id = se.seller_id AND s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01')",
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Cada vendedor tem uma venda recorde. Liste sale_id, seller_id e total das vendas que são a maior venda (maior total) do próprio vendedor.',
      expectedColumns: ['sale_id', 'seller_id', 'total'],
      solution: 'SELECT s.sale_id, s.seller_id, s.total FROM sales s WHERE s.total = (SELECT MAX(s2.total) FROM sales s2 WHERE s2.seller_id = s.seller_id)',
    }],
    'sql-subqueries-m3': [{
      dataset: K, difficulty: 'medium',
      prompt: 'Quais produtos já foram devolvidos pelo menos uma vez? Liste product_id e name, cada produto uma vez.',
      expectedColumns: ['product_id', 'name'],
      solution: 'SELECT product_id, name FROM products WHERE product_id IN (SELECT s.product_id FROM returns r JOIN sales s ON s.sale_id = r.sale_id)',
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'O antiquário quer conquistar novos colecionadores. Liste customer_id e name dos clientes que já compraram alguma coisa, mas nunca compraram um produto da categoria Artefatos.',
      expectedColumns: ['customer_id', 'name'],
      solution: "SELECT c.customer_id, c.name FROM customers c WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id) AND NOT EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.customer_id = c.customer_id AND p.category = 'Artefatos')",
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Os aventureiros completos compram armas e relíquias. Liste customer_id e name dos clientes que compraram pelo menos um produto da categoria Artefatos e pelo menos um da categoria Armas.',
      expectedColumns: ['customer_id', 'name'],
      solution: "SELECT c.customer_id, c.name FROM customers c WHERE EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.customer_id = c.customer_id AND p.category = 'Artefatos') AND EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.customer_id = c.customer_id AND p.category = 'Armas')",
    }],

    // -------------------------------------------------------------------- CTE
    'sql-cte-m1': [{
      dataset: K, difficulty: 'medium',
      prompt: 'Quais produtos vendem com mais frequência que o normal? Liste product_id e o número de vendas (vendas) dos produtos cujo número de vendas está acima da média de vendas por produto vendido.',
      expectedColumns: ['product_id', 'vendas'],
      solution: 'WITH v AS (SELECT product_id, COUNT(*) AS vendas FROM sales GROUP BY product_id) SELECT product_id, vendas FROM v WHERE vendas > (SELECT AVG(vendas) FROM v)',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'O mestre da guilda quer os nomes na placa de honra. Liste name do vendedor, o faturamento e quanto ele superou a média de faturamento entre os vendedores (diferenca, arredondada a 2 casas), apenas para os vendedores acima da média.',
      expectedColumns: ['name', 'faturamento', 'diferenca'],
      solution: 'WITH f AS (SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id), m AS (SELECT AVG(faturamento) AS media FROM f) SELECT se.name, f.faturamento, ROUND(f.faturamento - m.media, 2) AS diferenca FROM f JOIN sellers se ON se.seller_id = f.seller_id CROSS JOIN m WHERE f.faturamento > m.media',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Os clientes que gastaram acima da média entre os clientes que compraram são de quais níveis? Para cada tier, mostre quantos desses clientes ele tem (clientes). Níveis sem nenhum cliente acima da média não aparecem.',
      expectedColumns: ['tier', 'clientes'],
      solution: 'WITH g AS (SELECT customer_id, SUM(total) AS gasto FROM sales GROUP BY customer_id), acima AS (SELECT customer_id FROM g WHERE gasto > (SELECT AVG(gasto) FROM g)) SELECT c.tier, COUNT(*) AS clientes FROM acima a JOIN customers c ON c.customer_id = a.customer_id GROUP BY c.tier',
    }],
    'sql-cte-m2': [{
      dataset: K, difficulty: 'medium',
      prompt: "Para cada mês no formato 'YYYY-MM' (mes), mostre o número de vendas (numero_vendas) e o ticket médio (ticket_medio, arredondado a 2 casas).",
      expectedColumns: ['mes', 'numero_vendas', 'ticket_medio'],
      solution: "SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) AS numero_vendas, ROUND(AVG(total), 2) AS ticket_medio FROM sales GROUP BY 1",
    }, {
      dataset: K, difficulty: 'medium',
      prompt: "Qual foi o mês de maior faturamento do semestre? Mostre mes ('YYYY-MM') e faturamento desse mês.",
      expectedColumns: ['mes', 'faturamento'],
      solution: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1) SELECT mes, faturamento FROM m WHERE faturamento = (SELECT MAX(faturamento) FROM m)",
    }, {
      dataset: K, difficulty: 'hard',
      prompt: "O tesoureiro quer o faturamento líquido. Para cada mês da venda ('YYYY-MM', mes), mostre o faturamento (faturamento), a soma dos reembolsos (refund) das devoluções das vendas daquele mês (reembolsos, 0 se não houver) e o líquido (liquido = faturamento - reembolsos).",
      expectedColumns: ['mes', 'faturamento', 'reembolsos', 'liquido'],
      solution: "WITH f AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1), d AS (SELECT to_char(s.sale_date, 'YYYY-MM') AS mes, SUM(r.refund) AS reembolsos FROM returns r JOIN sales s ON s.sale_id = r.sale_id GROUP BY 1) SELECT f.mes, f.faturamento, COALESCE(d.reembolsos, 0) AS reembolsos, f.faturamento - COALESCE(d.reembolsos, 0) AS liquido FROM f LEFT JOIN d ON d.mes = f.mes",
    }],
    'sql-cte-m3': [{
      dataset: K, difficulty: 'medium',
      prompt: 'Para cada loja (store_id), mostre o percentual que ela representa no faturamento total do reino (percentual, de 0 a 100, arredondado a 2 casas).',
      expectedColumns: ['store_id', 'percentual'],
      solution: 'WITH l AS (SELECT store_id, SUM(total) AS fat FROM sales GROUP BY store_id) SELECT store_id, ROUND(100.0 * fat / (SELECT SUM(fat) FROM l), 2) AS percentual FROM l',
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'Faturamento não é tudo: o estoque se mede em itens. Para cada category, mostre o percentual da quantidade de itens vendidos (soma de quantity) em relação ao total do reino (percentual_itens, de 0 a 100, arredondado a 2 casas).',
      expectedColumns: ['category', 'percentual_itens'],
      solution: 'WITH c AS (SELECT p.category, SUM(s.quantity) AS itens FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category) SELECT category, ROUND(100.0 * itens / (SELECT SUM(itens) FROM c), 2) AS percentual_itens FROM c',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Qual o peso de cada vendedor dentro da própria loja? Mostre seller_id, store_id e o percentual do faturamento da loja que veio do vendedor (pct_na_loja, de 0 a 100, arredondado a 2 casas).',
      expectedColumns: ['seller_id', 'store_id', 'pct_na_loja'],
      solution: 'WITH v AS (SELECT seller_id, store_id, SUM(total) AS fat FROM sales GROUP BY seller_id, store_id), l AS (SELECT store_id, SUM(fat) AS fat_loja FROM v GROUP BY store_id) SELECT v.seller_id, v.store_id, ROUND(100.0 * v.fat / l.fat_loja, 2) AS pct_na_loja FROM v JOIN l ON l.store_id = v.store_id',
    }],

    // -------------------------------------------------------- WINDOW FUNCTIONS
    'sql-window-functions-m1': [{
      dataset: K, difficulty: 'medium',
      prompt: 'Agora a crônica dos clientes. Para cada venda, mostre sale_id e o número da compra dentro do cliente (numero_compra), em ordem cronológica por sale_date e, em caso de empate, por sale_id (1 = primeira compra do cliente).',
      expectedColumns: ['sale_id', 'numero_compra'],
      solution: 'SELECT sale_id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS numero_compra FROM sales',
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'Para cada produto, mostre product_id, category e a posição do produto pelo preço dentro da sua categoria (posicao, 1 = mais caro), sem pular posições em caso de empate.',
      expectedColumns: ['product_id', 'category', 'posicao'],
      solution: 'SELECT product_id, category, DENSE_RANK() OVER (PARTITION BY category ORDER BY unit_price DESC) AS posicao FROM products',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'O cronista quer registrar a estreia de cada vendedor no semestre. Para cada vendedor, mostre seller_id, sale_id e sale_date da sua primeira venda.',
      expectedColumns: ['seller_id', 'sale_id', 'sale_date'],
      solution: 'WITH r AS (SELECT seller_id, sale_id, sale_date, ROW_NUMBER() OVER (PARTITION BY seller_id ORDER BY sale_date, sale_id) AS rn FROM sales) SELECT seller_id, sale_id, sale_date FROM r WHERE rn = 1',
    }],
    'sql-window-functions-m2': [{
      dataset: K, difficulty: 'medium',
      prompt: 'Para cada produto, mostre product_id, unit_price, o maior preço da sua categoria (max_categoria) e quanto ele custa a menos que esse maior preço (diferenca), sem agrupar as linhas.',
      expectedColumns: ['product_id', 'unit_price', 'max_categoria', 'diferenca'],
      solution: 'SELECT product_id, unit_price, MAX(unit_price) OVER (PARTITION BY category) AS max_categoria, MAX(unit_price) OVER (PARTITION BY category) - unit_price AS diferenca FROM products',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Para cada produto vendido, mostre product_id, o faturamento do produto (faturamento) e quanto ele representa do faturamento da própria categoria (pct_categoria, de 0 a 100, arredondado a 2 casas).',
      expectedColumns: ['product_id', 'faturamento', 'pct_categoria'],
      solution: 'WITH f AS (SELECT s.product_id, p.category, SUM(s.total) AS faturamento FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY s.product_id, p.category) SELECT product_id, faturamento, ROUND(100.0 * faturamento / SUM(faturamento) OVER (PARTITION BY category), 2) AS pct_categoria FROM f',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Monte o pódio de duas posições de cada categoria. Mostre category, product_id e faturamento dos 2 produtos de maior faturamento de cada categoria.',
      expectedColumns: ['category', 'product_id', 'faturamento'],
      solution: 'WITH f AS (SELECT p.category, s.product_id, SUM(s.total) AS faturamento FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category, s.product_id), r AS (SELECT *, RANK() OVER (PARTITION BY category ORDER BY faturamento DESC) AS rk FROM f) SELECT category, product_id, faturamento FROM r WHERE rk <= 2',
    }],
    'sql-window-functions-m3': [{
      dataset: K, difficulty: 'medium',
      prompt: 'Cada cliente também tem seu cofre. Para cada venda, mostre sale_id e quanto o cliente já tinha gastado até aquela compra, inclusive (gasto_acumulado), ordenando por sale_date e, em caso de empate, por sale_id.',
      expectedColumns: ['sale_id', 'gasto_acumulado'],
      solution: 'SELECT sale_id, SUM(total) OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS gasto_acumulado FROM sales',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: "Para suavizar oscilações, mostre o mês 'YYYY-MM' (mes), o faturamento do mês (faturamento) e a média móvel de 3 meses (media_movel: média do mês atual e dos dois anteriores, ou dos que existirem, arredondada a 2 casas).",
      expectedColumns: ['mes', 'faturamento', 'media_movel'],
      solution: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1) SELECT mes, faturamento, ROUND(AVG(faturamento) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_movel FROM m",
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Cada loja comemora quando o cofre passa de 2000. Para cada loja, mostre store_id e a data da venda em que o faturamento acumulado da loja ultrapassou 2000 pela primeira vez (data_marco), acumulando por sale_date e, em empate, por sale_id.',
      expectedColumns: ['store_id', 'data_marco'],
      solution: 'WITH a AS (SELECT store_id, sale_date, SUM(total) OVER (PARTITION BY store_id ORDER BY sale_date, sale_id) AS acumulado FROM sales) SELECT store_id, MIN(sale_date) AS data_marco FROM a WHERE acumulado > 2000 GROUP BY store_id',
    }],
    'sql-window-functions-m4': [{
      dataset: K, difficulty: 'medium',
      prompt: "Agora olhando para a frente: mostre o mês 'YYYY-MM' (mes), o faturamento do mês (faturamento) e o faturamento do mês seguinte (proximo_mes). No último mês, proximo_mes deve ficar NULL.",
      expectedColumns: ['mes', 'faturamento', 'proximo_mes'],
      solution: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1) SELECT mes, faturamento, LEAD(faturamento) OVER (ORDER BY mes) AS proximo_mes FROM m",
    }, {
      dataset: K, difficulty: 'hard',
      prompt: "Mostre o mês 'YYYY-MM' (mes), o faturamento (faturamento) e a variação percentual em relação ao mês anterior (variacao_pct = 100 * (atual - anterior) / anterior, arredondada a 2 casas). No primeiro mês, variacao_pct fica NULL.",
      expectedColumns: ['mes', 'faturamento', 'variacao_pct'],
      solution: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1) SELECT mes, faturamento, ROUND(100.0 * (faturamento - LAG(faturamento) OVER (ORDER BY mes)) / LAG(faturamento) OVER (ORDER BY mes), 2) AS variacao_pct FROM m",
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Qual foi o maior intervalo sem comprar de cada cliente? Para os clientes com pelo menos 2 compras, mostre customer_id e o maior número de dias entre duas compras consecutivas (maior_intervalo), ordenando as compras por sale_date e sale_id.',
      expectedColumns: ['customer_id', 'maior_intervalo'],
      solution: 'WITH g AS (SELECT customer_id, sale_date - LAG(sale_date) OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS dias FROM sales) SELECT customer_id, MAX(dias) AS maior_intervalo FROM g WHERE dias IS NOT NULL GROUP BY customer_id',
    }],

    // ----------------------------------------------------------- BUSINESS SQL
    'sql-business-m1': [{
      dataset: K, difficulty: 'hard',
      prompt: 'Cada região vai eleger sua loja campeã. Para cada region, mostre o store_id da loja de maior faturamento.',
      expectedColumns: ['region', 'store_id'],
      solution: 'WITH f AS (SELECT st.region, s.store_id, SUM(s.total) AS fat FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region, s.store_id), r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY region ORDER BY fat DESC) AS rn FROM f) SELECT region, store_id FROM r WHERE rn = 1',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: "O conselho quer o vendedor do mês. Para cada mês no formato 'YYYY-MM' (mes), mostre o seller_id do vendedor que mais faturou naquele mês.",
      expectedColumns: ['mes', 'seller_id'],
      solution: "WITH f AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, seller_id, SUM(total) AS fat FROM sales GROUP BY 1, 2), r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY mes ORDER BY fat DESC) AS rn FROM f) SELECT mes, seller_id FROM r WHERE rn = 1",
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'A vitória foi apertada? Para cada loja (store_id), mostre o name do vendedor campeão de faturamento e por quanto ele superou o segundo colocado da loja (vantagem).',
      expectedColumns: ['store_id', 'name', 'vantagem'],
      solution: 'WITH f AS (SELECT store_id, seller_id, SUM(total) AS fat FROM sales GROUP BY store_id, seller_id), r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY fat DESC) AS rn, fat - LEAD(fat) OVER (PARTITION BY store_id ORDER BY fat DESC) AS vantagem FROM f) SELECT r.store_id, se.name, r.vantagem FROM r JOIN sellers se ON se.seller_id = r.seller_id WHERE r.rn = 1',
    }],
    'sql-business-m2': [{
      dataset: K, difficulty: 'medium',
      prompt: 'Para cada tier, mostre quantos clientes compraram (clientes), o faturamento do nível (faturamento) e o gasto médio por cliente comprador (gasto_por_cliente, arredondado a 2 casas).',
      expectedColumns: ['tier', 'clientes', 'faturamento', 'gasto_por_cliente'],
      solution: 'SELECT c.tier, COUNT(DISTINCT s.customer_id) AS clientes, SUM(s.total) AS faturamento, ROUND(SUM(s.total) / COUNT(DISTINCT s.customer_id), 2) AS gasto_por_cliente FROM sales s JOIN customers c ON c.customer_id = s.customer_id GROUP BY c.tier',
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'Clientes ouro voltam mais vezes? Para cada tier, mostre a média de compras por cliente comprador (compras_por_cliente, arredondada a 2 casas).',
      expectedColumns: ['tier', 'compras_por_cliente'],
      solution: 'SELECT c.tier, ROUND(COUNT(*)::numeric / COUNT(DISTINCT s.customer_id), 2) AS compras_por_cliente FROM sales s JOIN customers c ON c.customer_id = s.customer_id GROUP BY c.tier',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Algum nível devolve mais? Para cada tier, mostre o percentual das vendas daquele nível que foram devolvidas (pct_devolvidas, de 0 a 100, arredondado a 2 casas).',
      expectedColumns: ['tier', 'pct_devolvidas'],
      solution: 'SELECT c.tier, ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 2) AS pct_devolvidas FROM sales s JOIN customers c ON c.customer_id = s.customer_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY c.tier',
    }],
    'sql-business-m3': [{
      dataset: K, difficulty: 'hard',
      prompt: "O estoque é planejado por categoria. Para cada category, mostre o mês de maior faturamento no formato 'YYYY-MM' (mes).",
      expectedColumns: ['category', 'mes'],
      solution: "WITH m AS (SELECT p.category, to_char(s.sale_date, 'YYYY-MM') AS mes, SUM(s.total) AS fat FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY 1, 2), r AS (SELECT *, RANK() OVER (PARTITION BY category ORDER BY fat DESC) AS rk FROM m) SELECT category, mes FROM r WHERE rk = 1",
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Para cada loja (store_id), mostre o faturamento (faturamento), o total reembolsado nas devoluções das vendas da loja (reembolsado, 0 se não houver) e o faturamento líquido (liquido).',
      expectedColumns: ['store_id', 'faturamento', 'reembolsado', 'liquido'],
      solution: 'SELECT s.store_id, SUM(s.total) AS faturamento, COALESCE(SUM(r.refund), 0) AS reembolsado, SUM(s.total) - COALESCE(SUM(r.refund), 0) AS liquido FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Quais lojas cresceram no semestre? Liste store_id, o faturamento de janeiro de 2026 (janeiro) e o de junho de 2026 (junho) apenas das lojas que faturaram mais em junho do que em janeiro. Considere 0 para um mês sem vendas.',
      expectedColumns: ['store_id', 'janeiro', 'junho'],
      solution: "WITH m AS (SELECT store_id, COALESCE(SUM(CASE WHEN sale_date >= '2026-01-01' AND sale_date < '2026-02-01' THEN total END), 0) AS janeiro, COALESCE(SUM(CASE WHEN sale_date >= '2026-06-01' AND sale_date < '2026-07-01' THEN total END), 0) AS junho FROM sales GROUP BY store_id) SELECT store_id, janeiro, junho FROM m WHERE junho > janeiro",
    }],

    // --------------------------------------------------------- SQL FINAL BOSS
    'sql-final-m1': [{
      dataset: K, difficulty: 'hard',
      prompt: 'O rei quer também o relatório da guilda. Para cada vendedor, mostre seller_id, name (do vendedor), loja (nome da loja), faturamento, numero_vendas e ticket_medio (arredondado a 2 casas).',
      expectedColumns: ['seller_id', 'name', 'loja', 'faturamento', 'numero_vendas', 'ticket_medio'],
      solution: 'SELECT se.seller_id, se.name, st.name AS loja, SUM(s.total) AS faturamento, COUNT(*) AS numero_vendas, ROUND(AVG(s.total), 2) AS ticket_medio FROM sellers se JOIN stores st ON st.store_id = se.store_id JOIN sales s ON s.seller_id = se.seller_id GROUP BY se.seller_id, se.name, st.name',
    }, {
      dataset: K, difficulty: 'hard', ordered: true,
      prompt: 'Ranqueie as categorias: mostre category, faturamento, pct_total (percentual do faturamento do reino, de 0 a 100, arredondado a 2 casas) e posicao (1 para a maior), da maior para a menor.',
      expectedColumns: ['category', 'faturamento', 'pct_total', 'posicao'],
      solution: 'WITH c AS (SELECT p.category, SUM(s.total) AS faturamento FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category) SELECT category, faturamento, ROUND(100.0 * faturamento / SUM(faturamento) OVER (), 2) AS pct_total, RANK() OVER (ORDER BY faturamento DESC) AS posicao FROM c ORDER BY faturamento DESC',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Para cada loja, mostre store_id, name (nome da loja), faturamento da loja e melhor_vendedor (o name do vendedor que mais faturou nela).',
      expectedColumns: ['store_id', 'name', 'faturamento', 'melhor_vendedor'],
      solution: 'WITH v AS (SELECT store_id, seller_id, SUM(total) AS fat FROM sales GROUP BY store_id, seller_id), r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY fat DESC) AS rn, SUM(fat) OVER (PARTITION BY store_id) AS fat_loja FROM v) SELECT st.store_id, st.name, r.fat_loja AS faturamento, se.name AS melhor_vendedor FROM r JOIN stores st ON st.store_id = r.store_id JOIN sellers se ON se.seller_id = r.seller_id WHERE r.rn = 1',
    }],
    'sql-final-m2': [{
      dataset: K, difficulty: 'hard',
      prompt: "Quanto vale cada coorte? Para cada coorte (mês da primeira compra do cliente, 'YYYY-MM'), mostre coorte e o faturamento total de todas as compras dos clientes daquela coorte (faturamento).",
      expectedColumns: ['coorte', 'faturamento'],
      solution: "WITH p AS (SELECT customer_id, to_char(MIN(sale_date), 'YYYY-MM') AS coorte FROM sales GROUP BY customer_id) SELECT p.coorte, SUM(s.total) AS faturamento FROM sales s JOIN p ON p.customer_id = s.customer_id GROUP BY p.coorte",
    }, {
      dataset: K, difficulty: 'hard',
      prompt: "Para cada coorte ('YYYY-MM' da primeira compra), mostre coorte, clientes (quantos clientes nela) e compras_por_cliente (média de compras por cliente da coorte, arredondada a 2 casas).",
      expectedColumns: ['coorte', 'clientes', 'compras_por_cliente'],
      solution: "WITH c AS (SELECT customer_id, to_char(MIN(sale_date), 'YYYY-MM') AS coorte, COUNT(*) AS compras FROM sales GROUP BY customer_id) SELECT coorte, COUNT(*) AS clientes, ROUND(AVG(compras), 2) AS compras_por_cliente FROM c GROUP BY coorte",
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Quanto tempo o cliente leva para voltar? Para os clientes com pelo menos 2 compras, mostre customer_id e os dias entre a primeira e a segunda compra (dias_ate_segunda), ordenando as compras por sale_date e sale_id.',
      expectedColumns: ['customer_id', 'dias_ate_segunda'],
      solution: 'WITH o AS (SELECT customer_id, sale_date, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS n FROM sales) SELECT a.customer_id, b.sale_date - a.sale_date AS dias_ate_segunda FROM o a JOIN o b ON b.customer_id = a.customer_id AND b.n = 2 WHERE a.n = 1',
    }],
    'sql-final-m3': [{
      dataset: K, difficulty: 'hard',
      prompt: "Classifique os produtos na curva ABC. Para cada produto vendido, mostre product_id e classe: 'A' se o percentual acumulado do faturamento (do maior para o menor faturamento) for até 80, 'B' se for acima de 80 e até 95, e 'C' acima de 95.",
      expectedColumns: ['product_id', 'classe'],
      solution: "WITH f AS (SELECT product_id, SUM(total) AS fat FROM sales GROUP BY 1), a AS (SELECT product_id, 100.0 * SUM(fat) OVER (ORDER BY fat DESC) / SUM(fat) OVER () AS pct FROM f) SELECT product_id, CASE WHEN pct <= 80 THEN 'A' WHEN pct <= 95 THEN 'B' ELSE 'C' END AS classe FROM a",
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Quantos produtos, somados do maior para o menor faturamento, são necessários para atingir pelo menos 50% do faturamento total? Mostre uma coluna, qtd_produtos.',
      expectedColumns: ['qtd_produtos'],
      solution: 'WITH f AS (SELECT product_id, SUM(total) AS fat FROM sales GROUP BY 1), a AS (SELECT 100.0 * SUM(fat) OVER (ORDER BY fat DESC) / SUM(fat) OVER () AS pct FROM f) SELECT COUNT(*) FILTER (WHERE pct < 50) + 1 AS qtd_produtos FROM a',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Resuma a curva ABC (mesmas regras: A até 80% acumulado, B acima de 80 até 95, C acima de 95). Para cada classe, mostre classe, produtos (quantos produtos) e pct_faturamento (percentual do faturamento total, arredondado a 2 casas).',
      expectedColumns: ['classe', 'produtos', 'pct_faturamento'],
      solution: "WITH f AS (SELECT product_id, SUM(total) AS fat FROM sales GROUP BY 1), a AS (SELECT product_id, fat, 100.0 * SUM(fat) OVER (ORDER BY fat DESC) / SUM(fat) OVER () AS pct FROM f), c AS (SELECT fat, CASE WHEN pct <= 80 THEN 'A' WHEN pct <= 95 THEN 'B' ELSE 'C' END AS classe FROM a) SELECT classe, COUNT(*) AS produtos, ROUND(100.0 * SUM(fat) / (SELECT SUM(fat) FROM c), 2) AS pct_faturamento FROM c GROUP BY classe",
    }],
  },

  exam: {
    'sql-dates': [
      { prompt: 'Qual expressão retorna o trimestre (1 a 4) de sale_date no PostgreSQL?', options: ['EXTRACT(QUARTER FROM sale_date)', 'sale_date / 4', "date_trunc('day', sale_date)", 'EXTRACT(MONTH FROM sale_date) / 3'], correct: 0, skill: 'EXTRACT', explanation: 'QUARTER é uma das partes aceitas por EXTRACT. Dividir o mês por 3 erra vários meses (janeiro daria 0, março daria 1, abril daria 1...).' },
      { prompt: "Quanto vale DATE '2026-01-31' + 1?", options: ["DATE '2026-02-01'", "DATE '2026-01-32'", 'Erro: não se soma inteiro a data', '32'], correct: 0, skill: 'Aritmética de datas', explanation: 'Somar um inteiro a um date avança aquele número de dias, respeitando a virada de mês e de ano.' },
      { prompt: 'Para saber há quantos anos completos uma loja abriu, qual expressão é mais adequada?', options: ["EXTRACT(YEAR FROM AGE(DATE '2026-06-30', opened_on))", "(DATE '2026-06-30' - opened_on) / 360", 'EXTRACT(YEAR FROM opened_on)', 'opened_on - 365'], correct: 0, skill: 'AGE', explanation: 'AGE devolve um intervalo em anos, meses e dias, considerando o calendário real. Dividir dias por 360 ou 365 gera erros nas bordas.' },
      { prompt: 'Você agrupou por EXTRACT(MONTH FROM sale_date) uma tabela com vendas de 2025 e 2026. Qual é o problema?', options: ['Nenhum', 'Janeiro de 2025 e janeiro de 2026 caem no mesmo grupo', 'EXTRACT não funciona no GROUP BY', 'Os meses ficam em ordem alfabética'], correct: 1, skill: 'Granularidade temporal', explanation: "O número do mês ignora o ano. Use date_trunc('month', ...) ou to_char(..., 'YYYY-MM') para separar os anos." },
      { prompt: "O que date_trunc('month', DATE '2026-03-17') retorna?", options: ['3', 'O início do mês: 2026-03-01 00:00', '17', "'2026-03' em texto"], correct: 1, skill: 'date_trunc', explanation: 'date_trunc arredonda a data para baixo até a unidade pedida e devolve uma data/hora, ótima para agrupar e ordenar. Use ::date se quiser só a data.' },
    ],
    'sql-subqueries': [
      { prompt: "A consulta WHERE product_id = (SELECT product_id FROM products WHERE category = 'Armas') dá erro. Por quê?", options: ['Falta um alias', 'A subquery retorna mais de uma linha e o = espera um único valor', 'Subqueries não podem usar WHERE', 'product_id não existe em products'], correct: 1, skill: 'Subquery escalar', explanation: 'Com = a subquery precisa ser escalar. Para uma lista de valores, use IN ou EXISTS.' },
      { prompt: 'Qual operador compara um valor com uma lista retornada por uma subquery?', options: ['=', 'IN', 'LIKE', 'BETWEEN'], correct: 1, skill: 'IN', explanation: 'valor IN (subquery) é verdadeiro quando o valor aparece em alguma linha do resultado.' },
      { prompt: 'Em WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id), o que importa na subquery?', options: ['O valor 1 retornado', 'Apenas se existe pelo menos uma linha', 'A soma das linhas', 'A ordem das linhas'], correct: 1, skill: 'EXISTS', explanation: 'EXISTS só testa a existência de linhas; o que vai no SELECT da subquery é irrelevante.' },
      { prompt: 'Uma subquery no SELECT, como (SELECT AVG(total) FROM sales) AS media, faz o quê em cada linha?', options: ['Repete o mesmo valor escalar em todas as linhas', 'Agrupa as linhas pela média', 'Filtra as linhas abaixo da média', 'Dá erro, subqueries só vão no WHERE'], correct: 0, skill: 'Subquery no SELECT', explanation: 'Uma subquery escalar não correlacionada é calculada uma vez e o valor aparece em todas as linhas.' },
      { prompt: 'O que significa WHERE total > ALL (SELECT total FROM sales WHERE store_id = 2)?', options: ['total maior que pelo menos uma venda da loja 2', 'total maior que todas as vendas da loja 2, ou seja, maior que o máximo delas', 'total igual a alguma venda da loja 2', 'total maior que a média da loja 2'], correct: 1, skill: 'ALL e ANY', explanation: '> ALL exige superar todos os valores da lista (equivale a > MAX); > ANY basta superar um deles (equivale a > MIN).' },
    ],
    'sql-cte': [
      { prompt: 'Qual é a sintaxe correta de uma CTE?', options: ['WITH nome AS (SELECT ...) SELECT ... FROM nome', 'CREATE CTE nome AS SELECT ...', 'SELECT ... FROM WITH nome', 'DECLARE nome = SELECT ...'], correct: 0, skill: 'Sintaxe WITH', explanation: 'A CTE é declarada em WITH nome AS (...) e usada logo em seguida pela consulta principal.' },
      { prompt: 'Uma mesma CTE pode ser referenciada mais de uma vez na consulta principal?', options: ['Não, só uma vez', 'Sim, como se fosse uma tabela comum', 'Só se for RECURSIVE', 'Só dentro de subqueries'], correct: 1, skill: 'Reuso de CTE', explanation: 'Esse reuso é uma grande vantagem: define-se a etapa uma vez e usa-se no FROM e numa subquery, por exemplo.' },
      { prompt: 'Para que serve WITH RECURSIVE?', options: ['Para executar a consulta duas vezes', 'Para percorrer estruturas hierárquicas ou gerar séries, com a CTE referenciando a si mesma', 'Para criar índices', 'Para apagar duplicatas'], correct: 1, skill: 'CTE recursiva', explanation: 'A CTE recursiva tem uma parte inicial e uma parte que se refere a ela mesma, ideal para árvores e hierarquias.' },
      { prompt: 'Você precisa do faturamento líquido por mês, juntando vendas e devoluções. Por que agregar cada tabela em sua própria CTE antes do JOIN?', options: ['Por estética', 'Para evitar que o JOIN multiplique linhas e infle as somas', 'Porque JOIN não aceita SUM', 'Para ordenar o resultado'], correct: 1, skill: 'Agregar antes de juntar', explanation: 'Agregando cada lado no mesmo grão (mês) antes do JOIN, cada mês aparece uma vez de cada lado e nada é contado em dobro.' },
      { prompt: 'Depois de um LEFT JOIN entre faturamento e devoluções por mês, um mês sem devoluções aparece com NULL. Como mostrar 0 no PostgreSQL?', options: ['ISNULL(reembolsos)', 'COALESCE(reembolsos, 0)', 'NVL2(reembolsos)', 'IFZERO(reembolsos)'], correct: 1, skill: 'COALESCE', explanation: 'COALESCE devolve o primeiro valor não nulo da lista, transformando NULL em 0.' },
    ],
    'sql-window-functions': [
      { prompt: 'Duas vendas empatam em 2º lugar. Qual sequência DENSE_RANK produz?', options: ['1, 2, 2, 3', '1, 2, 2, 4', '1, 2, 3, 4', '1, 1, 2, 3'], correct: 0, skill: 'DENSE_RANK', explanation: 'DENSE_RANK dá a mesma posição aos empatados e não pula a posição seguinte.' },
      { prompt: 'O que SUM(total) OVER () retorna em cada linha?', options: ['O total da própria linha', 'O total geral de todas as linhas, repetido em cada linha', 'Um acumulado', 'NULL'], correct: 1, skill: 'Janela sem partição', explanation: 'OVER() sem partição nem ordem considera todas as linhas como uma janela só.' },
      { prompt: 'Por que SUM(total) OVER (ORDER BY sale_date) produz um acumulado?', options: ['Porque ORDER BY ordena o resultado final', 'Porque, com ORDER BY, a moldura padrão vai do início da janela até a linha atual', 'Porque SUM sempre acumula', 'Porque sale_date é chave primária'], correct: 1, skill: 'Moldura (frame)', explanation: 'Com ORDER BY dentro de OVER, a moldura padrão é RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW.' },
      { prompt: 'Qual moldura calcula uma média móvel de 3 linhas (a atual e as 2 anteriores)?', options: ['ROWS BETWEEN 2 PRECEDING AND CURRENT ROW', 'ROWS BETWEEN 3 FOLLOWING AND CURRENT ROW', 'PARTITION BY 3', 'RANGE 3'], correct: 0, skill: 'Média móvel', explanation: 'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW limita a janela às duas linhas anteriores mais a atual.' },
      { prompt: 'Qual função acessa o valor da linha seguinte na janela ordenada?', options: ['LAG', 'LEAD', 'NTILE', 'FIRST_VALUE'], correct: 1, skill: 'LEAD', explanation: 'LEAD olha para a frente (próxima linha); LAG olha para trás.' },
    ],
    'sql-business': [
      { prompt: 'O conselho pede a "taxa de devolução por loja". Qual definição é mais clara para começar?', options: ['Número de devoluções', 'Vendas devolvidas dividido pelo total de vendas da loja', 'Valor reembolsado, sem dividir por nada', 'Devoluções da loja dividido pelas devoluções do reino'], correct: 1, skill: 'Definir métricas', explanation: 'Taxa pede numerador e denominador no mesmo grão: vendas devolvidas sobre vendas da loja.' },
      { prompt: 'Para contar vendas com e sem devolução por loja, qual JOIN entre sales e returns é o correto?', options: ['INNER JOIN', 'sales LEFT JOIN returns', 'sales RIGHT JOIN returns', 'CROSS JOIN'], correct: 1, skill: 'Escolha do JOIN', explanation: 'O LEFT JOIN mantém todas as vendas; as sem devolução ficam com return_id NULL, e COUNT(return_id) conta só as devolvidas.' },
      { prompt: 'Você quer o gasto médio por cliente de cada nível, mas alguns clientes compraram 13 vezes e outros 1. Qual cálculo usar?', options: ['SUM(total) / COUNT(*)', 'SUM(total) / COUNT(DISTINCT customer_id)', 'AVG(total)', 'MAX(total) / MIN(total)'], correct: 1, skill: 'Ticket vs gasto por cliente', explanation: 'AVG(total) é o ticket médio por compra. Gasto por cliente divide o faturamento pelo número de clientes distintos.' },
      { prompt: 'Uma loja faturou 772 em janeiro e nada em junho. Ao comparar os meses com SUM(CASE ...), o valor de junho veio NULL. Qual é o tratamento correto?', options: ['Remover a loja do relatório', 'COALESCE para 0, pois ausência de vendas significa faturamento zero', 'Trocar SUM por AVG', 'Nenhum: NULL > 772 é verdadeiro'], correct: 1, skill: 'Ausência de dados', explanation: 'Sem COALESCE a comparação com NULL é desconhecida e a loja some sem explicação. Ausência de vendas é faturamento zero.' },
      { prompt: 'O vendedor campeão de uma loja faturou 3.842 e o segundo, 1.516. Que informação extra ajuda o conselho a decidir bônus?', options: ['O seller_id do segundo', 'A vantagem sobre o segundo colocado ou a participação no faturamento da loja', 'A data de contratação do campeão', 'O número da loja'], correct: 1, skill: 'Contexto da métrica', explanation: 'Um ranking diz quem venceu; a diferença e a participação dizem por quanto, e isso muda a decisão.' },
    ],
    'sql-final-boss': [
      { prompt: 'Na curva ABC, os produtos da classe A normalmente são:', options: ['Os mais baratos', 'Os poucos produtos que somam a maior parte do faturamento (por exemplo, até 80% acumulado)', 'Os lançamentos do mês', 'Os produtos com mais devoluções'], correct: 1, skill: 'Curva ABC', explanation: 'A curva ABC aplica o princípio de Pareto: a classe A concentra o grosso do faturamento em poucos itens.' },
      { prompt: 'Para calcular o percentual acumulado da curva ABC, qual combinação de janelas é usada?', options: ['ROW_NUMBER() / COUNT(*)', 'SUM(fat) OVER (ORDER BY fat DESC) / SUM(fat) OVER ()', 'LAG(fat) / LEAD(fat)', 'RANK() OVER () * 100'], correct: 1, skill: 'Percentual acumulado', explanation: 'O numerador acumula do maior para o menor; o denominador traz o total geral para cada linha.' },
      { prompt: 'Em uma análise de coortes, qual é o primeiro passo?', options: ['Ordenar as vendas por valor', 'Descobrir, para cada cliente, a data (ou o mês) da primeira compra', 'Calcular o ticket médio geral', 'Filtrar os clientes ouro'], correct: 1, skill: 'Coortes', explanation: 'A coorte nasce da primeira compra; tudo o que vem depois (retenção, receita) é medido em relação a ela.' },
      { prompt: 'No relatório "loja + faturamento + melhor vendedor", por que juntar o nome do vendedor só depois de filtrar a posição 1?', options: ['Porque JOIN não funciona com window functions', 'Para trabalhar no grão certo e não carregar linhas que serão descartadas', 'Porque o nome muda o ranking', 'Porque o PostgreSQL exige essa ordem'], correct: 1, skill: 'Ordem das etapas', explanation: 'Agregar, ranquear, filtrar e só então enriquecer com nomes mantém a lógica clara e o volume de dados pequeno.' },
      { prompt: 'Um colega usou ROW_NUMBER para o "top 3 produtos" e dois produtos empatam no 3º lugar. O que acontece?', options: ['Os dois aparecem', 'Só um aparece, escolhido de forma arbitrária', 'A consulta dá erro', 'Nenhum dos dois aparece'], correct: 1, skill: 'Empates em rankings', explanation: 'ROW_NUMBER nunca repete números; em empates a escolha é arbitrária. Use RANK quando empates precisam aparecer, ou desempate com uma segunda coluna.' },
    ],
  },
}
