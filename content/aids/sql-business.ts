import type { AidMap } from '../types.ts'

export default {
  'sql-business-m1-e1': {
    skills: ['sql.top-n-group', 'sql.window-rank', 'sql.cte-chain'],
    hints: [
      'O campeão é escolhido dentro de cada loja, e o critério é o faturamento somado do vendedor naquela loja.',
      'É um caso de top 1 por grupo: some o faturamento por loja e vendedor, ranqueie dentro de cada loja e fique com o primeiro.',
      'Com f agrupada por store_id e seller_id, use ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY fat DESC) AS rn numa segunda CTE e filtre rn = 1.',
    ],
    explanation: 'WITH f AS (SELECT store_id, seller_id, SUM(total) AS fat FROM sales GROUP BY store_id, seller_id),\n     r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY fat DESC) AS rn FROM f)\nSELECT store_id, seller_id\nFROM r\nWHERE rn = 1\n\nO PARTITION BY store_id faz cada loja ter o seu próprio número 1. Comparar com o MAX geral devolveria só o maior vendedor do reino.',
    commonErrors: [
      { solution: 'WITH f AS (SELECT store_id, seller_id, SUM(total) AS fat FROM sales GROUP BY store_id, seller_id) SELECT store_id, seller_id FROM f WHERE fat = (SELECT MAX(fat) FROM f)', message: 'O MAX sobre a CTE inteira é o maior faturamento do reino, então só uma loja aparece. O campeão é por loja: ranqueie com PARTITION BY store_id.' },
    ],
  },
  'sql-business-m1-e2': {
    skills: ['sql.top-n-group', 'sql.window-rank', 'sql.business-metric'],
    hints: [
      'O produto estrela é medido por faturamento (soma de total), e a disputa é dentro de cada category de products.',
      'Some o faturamento por categoria e produto (sales com products) e ranqueie os produtos dentro de cada categoria.',
      'Use ROW_NUMBER() OVER (PARTITION BY category ORDER BY fat DESC) AS rn sobre a CTE agregada e mantenha só rn = 1.',
    ],
    explanation: 'WITH f AS (SELECT p.category, s.product_id, SUM(s.total) AS fat\n           FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY 1, 2),\n     r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY fat DESC) AS rn FROM f)\nSELECT category, product_id\nFROM r\nWHERE rn = 1\n\nÉ o mesmo padrão de top 1 por grupo, com a categoria como partição. O critério é faturamento: o produto que vende mais vezes nem sempre é o que mais fatura.',
    commonErrors: [
      { solution: 'WITH f AS (SELECT p.category, s.product_id, COUNT(*) AS n FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY 1, 2), r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY n DESC) AS rn FROM f) SELECT category, product_id FROM r WHERE rn = 1', message: 'Você ranqueou pelo número de vendas. O produto estrela é o de maior faturamento: some total em vez de contar linhas.' },
    ],
  },
  'sql-business-m1-e3': {
    skills: ['sql.top-n-group', 'sql.window-rank', 'sql.inner-join'],
    hints: [
      'A region está em stores, e o faturamento de cada loja vem de sales. A disputa é entre lojas da mesma região.',
      'Junte sales com stores, some por região e loja, e ranqueie as lojas dentro de cada região.',
      'Sobre a CTE com region, store_id e fat, use ROW_NUMBER() OVER (PARTITION BY region ORDER BY fat DESC) e filtre o primeiro.',
    ],
    explanation: 'WITH f AS (SELECT st.region, s.store_id, SUM(s.total) AS fat\n           FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region, s.store_id),\n     r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY region ORDER BY fat DESC) AS rn FROM f)\nSELECT region, store_id\nFROM r\nWHERE rn = 1\n\nCada região vira uma partição e o rn = 1 escolhe a loja de maior faturamento dela. Regiões com uma única loja também aparecem, com essa loja como campeã.',
    commonErrors: [
      { solution: 'WITH f AS (SELECT st.region, s.store_id, SUM(s.total) AS fat FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region, s.store_id) SELECT region, store_id FROM f WHERE fat = (SELECT MAX(fat) FROM f)', message: 'Comparar com o MAX da CTE inteira traz só a maior loja do reino. Cada região precisa da sua campeã: ranqueie com PARTITION BY region.' },
    ],
  },
  'sql-business-m1-e4': {
    skills: ['sql.top-n-group', 'sql.window-rank', 'sql.date-trunc'],
    hints: [
      'Agora o grupo é o mês: em cada mês, um vendedor vence pelo faturamento somado naquele mês.',
      "Agregue por to_char(sale_date, 'YYYY-MM') e seller_id e ranqueie os vendedores dentro de cada mês.",
      'Use ROW_NUMBER() OVER (PARTITION BY mes ORDER BY fat DESC) AS rn sobre a CTE mensal e filtre rn = 1.',
    ],
    explanation: "WITH f AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, seller_id, SUM(total) AS fat FROM sales GROUP BY 1, 2),\n     r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY mes ORDER BY fat DESC) AS rn FROM f)\nSELECT mes, seller_id\nFROM r\nWHERE rn = 1\n\nA partição define a disputa: particionar por mes compara vendedores dentro do mesmo mês. Particionar por seller_id daria o melhor mês de cada vendedor, outra pergunta.",
    commonErrors: [
      { solution: "WITH f AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, seller_id, SUM(total) AS fat FROM sales GROUP BY 1, 2), r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY seller_id ORDER BY fat DESC) AS rn FROM f) SELECT mes, seller_id FROM r WHERE rn = 1", message: 'Particionando por seller_id, você achou o melhor mês de cada vendedor. O vendedor do mês exige comparar vendedores dentro de cada mês: particione por mes.' },
    ],
  },
  'sql-business-m1-e5': {
    skills: ['sql.lag-lead', 'sql.window-rank', 'sql.top-n-group'],
    hints: [
      'A vantagem é a diferença entre o faturamento do 1º e do 2º colocado da mesma loja. O nome vem de sellers.',
      'Ordenando os vendedores da loja do maior para o menor faturamento, o segundo colocado é a próxima linha. LEAD traz o valor da linha seguinte.',
      'Na CTE de ranking, além do ROW_NUMBER, calcule fat - LEAD(fat) OVER (PARTITION BY store_id ORDER BY fat DESC) AS vantagem, e filtre rn = 1 depois do JOIN com sellers.',
    ],
    explanation: 'WITH f AS (SELECT store_id, seller_id, SUM(total) AS fat FROM sales GROUP BY store_id, seller_id),\n     r AS (SELECT *,\n                  ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY fat DESC) AS rn,\n                  fat - LEAD(fat) OVER (PARTITION BY store_id ORDER BY fat DESC) AS vantagem\n           FROM f)\nSELECT r.store_id, se.name, r.vantagem\nFROM r\nJOIN sellers se ON se.seller_id = r.seller_id\nWHERE r.rn = 1\n\nNa ordem decrescente, a linha seguinte ao campeão é o vice, por isso LEAD. A vantagem precisa ser calculada antes do filtro rn = 1: depois dele, o vice já não estaria mais na janela.',
    commonErrors: [
      { solution: 'WITH f AS (SELECT store_id, seller_id, SUM(total) AS fat FROM sales GROUP BY store_id, seller_id), r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY fat DESC) AS rn, fat - LAG(fat) OVER (PARTITION BY store_id ORDER BY fat DESC) AS vantagem FROM f) SELECT r.store_id, se.name, r.vantagem FROM r JOIN sellers se ON se.seller_id = r.seller_id WHERE r.rn = 1', message: 'Na ordem decrescente, o campeão é a primeira linha e não tem anterior, então o LAG dá NULL. O segundo colocado é a linha seguinte: use LEAD.' },
    ],
  },
  'sql-business-m2-e1': {
    skills: ['sql.business-metric', 'sql.inner-join', 'sql.aggregate'],
    hints: [
      'O tier está em customers e o valor de cada compra está em sales. Ticket médio é por compra, não por cliente.',
      'Junte sales com customers pelo customer_id e agrupe por tier, tirando a média do valor de cada venda.',
      'A medida é AVG(s.total) agrupada por c.tier.',
    ],
    explanation: 'SELECT c.tier, AVG(s.total) AS ticket_medio\nFROM sales s\nJOIN customers c ON c.customer_id = s.customer_id\nGROUP BY c.tier\n\nTicket médio é o valor médio de uma compra: a média de total sobre as vendas de cada nível. Dividir o faturamento pelo número de clientes daria o gasto por cliente, outra métrica.',
    commonErrors: [
      { solution: 'SELECT c.tier, SUM(s.total) / COUNT(DISTINCT s.customer_id) AS ticket_medio FROM sales s JOIN customers c ON c.customer_id = s.customer_id GROUP BY c.tier', message: 'Faturamento dividido por clientes é o gasto médio por cliente. Ticket médio é por compra: a média do total de cada venda.' },
    ],
  },
  'sql-business-m2-e2': {
    skills: ['sql.exists', 'sql.conditional-agg', 'sql.anti-join'],
    hints: [
      'O universo são os clientes cadastrados em customers, inclusive quem não aparece em sales. A contagem é de clientes, não de vendas.',
      'Para cada cliente, a pergunta é se existe alguma venda dele. EXISTS e NOT EXISTS respondem isso, e COUNT(*) FILTER (WHERE ...) conta só as linhas que passam na condição.',
      'Parta de customers c, agrupe por c.tier e use COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)), e o equivalente com NOT EXISTS.',
    ],
    explanation: 'SELECT c.tier,\n       COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)) AS compraram,\n       COUNT(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)) AS nunca_compraram\nFROM customers c\nGROUP BY c.tier\n\nComo a consulta parte de customers e não junta sales, cada cliente é contado uma vez só. Um JOIN com sales multiplicaria as linhas pelo número de compras.',
    commonErrors: [
      { solution: 'SELECT c.tier, COUNT(*) FILTER (WHERE s.sale_id IS NOT NULL) AS compraram, COUNT(*) FILTER (WHERE s.sale_id IS NULL) AS nunca_compraram FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.tier', message: 'Depois do LEFT JOIN, cada compra é uma linha, então compraram conta vendas, não clientes. Conte clientes distintos ou use EXISTS sem juntar as vendas.' },
    ],
  },
  'sql-business-m2-e3': {
    skills: ['sql.count-distinct', 'sql.business-metric', 'sql.cast'],
    hints: [
      'Depois de juntar sales com customers, cada linha é uma venda. Um cliente que comprou várias vezes aparece várias vezes.',
      'Para contar clientes, use COUNT(DISTINCT ...). O gasto por cliente é o faturamento do nível dividido por esse número de clientes.',
      'Agrupe por c.tier com COUNT(DISTINCT s.customer_id), SUM(s.total) e ROUND(SUM(s.total) / COUNT(DISTINCT s.customer_id), 2).',
    ],
    explanation: 'SELECT c.tier, COUNT(DISTINCT s.customer_id) AS clientes, SUM(s.total) AS faturamento,\n       ROUND(SUM(s.total) / COUNT(DISTINCT s.customer_id), 2) AS gasto_por_cliente\nFROM sales s\nJOIN customers c ON c.customer_id = s.customer_id\nGROUP BY c.tier\n\nCOUNT(DISTINCT) conta cada comprador uma vez, mesmo com várias vendas. Com COUNT(*), clientes viraria número de vendas e o gasto por cliente viraria ticket médio.',
    commonErrors: [
      { solution: 'SELECT c.tier, COUNT(*) AS clientes, SUM(s.total) AS faturamento, ROUND(SUM(s.total) / COUNT(*), 2) AS gasto_por_cliente FROM sales s JOIN customers c ON c.customer_id = s.customer_id GROUP BY c.tier', message: 'COUNT(*) conta vendas, não clientes, porque cada cliente aparece uma vez por compra. Use COUNT(DISTINCT s.customer_id).' },
    ],
  },
  'sql-business-m2-e4': {
    skills: ['sql.cast', 'sql.count-distinct', 'sql.business-metric'],
    hints: [
      'Compras por cliente é o número de vendas do nível dividido pelo número de clientes que compraram nesse nível.',
      'COUNT(*) conta vendas e COUNT(DISTINCT customer_id) conta compradores. Os dois são inteiros, e inteiro dividido por inteiro trunca.',
      'Converta antes de dividir: ROUND(COUNT(*)::numeric / COUNT(DISTINCT s.customer_id), 2), agrupando por c.tier.',
    ],
    explanation: 'SELECT c.tier, ROUND(COUNT(*)::numeric / COUNT(DISTINCT s.customer_id), 2) AS compras_por_cliente\nFROM sales s\nJOIN customers c ON c.customer_id = s.customer_id\nGROUP BY c.tier\n\nO ::numeric evita a divisão inteira, que descartaria as casas decimais antes do ROUND. Sem o cast, uma média como 6,33 viraria 6.',
    commonErrors: [
      { solution: 'SELECT c.tier, ROUND(COUNT(*) / COUNT(DISTINCT s.customer_id), 2) AS compras_por_cliente FROM sales s JOIN customers c ON c.customer_id = s.customer_id GROUP BY c.tier', message: 'As duas contagens são inteiras, então a divisão é inteira e as casas decimais somem antes do ROUND. Converta uma delas para numeric.' },
    ],
  },
  'sql-business-m2-e5': {
    skills: ['sql.left-join', 'sql.business-metric', 'sql.multi-join'],
    hints: [
      'O denominador são todas as vendas do nível, devolvidas ou não. As devoluções estão em returns, ligadas pela sale_id.',
      'Junte sales com customers e faça LEFT JOIN com returns: as vendas sem devolução ficam com return_id NULL. COUNT(coluna) ignora NULL e COUNT(*) não.',
      'Por tier, calcule ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 2) com LEFT JOIN returns r ON r.sale_id = s.sale_id.',
    ],
    explanation: 'SELECT c.tier, ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 2) AS pct_devolvidas\nFROM sales s\nJOIN customers c ON c.customer_id = s.customer_id\nLEFT JOIN returns r ON r.sale_id = s.sale_id\nGROUP BY c.tier\n\nO LEFT JOIN mantém todas as vendas no denominador (COUNT(*)), e COUNT(r.return_id) conta só as que têm devolução. Com INNER JOIN, só sobrariam vendas devolvidas e a taxa daria 100%.',
    commonErrors: [
      { solution: 'SELECT c.tier, ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 2) AS pct_devolvidas FROM sales s JOIN customers c ON c.customer_id = s.customer_id JOIN returns r ON r.sale_id = s.sale_id GROUP BY c.tier', message: 'Com INNER JOIN em returns, só sobram vendas devolvidas e o percentual vira 100. Use LEFT JOIN para manter todas as vendas no denominador.' },
    ],
  },
  'sql-business-m3-e1': {
    skills: ['sql.top-n-group', 'sql.window-rank', 'sql.date-trunc'],
    hints: [
      'Para cada loja, compare os meses entre si pelo faturamento e escolha o maior.',
      'Agregue por loja e mês numa CTE e ranqueie os meses dentro de cada loja, filtrando a posição 1.',
      "Com m agrupada por store_id e to_char(sale_date, 'YYYY-MM'), use RANK() OVER (PARTITION BY store_id ORDER BY fat DESC) AS rk e WHERE rk = 1.",
    ],
    explanation: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS fat FROM sales GROUP BY 1, 2),\n     r AS (SELECT *, RANK() OVER (PARTITION BY store_id ORDER BY fat DESC) AS rk FROM m)\nSELECT store_id, mes\nFROM r\nWHERE rk = 1\n\nO RANK particionado por loja ordena os meses de cada uma. Com RANK, se dois meses empatassem no topo, ambos apareceriam.",
    commonErrors: [
      { solution: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS fat FROM sales GROUP BY 1, 2), r AS (SELECT *, RANK() OVER (PARTITION BY store_id ORDER BY fat) AS rk FROM m) SELECT store_id, mes FROM r WHERE rk = 1", message: 'Sem DESC, a posição 1 é o mês de menor faturamento. O mês de glória é o maior: ordene por fat DESC.' },
    ],
  },
  'sql-business-m3-e2': {
    skills: ['sql.left-join', 'sql.cast', 'sql.business-metric'],
    hints: [
      'A taxa compara vendas devolvidas com todas as vendas da loja. store_id está em sales, e as devoluções em returns.',
      'LEFT JOIN de sales com returns mantém as vendas sem devolução. COUNT(r.return_id) conta devoluções e COUNT(*) conta vendas.',
      'Calcule 100.0 * COUNT(r.return_id) / COUNT(*) agrupando por s.store_id. O 100.0 evita a divisão inteira.',
    ],
    explanation: 'SELECT s.store_id, 100.0 * COUNT(r.return_id) / COUNT(*) AS pct_devolvidas\nFROM sales s\nLEFT JOIN returns r ON r.sale_id = s.sale_id\nGROUP BY s.store_id\n\nO LEFT JOIN mantém todas as vendas no denominador. As contagens são inteiras, e começar com 100.0 converte a conta para numeric, evitando a divisão inteira.',
    commonErrors: [
      { solution: 'SELECT s.store_id, 100 * COUNT(r.return_id) / COUNT(*) AS pct_devolvidas FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id', message: 'Com 100 inteiro e contagens inteiras, a divisão é inteira e o percentual perde as casas decimais. Use 100.0.' },
      { solution: 'SELECT s.store_id, 100.0 * COUNT(r.return_id) / COUNT(*) AS pct_devolvidas FROM sales s JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id', message: 'Com INNER JOIN, só as vendas devolvidas sobram e a taxa vira 100. Use LEFT JOIN para manter todas as vendas no denominador.' },
    ],
  },
  'sql-business-m3-e3': {
    skills: ['sql.top-n-group', 'sql.window-rank', 'sql.inner-join'],
    hints: [
      'A category está em products. Para cada categoria, compare os meses pelo faturamento.',
      'Junte sales com products, agregue por categoria e mês e ranqueie os meses dentro de cada categoria.',
      'Use RANK() OVER (PARTITION BY category ORDER BY fat DESC) AS rk sobre a CTE mensal por categoria e filtre rk = 1.',
    ],
    explanation: "WITH m AS (SELECT p.category, to_char(s.sale_date, 'YYYY-MM') AS mes, SUM(s.total) AS fat\n           FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY 1, 2),\n     r AS (SELECT *, RANK() OVER (PARTITION BY category ORDER BY fat DESC) AS rk FROM m)\nSELECT category, mes\nFROM r\nWHERE rk = 1\n\nCada categoria é uma partição, e o rk = 1 marca o melhor mês dela. Sem o PARTITION BY, sobraria só o melhor par categoria e mês do reino.",
    commonErrors: [
      { solution: "WITH m AS (SELECT p.category, to_char(s.sale_date, 'YYYY-MM') AS mes, SUM(s.total) AS fat FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY 1, 2), r AS (SELECT *, RANK() OVER (ORDER BY fat DESC) AS rk FROM m) SELECT category, mes FROM r WHERE rk = 1", message: 'Sem PARTITION BY category, o ranking é único para o reino e só uma categoria aparece. Particione por categoria.' },
    ],
  },
  'sql-business-m3-e4': {
    skills: ['sql.left-join', 'sql.coalesce', 'sql.business-metric'],
    hints: [
      'O faturamento considera todas as vendas da loja, e os reembolsos vêm só das vendas que tiveram devolução em returns.',
      'Faça LEFT JOIN de sales com returns: as vendas sem devolução continuam somando no faturamento e trazem refund NULL. Trate o NULL da soma com COALESCE.',
      'Agrupe por s.store_id com SUM(s.total), COALESCE(SUM(r.refund), 0) e a diferença entre os dois.',
    ],
    explanation: 'SELECT s.store_id, SUM(s.total) AS faturamento,\n       COALESCE(SUM(r.refund), 0) AS reembolsado,\n       SUM(s.total) - COALESCE(SUM(r.refund), 0) AS liquido\nFROM sales s\nLEFT JOIN returns r ON r.sale_id = s.sale_id\nGROUP BY s.store_id\n\nCada venda tem no máximo uma devolução, então o LEFT JOIN não duplica o faturamento. O INNER JOIN somaria só as vendas devolvidas, e o COALESCE garante 0 para uma loja sem devolução.',
    commonErrors: [
      { solution: 'SELECT s.store_id, SUM(s.total) AS faturamento, COALESCE(SUM(r.refund), 0) AS reembolsado, SUM(s.total) - COALESCE(SUM(r.refund), 0) AS liquido FROM sales s JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id', message: 'Com INNER JOIN, só as vendas devolvidas entram, e o faturamento da loja encolhe. Use LEFT JOIN para manter todas as vendas.' },
    ],
  },
  'sql-business-m3-e5': {
    skills: ['sql.conditional-agg', 'sql.growth', 'sql.coalesce'],
    hints: [
      'Você precisa de dois números lado a lado por loja: o faturamento de janeiro e o de junho. Depois compare os dois.',
      'Agregação condicional resolve: SUM(CASE WHEN a venda é do mês THEN total END) cria uma coluna por mês numa única passada em sales.',
      "Numa CTE, COALESCE(SUM(CASE WHEN sale_date >= '2026-01-01' AND sale_date < '2026-02-01' THEN total END), 0) AS janeiro, o mesmo para junho, e filtre junho > janeiro por fora.",
    ],
    explanation: "WITH m AS (SELECT store_id,\n                  COALESCE(SUM(CASE WHEN sale_date >= '2026-01-01' AND sale_date < '2026-02-01' THEN total END), 0) AS janeiro,\n                  COALESCE(SUM(CASE WHEN sale_date >= '2026-06-01' AND sale_date < '2026-07-01' THEN total END), 0) AS junho\n           FROM sales GROUP BY store_id)\nSELECT store_id, janeiro, junho\nFROM m\nWHERE junho > janeiro\n\nO CASE dentro do SUM separa os meses sem precisar de dois JOINs. O COALESCE transforma em 0 o mês sem vendas, como pede o enunciado, e o filtro fica fora da CTE porque compara colunas agregadas.",
    commonErrors: [
      { solution: "WITH m AS (SELECT store_id, COALESCE(SUM(CASE WHEN sale_date >= '2026-01-01' AND sale_date < '2026-02-01' THEN total END), 0) AS janeiro, COALESCE(SUM(CASE WHEN sale_date >= '2026-06-01' AND sale_date < '2026-07-01' THEN total END), 0) AS junho FROM sales GROUP BY store_id) SELECT store_id, janeiro, junho FROM m WHERE janeiro > junho", message: 'A comparação está invertida: assim você lista as lojas que caíram. Cresceu quem faturou mais em junho do que em janeiro.' },
    ],
  },
  'sql-business-m4-e1': {
    skills: ['sql.business-metric', 'sql.date-trunc', 'sql.aggregate'],
    hints: [
      'Só abril e maio de 2026 entram. Cada métrica é calculada sobre as vendas de cada mês.',
      "Filtre o intervalo de datas no WHERE e agrupe por to_char(sale_date, 'YYYY-MM'). Ticket médio é a média de total, itens por venda é a média de quantity.",
      "Use WHERE sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-06-01', com COUNT(*), SUM(total), ROUND(AVG(total), 2) e ROUND(AVG(quantity), 2).",
    ],
    explanation: "SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) AS vendas, SUM(total) AS faturamento,\n       ROUND(AVG(total), 2) AS ticket_medio, ROUND(AVG(quantity), 2) AS itens_por_venda\nFROM sales\nWHERE sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-06-01'\nGROUP BY 1\n\nO intervalo semiaberto (>= início e < início do mês seguinte) pega os dois meses completos. Lado a lado, as métricas mostram que maio teve mais vendas, mas vendas menores.",
    commonErrors: [
      { solution: "SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) AS vendas, SUM(total) AS faturamento, ROUND(AVG(unit_price), 2) AS ticket_medio, ROUND(AVG(quantity), 2) AS itens_por_venda FROM sales WHERE sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-06-01' GROUP BY 1", message: 'AVG(unit_price) é o preço médio de um item. Ticket médio é o valor médio de uma venda inteira, que está em total.' },
      { solution: "SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) AS vendas, SUM(total) AS faturamento, ROUND(AVG(total), 2) AS ticket_medio, ROUND(AVG(quantity), 2) AS itens_por_venda FROM sales GROUP BY 1", message: 'Sem filtro de data, aparecem todos os meses do semestre. A comparação pedida é só entre abril e maio de 2026.' },
    ],
  },
  'sql-business-m4-e2': {
    skills: ['sql.conditional-agg', 'sql.growth', 'sql.inner-join'],
    hints: [
      'Por categoria, você precisa de abril e maio em colunas separadas e da diferença entre eles. A category vem de products.',
      'Filtre abril e maio no WHERE e use SUM(CASE WHEN ... THEN s.total ELSE 0 END) para criar uma coluna por mês. O ELSE 0 já cuida do mês sem vendas.',
      "A variação é maio menos abril: por exemplo SUM(CASE WHEN s.sale_date >= DATE '2026-05-01' THEN s.total ELSE -s.total END), ou a diferença entre as duas somas.",
    ],
    explanation: "SELECT p.category,\n       SUM(CASE WHEN s.sale_date < DATE '2026-05-01' THEN s.total ELSE 0 END) AS abril,\n       SUM(CASE WHEN s.sale_date >= DATE '2026-05-01' THEN s.total ELSE 0 END) AS maio,\n       SUM(CASE WHEN s.sale_date >= DATE '2026-05-01' THEN s.total ELSE -s.total END) AS variacao\nFROM sales s\nJOIN products p ON p.product_id = s.product_id\nWHERE s.sale_date >= DATE '2026-04-01' AND s.sale_date < DATE '2026-06-01'\nGROUP BY p.category\n\nComo o WHERE já restringe a abril e maio, basta separar antes e depois de 1º de maio. A variação soma maio positivo e abril negativo, ou seja, maio - abril: valores negativos mostram onde o dinheiro sumiu.",
    commonErrors: [
      { solution: "SELECT p.category, SUM(CASE WHEN s.sale_date < DATE '2026-05-01' THEN s.total ELSE 0 END) AS abril, SUM(CASE WHEN s.sale_date >= DATE '2026-05-01' THEN s.total ELSE 0 END) AS maio, SUM(CASE WHEN s.sale_date < DATE '2026-05-01' THEN s.total ELSE -s.total END) AS variacao FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.sale_date >= DATE '2026-04-01' AND s.sale_date < DATE '2026-06-01' GROUP BY p.category", message: 'Essa variação é abril - maio, com o sinal trocado. O enunciado define variacao = maio - abril, para que uma queda apareça negativa.' },
    ],
  },
  'sql-business-m4-e3': {
    skills: ['sql.share-of-total', 'sql.conditional-agg', 'sql.window-agg'],
    hints: [
      'O mix é medido em número de vendas, não em faturamento, e cada mês tem o seu próprio total como denominador.',
      'Conte as vendas de abril e de maio por categoria com COUNT(*) FILTER (WHERE ...). Depois divida cada contagem pela soma da coluna inteira com SUM(...) OVER ().',
      'Sobre a CTE com as contagens abril e maio, use ROUND(100.0 * abril / SUM(abril) OVER (), 2) e o mesmo para maio.',
    ],
    explanation: "WITH c AS (SELECT p.category,\n                  COUNT(*) FILTER (WHERE s.sale_date < DATE '2026-05-01') AS abril,\n                  COUNT(*) FILTER (WHERE s.sale_date >= DATE '2026-05-01') AS maio\n           FROM sales s JOIN products p ON p.product_id = s.product_id\n           WHERE s.sale_date >= DATE '2026-04-01' AND s.sale_date < DATE '2026-06-01'\n           GROUP BY p.category)\nSELECT category,\n       ROUND(100.0 * abril / SUM(abril) OVER (), 2) AS pct_vendas_abril,\n       ROUND(100.0 * maio / SUM(maio) OVER (), 2) AS pct_vendas_maio\nFROM c\n\nO SUM(...) OVER () soma a coluna de todas as categorias sem agrupar, dando o total de vendas de cada mês. Cada mês tem seu denominador, então as duas colunas somam 100 separadamente.",
    commonErrors: [
      { solution: "WITH c AS (SELECT p.category, SUM(s.total) FILTER (WHERE s.sale_date < DATE '2026-05-01') AS abril, SUM(s.total) FILTER (WHERE s.sale_date >= DATE '2026-05-01') AS maio FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.sale_date >= DATE '2026-04-01' AND s.sale_date < DATE '2026-06-01' GROUP BY p.category) SELECT category, ROUND(100.0 * abril / SUM(abril) OVER (), 2) AS pct_vendas_abril, ROUND(100.0 * maio / SUM(maio) OVER (), 2) AS pct_vendas_maio FROM c", message: 'Você calculou a fatia do faturamento. O mix pedido é no número de vendas: conte as linhas de cada mês em vez de somar total.' },
    ],
  },
  'sql-business-m4-e4': {
    skills: ['sql.conditional-agg', 'sql.growth', 'sql.inner-join'],
    hints: [
      'Por vendedor, você precisa do faturamento de abril e do de maio lado a lado. O name está em sellers.',
      'Use SUM(CASE WHEN a venda é do mês THEN total ELSE 0 END) para cada mês, agrupando por seller_id, e compare as duas colunas.',
      "Na CTE, SUM(CASE WHEN sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-05-01' THEN total ELSE 0 END) AS abril, o mesmo para maio, e no final JOIN sellers com WHERE f.maio < f.abril.",
    ],
    explanation: "WITH f AS (SELECT seller_id,\n                  SUM(CASE WHEN sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-05-01' THEN total ELSE 0 END) AS abril,\n                  SUM(CASE WHEN sale_date >= DATE '2026-05-01' AND sale_date < DATE '2026-06-01' THEN total ELSE 0 END) AS maio\n           FROM sales GROUP BY seller_id)\nSELECT se.name, f.abril, f.maio\nFROM f\nJOIN sellers se ON se.seller_id = f.seller_id\nWHERE f.maio < f.abril\n\nO ELSE 0 faz um mês sem venda valer 0, então um vendedor que vendeu em abril e nada em maio também aparece. O filtro compara as colunas já agregadas, por isso fica fora da CTE.",
    commonErrors: [
      { solution: "WITH f AS (SELECT seller_id, SUM(CASE WHEN sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-05-01' THEN total ELSE 0 END) AS abril, SUM(CASE WHEN sale_date >= DATE '2026-05-01' AND sale_date < DATE '2026-06-01' THEN total ELSE 0 END) AS maio FROM sales GROUP BY seller_id) SELECT se.name, f.abril, f.maio FROM f JOIN sellers se ON se.seller_id = f.seller_id WHERE f.maio > f.abril", message: 'A comparação está invertida: você listou quem cresceu. O pedido é quem faturou menos em maio do que em abril.' },
    ],
  },
  'sql-business-m4-e5': {
    skills: ['sql.cohort', 'sql.exists', 'sql.count-distinct'],
    hints: [
      'O grupo de partida são os clientes distintos de abril. Para cada um, a pergunta é se ele também aparece em maio.',
      'Monte uma CTE com os customer_id distintos de abril e, para cada um, teste com EXISTS se há venda em maio. COUNT(*) FILTER conta só os que passam.',
      "Com a CTE a de abril, use COUNT(*) AS compraram_abril e COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = a.customer_id AND s.sale_date >= DATE '2026-05-01' AND ...)).",
    ],
    explanation: "WITH a AS (SELECT DISTINCT customer_id FROM sales\n           WHERE sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-05-01')\nSELECT COUNT(*) AS compraram_abril,\n       COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = a.customer_id\n                                       AND s.sale_date >= DATE '2026-05-01' AND s.sale_date < DATE '2026-06-01')) AS voltaram_maio\nFROM a\n\nA coorte de abril é fixada primeiro, e o EXISTS verifica a volta de cada membro. Contar os clientes de maio incluiria quem chegou só em maio, sem ter comprado em abril.",
    commonErrors: [
      { solution: "SELECT COUNT(DISTINCT customer_id) FILTER (WHERE sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-05-01') AS compraram_abril, COUNT(DISTINCT customer_id) FILTER (WHERE sale_date >= DATE '2026-05-01' AND sale_date < DATE '2026-06-01') AS voltaram_maio FROM sales", message: 'voltaram_maio contou todos os clientes de maio, inclusive quem não comprou em abril. Só conta quem é da coorte de abril e comprou de novo em maio.' },
    ],
  },
  'sql-business-m5-e1': {
    skills: ['sql.business-metric', 'sql.scalar-subquery', 'sql.share-of-total'],
    hints: [
      'O numerador é o dinheiro que realmente voltou: a coluna refund de returns. O enunciado avisa que nem todo reembolso foi integral.',
      'Some refund em returns e divida pela soma de total em sales. Uma subquery escalar traz a soma de reembolsos para a consulta sobre sales.',
      'Use ROUND(100.0 * (SELECT SUM(refund) FROM returns) / SUM(total), 2) com FROM sales.',
    ],
    explanation: 'SELECT ROUND(100.0 * (SELECT SUM(refund) FROM returns) / SUM(total), 2) AS pct_reembolsado\nFROM sales\n\nA métrica é o dinheiro devolvido, então o numerador é refund. Usar o total das vendas devolvidas trataria todo reembolso como integral e superestimaria o percentual.',
    commonErrors: [
      { solution: 'SELECT ROUND(100.0 * SUM(s.total) FILTER (WHERE r.return_id IS NOT NULL) / SUM(s.total), 2) AS pct_reembolsado FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id', message: 'Você usou o total das vendas devolvidas, como se todo reembolso fosse integral. Algumas devoluções foram reembolsadas em parte: some refund de returns.' },
    ],
  },
  'sql-business-m5-e2': {
    skills: ['sql.exists', 'sql.conditional-agg', 'sql.fan-out'],
    hints: [
      'Os cadastrados vêm de customers, e quem comprou é quem tem pelo menos uma linha em sales. Cada cliente conta uma vez só.',
      'Marque cada cliente com um booleano via EXISTS (comprou ou não) numa CTE, e então conte por tier com COUNT(*) e COUNT(*) FILTER (WHERE comprou).',
      'A taxa fica ROUND(100.0 * COUNT(*) FILTER (WHERE comprou) / COUNT(*), 2), agrupando por tier sobre a CTE baseada em customers.',
    ],
    explanation: 'WITH c AS (SELECT c.tier, c.customer_id,\n                  EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id) AS comprou\n           FROM customers c)\nSELECT tier, COUNT(*) AS cadastrados,\n       COUNT(*) FILTER (WHERE comprou) AS compradores,\n       ROUND(100.0 * COUNT(*) FILTER (WHERE comprou) / COUNT(*), 2) AS pct_conversao\nFROM c\nGROUP BY tier\n\nA CTE tem exatamente uma linha por cliente cadastrado, então COUNT(*) é o denominador certo. Juntar com sales multiplicaria os clientes pelo número de compras e inflaria os cadastrados.',
    commonErrors: [
      { solution: 'SELECT c.tier, COUNT(*) AS cadastrados, COUNT(DISTINCT s.customer_id) AS compradores, ROUND(100.0 * COUNT(DISTINCT s.customer_id) / COUNT(*), 2) AS pct_conversao FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.tier', message: 'Depois do LEFT JOIN com sales, cada compra vira uma linha e COUNT(*) conta vendas, não clientes cadastrados. O denominador da conversão precisa ter um cliente por linha.' },
    ],
  },
  'sql-business-m5-e3': {
    skills: ['sql.business-metric', 'sql.aggregate', 'sql.inner-join'],
    hints: [
      'O enunciado define a métrica: faturamento dividido pela quantidade de itens. Não é a média simples dos preços.',
      'Uma média de unit_price dá o mesmo peso para uma venda de 1 item e uma de 10. Para ponderar pela quantidade, divida somas.',
      'Por p.category, calcule ROUND(SUM(s.total) / SUM(s.quantity), 2), juntando sales com products.',
    ],
    explanation: 'SELECT p.category, ROUND(SUM(s.total) / SUM(s.quantity), 2) AS preco_medio\nFROM sales s\nJOIN products p ON p.product_id = s.product_id\nGROUP BY p.category\n\nRazão de somas é uma média ponderada: cada item vendido pesa igual. AVG(unit_price) é uma média por venda, que ignora quantas unidades cada venda teve.',
    commonErrors: [
      { solution: 'SELECT p.category, ROUND(AVG(s.unit_price), 2) AS preco_medio FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category', message: 'AVG(unit_price) dá o mesmo peso a cada venda, não a cada item. O preço praticado por item é o faturamento dividido pela soma de quantity.' },
    ],
  },
  'sql-business-m5-e4': {
    skills: ['sql.ties', 'sql.window-rank', 'sql.limit'],
    hints: [
      'O detalhe é o empate na 5ª posição: pode haver mais de 5 produtos no prêmio.',
      'LIMIT corta num número fixo de linhas e descarta empatados. Um ranking com RANK dá a mesma posição a quem empata.',
      'Conte as vendas por produto numa CTE, aplique RANK() OVER (ORDER BY vendas DESC) AS posicao e filtre posicao <= 5.',
    ],
    explanation: 'WITH v AS (SELECT product_id, COUNT(*) AS vendas FROM sales GROUP BY product_id),\n     r AS (SELECT product_id, vendas, RANK() OVER (ORDER BY vendas DESC) AS posicao FROM v)\nSELECT product_id, vendas\nFROM r\nWHERE posicao <= 5\n\nCom RANK, todos os produtos empatados na 5ª posição recebem posição 5 e entram no filtro. ORDER BY com LIMIT 5 deixaria um empatado de fora de forma arbitrária.',
    commonErrors: [
      { solution: 'SELECT product_id, COUNT(*) AS vendas FROM sales GROUP BY product_id ORDER BY vendas DESC LIMIT 5', message: 'LIMIT 5 devolve exatamente 5 linhas e deixa de fora quem empatou na 5ª posição. Use RANK e filtre a posição até 5.' },
    ],
  },
  'sql-business-m5-e5': {
    skills: ['sql.count-distinct', 'sql.dates', 'sql.where'],
    hints: [
      'O período vai de janeiro a março de 2026, e cada cliente conta uma vez só, mesmo comprando em vários meses.',
      'COUNT(DISTINCT coluna) conta valores diferentes. Filtre o trimestre no WHERE com um intervalo de datas.',
      "Use COUNT(DISTINCT customer_id) com WHERE sale_date >= DATE '2026-01-01' AND sale_date < DATE '2026-04-01'.",
    ],
    explanation: "SELECT COUNT(DISTINCT customer_id) AS clientes\nFROM sales\nWHERE sale_date >= DATE '2026-01-01' AND sale_date < DATE '2026-04-01'\n\nCOUNT(DISTINCT) conta cada cliente uma vez no trimestre todo. Somar os clientes distintos de cada mês contaria duas ou três vezes quem comprou em mais de um mês.",
    commonErrors: [
      { solution: "SELECT SUM(n) AS clientes FROM (SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(DISTINCT customer_id) AS n FROM sales WHERE sale_date >= DATE '2026-01-01' AND sale_date < DATE '2026-04-01' GROUP BY 1) x", message: 'Somar os clientes distintos de cada mês conta várias vezes quem comprou em mais de um mês. Faça um único COUNT(DISTINCT) sobre o trimestre inteiro.' },
      { solution: "SELECT COUNT(customer_id) AS clientes FROM sales WHERE sale_date >= DATE '2026-01-01' AND sale_date < DATE '2026-04-01'", message: 'COUNT(customer_id) conta vendas, porque cada compra repete o cliente. Use COUNT(DISTINCT customer_id).' },
    ],
  },
} satisfies AidMap
