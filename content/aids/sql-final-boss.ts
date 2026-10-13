import type { AidMap } from '../types.ts'

export default {
  'sql-final-m1-e1': {
    skills: ['sql.business-metric', 'sql.inner-join', 'sql.group-by'],
    hints: [
      'O nome da loja está em stores e as vendas em sales. São três métricas por loja, todas a partir das vendas.',
      'Junte stores com sales pelo store_id e agrupe por loja. Faturamento é uma soma, número de vendas é uma contagem e ticket médio é a média do valor de cada venda.',
      'Agrupe por st.store_id, st.name e use SUM(s.total), COUNT(*) e AVG(s.total).',
    ],
    explanation: 'SELECT st.store_id, st.name, SUM(s.total) AS faturamento, COUNT(*) AS numero_vendas, AVG(s.total) AS ticket_medio\nFROM stores st\nJOIN sales s ON s.store_id = st.store_id\nGROUP BY st.store_id, st.name\n\nCada linha de sales é uma venda, então COUNT(*) conta vendas e AVG(total) é o ticket médio. O name entra no GROUP BY porque aparece no SELECT sem agregação.',
    commonErrors: [
      { solution: 'SELECT st.store_id, st.name, SUM(s.total) AS faturamento, COUNT(*) AS numero_vendas, AVG(s.unit_price) AS ticket_medio FROM stores st JOIN sales s ON s.store_id = st.store_id GROUP BY st.store_id, st.name', message: 'AVG(unit_price) é o preço médio de um item, não o ticket médio. Ticket médio é o valor médio de cada venda, a média de total.' },
    ],
  },
  'sql-final-m1-e2': {
    skills: ['sql.window-rank', 'sql.order-by', 'sql.cte'],
    hints: [
      'A region está em stores. O resultado é ordenado, e a posição 1 é da região que mais faturou.',
      'Agregue o faturamento por região numa CTE e aplique RANK() OVER (ORDER BY ...) sobre ela. A ordem final das linhas vem de um ORDER BY separado.',
      'Use RANK() OVER (ORDER BY faturamento DESC) AS posicao e termine com ORDER BY faturamento DESC.',
    ],
    explanation: 'WITH r AS (SELECT st.region, SUM(s.total) AS faturamento\n           FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region)\nSELECT region, faturamento, RANK() OVER (ORDER BY faturamento DESC) AS posicao\nFROM r\nORDER BY faturamento DESC\n\nO ORDER BY dentro do OVER só define a posição; ele não ordena o resultado. Como o exercício é ordenado, o ORDER BY final é obrigatório.',
    commonErrors: [
      { solution: 'WITH r AS (SELECT st.region, SUM(s.total) AS faturamento FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region) SELECT region, faturamento, RANK() OVER (ORDER BY faturamento) AS posicao FROM r ORDER BY faturamento', message: 'Sem DESC, a posição 1 vai para a região de menor faturamento e a lista sai do menor para o maior. O ranking pedido é da maior para a menor.' },
    ],
  },
  'sql-final-m1-e3': {
    skills: ['sql.multi-join', 'sql.alias', 'sql.cast'],
    hints: [
      'São três tabelas: sellers (nome do vendedor), stores (nome da loja) e sales (as vendas). Duas delas têm uma coluna chamada name.',
      'Junte sellers com stores pelo store_id e com sales pelo seller_id. Use alias para diferenciar os dois name e agrupe por vendedor.',
      'Selecione se.name e st.name AS loja, agrupe por se.seller_id, se.name, st.name e use ROUND(AVG(s.total), 2) para o ticket.',
    ],
    explanation: 'SELECT se.seller_id, se.name, st.name AS loja, SUM(s.total) AS faturamento, COUNT(*) AS numero_vendas,\n       ROUND(AVG(s.total), 2) AS ticket_medio\nFROM sellers se\nJOIN stores st ON st.store_id = se.store_id\nJOIN sales s ON s.seller_id = se.seller_id\nGROUP BY se.seller_id, se.name, st.name\n\nOs aliases de tabela resolvem a ambiguidade entre sellers.name e stores.name, e o AS loja dá nome à coluna da loja. O ticket médio é a média de total, o valor da venda inteira, arredondada a 2 casas.',
    commonErrors: [
      { solution: 'SELECT se.seller_id, se.name, st.name AS loja, SUM(s.total) AS faturamento, COUNT(*) AS numero_vendas, ROUND(AVG(s.unit_price), 2) AS ticket_medio FROM sellers se JOIN stores st ON st.store_id = se.store_id JOIN sales s ON s.seller_id = se.seller_id GROUP BY se.seller_id, se.name, st.name', message: 'AVG(unit_price) é o preço médio de um item vendido. Ticket médio é o valor médio de cada venda, a média de total.' },
    ],
  },
  'sql-final-m1-e4': {
    skills: ['sql.share-of-total', 'sql.window-agg', 'sql.window-rank'],
    hints: [
      'Três informações por categoria: faturamento, percentual do reino e posição. O resultado é ordenado do maior para o menor.',
      'Sobre o faturamento por categoria (numa CTE), SUM(faturamento) OVER () dá o total do reino em cada linha e RANK() OVER (ORDER BY ...) dá a posição.',
      'Use ROUND(100.0 * faturamento / SUM(faturamento) OVER (), 2) AS pct_total e RANK() OVER (ORDER BY faturamento DESC) AS posicao, com ORDER BY faturamento DESC no final.',
    ],
    explanation: 'WITH c AS (SELECT p.category, SUM(s.total) AS faturamento\n           FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category)\nSELECT category, faturamento,\n       ROUND(100.0 * faturamento / SUM(faturamento) OVER (), 2) AS pct_total,\n       RANK() OVER (ORDER BY faturamento DESC) AS posicao\nFROM c\nORDER BY faturamento DESC\n\nO denominador precisa de OVER () vazio: com ORDER BY dentro do OVER, o SUM vira um acumulado e cada categoria seria dividida por um total parcial.',
    commonErrors: [
      { solution: 'WITH c AS (SELECT p.category, SUM(s.total) AS faturamento FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category) SELECT category, faturamento, ROUND(100.0 * faturamento / SUM(faturamento) OVER (ORDER BY faturamento DESC), 2) AS pct_total, RANK() OVER (ORDER BY faturamento DESC) AS posicao FROM c ORDER BY faturamento DESC', message: 'Com ORDER BY dentro do OVER, o SUM vira acumulado e o denominador muda a cada linha (a primeira categoria fica com 100%). Para o total do reino, use SUM(faturamento) OVER ().' },
    ],
  },
  'sql-final-m1-e5': {
    skills: ['sql.top-n-group', 'sql.window-agg', 'sql.multi-join'],
    hints: [
      'Cuidado com as duas medidas: o faturamento é da loja inteira, mas o melhor_vendedor é só um dos vendedores dela.',
      'Some o faturamento por loja e vendedor. Sobre isso, ROW_NUMBER particionado por loja escolhe o campeão e SUM(...) OVER (PARTITION BY store_id) recupera o total da loja.',
      'Na CTE de ranking, calcule ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY fat DESC) AS rn e SUM(fat) OVER (PARTITION BY store_id) AS fat_loja. Depois junte stores e sellers e filtre rn = 1.',
    ],
    explanation: 'WITH v AS (SELECT store_id, seller_id, SUM(total) AS fat FROM sales GROUP BY store_id, seller_id),\n     r AS (SELECT *,\n                  ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY fat DESC) AS rn,\n                  SUM(fat) OVER (PARTITION BY store_id) AS fat_loja\n           FROM v)\nSELECT st.store_id, st.name, r.fat_loja AS faturamento, se.name AS melhor_vendedor\nFROM r\nJOIN stores st ON st.store_id = r.store_id\nJOIN sellers se ON se.seller_id = r.seller_id\nWHERE r.rn = 1\n\nO total da loja é calculado antes do filtro rn = 1, enquanto todos os vendedores ainda estão na janela. Mostrar o fat da linha do campeão daria só o faturamento dele, não o da loja.',
    commonErrors: [
      { solution: 'WITH v AS (SELECT store_id, seller_id, SUM(total) AS fat FROM sales GROUP BY store_id, seller_id), r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY fat DESC) AS rn FROM v) SELECT st.store_id, st.name, r.fat AS faturamento, se.name AS melhor_vendedor FROM r JOIN stores st ON st.store_id = r.store_id JOIN sellers se ON se.seller_id = r.seller_id WHERE r.rn = 1', message: 'r.fat é o faturamento do vendedor campeão, não o da loja. Calcule o total da loja (por exemplo, SUM(fat) OVER (PARTITION BY store_id)) antes de filtrar o campeão.' },
    ],
  },
  'sql-final-m2-e1': {
    skills: ['sql.cohort', 'sql.aggregate', 'sql.date-trunc'],
    hints: [
      'A coorte de um cliente é definida pela primeira compra dele em sales, não pela data de cadastro.',
      "Agrupe sales por customer_id. MIN(sale_date) é a primeira compra, e to_char(..., 'YYYY-MM') a transforma no mês.",
      "Use to_char(MIN(sale_date), 'YYYY-MM') AS coorte e COUNT(*) AS compras, com GROUP BY customer_id.",
    ],
    explanation: "SELECT customer_id, to_char(MIN(sale_date), 'YYYY-MM') AS coorte, COUNT(*) AS compras\nFROM sales\nGROUP BY customer_id\n\nA coorte é o mês da primeira compra, por isso MIN(sale_date). A data de cadastro (joined_on) mede outra coisa: quando o cliente entrou no programa, não quando começou a comprar.",
    commonErrors: [
      { solution: "SELECT s.customer_id, to_char(c.joined_on, 'YYYY-MM') AS coorte, COUNT(*) AS compras FROM sales s JOIN customers c ON c.customer_id = s.customer_id GROUP BY s.customer_id, c.joined_on", message: 'joined_on é a data de cadastro, não a da primeira compra. A coorte pedida é o mês de MIN(sale_date) de cada cliente.' },
    ],
  },
  'sql-final-m2-e2': {
    skills: ['sql.cohort', 'sql.exists', 'sql.date-trunc'],
    hints: [
      'Voltar significa comprar em um mês posterior ao da primeira compra. Outra compra no mesmo mês da estreia não conta.',
      "Encontre o mês da primeira compra de cada cliente (date_trunc('month', MIN(sale_date))) e, com EXISTS, teste se há venda dele em mês maior.",
      "No EXISTS, compare date_trunc('month', s.sale_date) > p.m. No final, agrupe por coorte com COUNT(*) e COUNT(*) FILTER (WHERE volta).",
    ],
    explanation: "WITH p AS (SELECT customer_id, date_trunc('month', MIN(sale_date)) AS m FROM sales GROUP BY 1),\n     v AS (SELECT p.customer_id, p.m,\n                  EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = p.customer_id\n                          AND date_trunc('month', s.sale_date) > p.m) AS volta\n           FROM p)\nSELECT to_char(m, 'YYYY-MM') AS coorte, COUNT(*) AS clientes, COUNT(*) FILTER (WHERE volta) AS voltaram\nFROM v\nGROUP BY m\n\nComparar meses truncados, e não datas, faz uma segunda compra no mesmo mês não contar como retorno. O EXISTS marca cada cliente uma vez, sem multiplicar linhas.",
    commonErrors: [
      { solution: "WITH p AS (SELECT customer_id, date_trunc('month', MIN(sale_date)) AS m FROM sales GROUP BY 1) SELECT to_char(p.m, 'YYYY-MM') AS coorte, COUNT(*) AS clientes, COUNT(*) FILTER (WHERE date_trunc('month', s.sale_date) > p.m) AS voltaram FROM p JOIN sales s ON s.customer_id = p.customer_id GROUP BY p.m", message: 'Ao juntar a coorte com sales, cada compra vira uma linha: clientes e voltaram passaram a contar compras, não clientes. Marque cada cliente uma vez só, por exemplo com EXISTS.' },
    ],
  },
  'sql-final-m2-e3': {
    skills: ['sql.cohort', 'sql.cte', 'sql.inner-join'],
    hints: [
      'A coorte é do cliente, mas o faturamento soma todas as compras dele, inclusive as de meses posteriores.',
      'Calcule a coorte de cada cliente numa CTE e junte de volta com sales pelo customer_id. Depois some total por coorte.',
      "Com p (customer_id e to_char(MIN(sale_date), 'YYYY-MM') AS coorte), faça sales s JOIN p ON p.customer_id = s.customer_id e agrupe por p.coorte.",
    ],
    explanation: "WITH p AS (SELECT customer_id, to_char(MIN(sale_date), 'YYYY-MM') AS coorte FROM sales GROUP BY customer_id)\nSELECT p.coorte, SUM(s.total) AS faturamento\nFROM sales s\nJOIN p ON p.customer_id = s.customer_id\nGROUP BY p.coorte\n\nO JOIN carimba cada venda com a coorte do seu cliente, então todas as compras de um cliente contam para a coorte de estreia dele. Agrupar pelo mês da venda mediria o faturamento mensal, não o valor da coorte.",
    commonErrors: [
      { solution: "SELECT to_char(sale_date, 'YYYY-MM') AS coorte, SUM(total) AS faturamento FROM sales GROUP BY 1", message: 'Esse é o faturamento por mês de venda. Na coorte, cada compra conta para o mês da primeira compra do cliente: descubra a coorte de cada cliente e junte com sales.' },
    ],
  },
  'sql-final-m2-e4': {
    skills: ['sql.cohort', 'sql.cte', 'sql.granularity'],
    hints: [
      'São dois níveis de agregação: primeiro por cliente (coorte e número de compras), depois por coorte.',
      'Numa CTE, uma linha por cliente com a coorte e COUNT(*) das compras. Fora dela, agrupe por coorte com COUNT(*) e AVG.',
      'No SELECT final: coorte, COUNT(*) AS clientes e ROUND(AVG(compras), 2) AS compras_por_cliente, com GROUP BY coorte.',
    ],
    explanation: "WITH c AS (SELECT customer_id, to_char(MIN(sale_date), 'YYYY-MM') AS coorte, COUNT(*) AS compras\n           FROM sales GROUP BY customer_id)\nSELECT coorte, COUNT(*) AS clientes, ROUND(AVG(compras), 2) AS compras_por_cliente\nFROM c\nGROUP BY coorte\n\nA CTE fixa a granularidade em um cliente por linha, e a média de compras é tirada sobre esses clientes. Agrupar direto por mês de venda misturaria clientes de coortes diferentes.",
    commonErrors: [
      { solution: "SELECT to_char(sale_date, 'YYYY-MM') AS coorte, COUNT(DISTINCT customer_id) AS clientes, ROUND(COUNT(*)::numeric / COUNT(DISTINCT customer_id), 2) AS compras_por_cliente FROM sales GROUP BY 1", message: 'Você agrupou pelo mês da venda, então cada mês tem os clientes ativos nele, não a coorte. Defina a coorte pela primeira compra de cada cliente antes de agrupar.' },
    ],
  },
  'sql-final-m2-e5': {
    skills: ['sql.window-rank', 'sql.self-join', 'sql.date-math'],
    hints: [
      'Você precisa da primeira e da segunda compra de cada cliente, lado a lado, para subtrair as datas.',
      'Numere as compras de cada cliente com ROW_NUMBER numa CTE. Depois junte a CTE com ela mesma: uma cópia na compra 1, outra na compra 2.',
      'Com o (customer_id, sale_date, n), faça o a JOIN o b ON b.customer_id = a.customer_id AND b.n = 2 WHERE a.n = 1 e calcule b.sale_date - a.sale_date.',
    ],
    explanation: 'WITH o AS (SELECT customer_id, sale_date,\n                  ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS n\n           FROM sales)\nSELECT a.customer_id, b.sale_date - a.sale_date AS dias_ate_segunda\nFROM o a\nJOIN o b ON b.customer_id = a.customer_id AND b.n = 2\nWHERE a.n = 1\n\nO self-join coloca a compra 1 e a compra 2 na mesma linha, e o INNER JOIN elimina quem só comprou uma vez. A diferença entre a última e a primeira compra seria outra medida.',
    commonErrors: [
      { solution: 'SELECT customer_id, MAX(sale_date) - MIN(sale_date) AS dias_ate_segunda FROM sales GROUP BY customer_id HAVING COUNT(*) >= 2', message: 'MAX - MIN mede o tempo entre a primeira e a última compra. O pedido é até a segunda compra: numere as compras e compare a 1ª com a 2ª.' },
    ],
  },
  'sql-final-m3-e1': {
    skills: ['sql.pareto', 'sql.window-frame', 'sql.share-of-total'],
    hints: [
      'O percentual é acumulado: cada produto soma o seu faturamento ao dos produtos que faturaram mais que ele.',
      'Sobre o faturamento por produto, combine duas janelas: SUM com ORDER BY faturamento DESC (acumulado) e SUM com OVER () (total).',
      'A coluna fica 100.0 * SUM(faturamento) OVER (ORDER BY faturamento DESC) / SUM(faturamento) OVER (), com ORDER BY faturamento DESC no final.',
    ],
    explanation: 'WITH f AS (SELECT product_id, SUM(total) AS faturamento FROM sales GROUP BY 1)\nSELECT product_id, faturamento,\n       100.0 * SUM(faturamento) OVER (ORDER BY faturamento DESC) / SUM(faturamento) OVER () AS pct_acumulado\nFROM f\nORDER BY faturamento DESC\n\nO numerador acumula do maior para o menor e o denominador é o total do reino, por isso a última linha chega a 100. Essa é a base da curva de Pareto.',
    commonErrors: [
      { solution: 'WITH f AS (SELECT product_id, SUM(total) AS faturamento FROM sales GROUP BY 1) SELECT product_id, faturamento, 100.0 * faturamento / SUM(faturamento) OVER () AS pct_acumulado FROM f ORDER BY faturamento DESC', message: 'Esse é o percentual individual de cada produto, não o acumulado. Some o faturamento com ORDER BY faturamento DESC dentro do OVER para acumular.' },
    ],
  },
  'sql-final-m3-e2': {
    skills: ['sql.pareto', 'sql.limit', 'sql.share-of-total'],
    hints: [
      'Primeiro o faturamento de cada produto, depois os 3 maiores, e por fim a fatia deles no total.',
      'Uma subquery com ORDER BY ... DESC LIMIT 3 seleciona os 3 maiores faturamentos. Some esses três e divida pelo total de todos os produtos.',
      'Com f (product_id, fat), o numerador é (SELECT SUM(fat) FROM (SELECT fat FROM f ORDER BY fat DESC LIMIT 3) t) e o denominador é SUM(fat) de f, multiplicando por 100.0.',
    ],
    explanation: 'WITH f AS (SELECT product_id, SUM(total) AS fat FROM sales GROUP BY 1)\nSELECT 100.0 * (SELECT SUM(fat) FROM (SELECT fat FROM f ORDER BY fat DESC LIMIT 3) t) / SUM(fat) AS pct_top3\nFROM f\n\nO LIMIT precisa ficar numa subquery, para cortar os produtos antes da soma. O DESC é essencial: sem ele, os 3 escolhidos seriam os que menos faturaram.',
    commonErrors: [
      { solution: 'WITH f AS (SELECT product_id, SUM(total) AS fat FROM sales GROUP BY 1) SELECT 100.0 * (SELECT SUM(fat) FROM (SELECT fat FROM f ORDER BY fat LIMIT 3) t) / SUM(fat) AS pct_top3 FROM f', message: 'Sem DESC, o ORDER BY é crescente e o LIMIT 3 pega os produtos que menos faturaram. Ordene por fat DESC.' },
    ],
  },
  'sql-final-m3-e3': {
    skills: ['sql.pareto', 'sql.case', 'sql.window-frame'],
    hints: [
      'A classe depende do percentual acumulado, não do percentual individual de cada produto.',
      'Calcule o percentual acumulado numa CTE (SUM em janela com ORDER BY fat DESC sobre o total) e classifique com CASE WHEN, testando os limites do menor para o maior.',
      "Com pct acumulado na CTE, use CASE WHEN pct <= 80 THEN 'A' WHEN pct <= 95 THEN 'B' ELSE 'C' END.",
    ],
    explanation: "WITH f AS (SELECT product_id, SUM(total) AS fat FROM sales GROUP BY 1),\n     a AS (SELECT product_id, 100.0 * SUM(fat) OVER (ORDER BY fat DESC) / SUM(fat) OVER () AS pct FROM f)\nSELECT product_id,\n       CASE WHEN pct <= 80 THEN 'A' WHEN pct <= 95 THEN 'B' ELSE 'C' END AS classe\nFROM a\n\nA curva ABC usa o acumulado do maior para o menor faturamento. Como o CASE para no primeiro WHEN verdadeiro, o segundo teste já significa acima de 80 e até 95.",
    commonErrors: [
      { solution: "WITH f AS (SELECT product_id, SUM(total) AS fat FROM sales GROUP BY 1), a AS (SELECT product_id, 100.0 * fat / SUM(fat) OVER () AS pct FROM f) SELECT product_id, CASE WHEN pct <= 80 THEN 'A' WHEN pct <= 95 THEN 'B' ELSE 'C' END AS classe FROM a", message: 'Você usou o percentual individual de cada produto, que nunca passa de 80, então todos viram A. A curva ABC usa o percentual acumulado.' },
    ],
  },
  'sql-final-m3-e4': {
    skills: ['sql.pareto', 'sql.window-frame', 'sql.conditional-agg'],
    hints: [
      'Somando do maior para o menor, conte quantos produtos são necessários até o acumulado alcançar 50%, incluindo o produto que cruza a marca.',
      'Calcule o percentual acumulado por produto. Os produtos com acumulado abaixo de 50 ainda não bastam, e o próximo é o que completa.',
      'Com o pct acumulado numa CTE, conte COUNT(*) FILTER (WHERE pct < 50) e some 1 para incluir o produto que atinge os 50%.',
    ],
    explanation: 'WITH f AS (SELECT product_id, SUM(total) AS fat FROM sales GROUP BY 1),\n     a AS (SELECT 100.0 * SUM(fat) OVER (ORDER BY fat DESC) / SUM(fat) OVER () AS pct FROM f)\nSELECT COUNT(*) FILTER (WHERE pct < 50) + 1 AS qtd_produtos\nFROM a\n\nOs produtos com acumulado abaixo de 50 ainda não chegam lá, e o seguinte é o primeiro a atingir pelo menos 50%. Contar só os que estão abaixo esquece justamente esse produto.',
    commonErrors: [
      { solution: 'WITH f AS (SELECT product_id, SUM(total) AS fat FROM sales GROUP BY 1), a AS (SELECT 100.0 * SUM(fat) OVER (ORDER BY fat DESC) / SUM(fat) OVER () AS pct FROM f) SELECT COUNT(*) FILTER (WHERE pct <= 50) AS qtd_produtos FROM a', message: 'Contando só os produtos com acumulado até 50, falta o produto que cruza a marca. Ele é o que faz o acumulado atingir pelo menos 50% e precisa entrar na conta.' },
    ],
  },
  'sql-final-m3-e5': {
    skills: ['sql.pareto', 'sql.cte-chain', 'sql.share-of-total'],
    hints: [
      'Primeiro classifique cada produto (A, B ou C) pelo acumulado. Depois resuma por classe.',
      'Encadeie: faturamento por produto, percentual acumulado, classe via CASE e um GROUP BY classe que conta produtos e soma o faturamento.',
      'No passo final, COUNT(*) AS produtos e ROUND(100.0 * SUM(fat) / (SELECT SUM(fat) FROM c), 2), agrupando por classe.',
    ],
    explanation: "WITH f AS (SELECT product_id, SUM(total) AS fat FROM sales GROUP BY 1),\n     a AS (SELECT product_id, fat, 100.0 * SUM(fat) OVER (ORDER BY fat DESC) / SUM(fat) OVER () AS pct FROM f),\n     c AS (SELECT fat, CASE WHEN pct <= 80 THEN 'A' WHEN pct <= 95 THEN 'B' ELSE 'C' END AS classe FROM a)\nSELECT classe, COUNT(*) AS produtos, ROUND(100.0 * SUM(fat) / (SELECT SUM(fat) FROM c), 2) AS pct_faturamento\nFROM c\nGROUP BY classe\n\nO acumulado serve só para classificar. O pct_faturamento de cada classe é a soma do faturamento dos seus produtos sobre o total, e a curva mostra poucos produtos A concentrando a maior parte do dinheiro.",
    commonErrors: [
      { solution: "WITH f AS (SELECT product_id, SUM(total) AS fat FROM sales GROUP BY 1), a AS (SELECT product_id, fat, 100.0 * SUM(fat) OVER (ORDER BY fat DESC) / SUM(fat) OVER () AS pct FROM f), c AS (SELECT fat, CASE WHEN pct <= 80 THEN 'A' WHEN pct <= 95 THEN 'B' ELSE 'C' END AS classe FROM a) SELECT classe, COUNT(*) AS produtos, ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM c), 2) AS pct_faturamento FROM c GROUP BY classe", message: 'Você calculou a fatia de produtos de cada classe. O pct_faturamento é a fatia do dinheiro: some o fat dos produtos da classe e divida pelo faturamento total.' },
    ],
  },
  'sql-final-m4-e1': {
    skills: ['sql.cte-chain', 'sql.left-join', 'sql.coalesce'],
    hints: [
      'Há vendedores sem nenhuma devolução, e eles precisam aparecer com reembolsos 0. O refund está em returns, ligado ao vendedor pela venda.',
      'Agregue o faturamento por vendedor e os reembolsos por vendedor (returns com sales) em CTEs separadas, depois junte com sellers e stores usando LEFT JOIN para os reembolsos.',
      'Com f (faturamento por seller_id) e d (SUM(r.refund) por s.seller_id), use LEFT JOIN d ON d.seller_id = se.seller_id e COALESCE(d.reembolsos, 0) no reembolso e no líquido.',
    ],
    explanation: 'WITH f AS (SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id),\n     d AS (SELECT s.seller_id, SUM(r.refund) AS reembolsos\n           FROM returns r JOIN sales s ON s.sale_id = r.sale_id GROUP BY s.seller_id)\nSELECT se.name, st.name AS loja, f.faturamento, COALESCE(d.reembolsos, 0) AS reembolsos,\n       f.faturamento - COALESCE(d.reembolsos, 0) AS liquido\nFROM sellers se\nJOIN stores st ON st.store_id = se.store_id\nJOIN f ON f.seller_id = se.seller_id\nLEFT JOIN d ON d.seller_id = se.seller_id\n\nAgregar faturamento e reembolsos separadamente evita qualquer duplicação. O LEFT JOIN com COALESCE mantém os vendedores sem devolução, com reembolso 0 e líquido igual ao faturamento.',
    commonErrors: [
      { solution: 'WITH f AS (SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id), d AS (SELECT s.seller_id, SUM(r.refund) AS reembolsos FROM returns r JOIN sales s ON s.sale_id = r.sale_id GROUP BY s.seller_id) SELECT se.name, st.name AS loja, f.faturamento, d.reembolsos, f.faturamento - d.reembolsos AS liquido FROM sellers se JOIN stores st ON st.store_id = se.store_id JOIN f ON f.seller_id = se.seller_id JOIN d ON d.seller_id = se.seller_id', message: 'O INNER JOIN com os reembolsos elimina os vendedores sem devolução. Use LEFT JOIN e COALESCE para que eles apareçam com reembolsos 0.' },
    ],
  },
  'sql-final-m4-e2': {
    skills: ['sql.granularity', 'sql.conditional-agg', 'sql.cte'],
    hints: [
      'A recorrência é medida no par vendedor e cliente: quantas vezes aquele cliente comprou com aquele vendedor.',
      'Numa CTE, conte as compras por seller_id e customer_id. Fora dela, cada linha é um cliente do vendedor: COUNT(*) conta clientes e COUNT(*) FILTER conta os recorrentes.',
      'No SELECT final, COUNT(*) AS clientes e COUNT(*) FILTER (WHERE c.compras >= 2) AS clientes_recorrentes, juntando com sellers e agrupando por se.seller_id, se.name.',
    ],
    explanation: 'WITH c AS (SELECT seller_id, customer_id, COUNT(*) AS compras FROM sales GROUP BY seller_id, customer_id)\nSELECT se.name, COUNT(*) AS clientes, COUNT(*) FILTER (WHERE c.compras >= 2) AS clientes_recorrentes\nFROM c\nJOIN sellers se ON se.seller_id = c.seller_id\nGROUP BY se.seller_id, se.name\n\nA CTE muda a granularidade para um par vendedor e cliente por linha, o que torna COUNT(*) uma contagem de clientes distintos. Pelo menos 2 vezes é >= 2, então quem comprou exatamente duas vezes já é recorrente.',
    commonErrors: [
      { solution: 'WITH c AS (SELECT seller_id, customer_id, COUNT(*) AS compras FROM sales GROUP BY seller_id, customer_id) SELECT se.name, COUNT(*) AS clientes, COUNT(*) FILTER (WHERE c.compras > 2) AS clientes_recorrentes FROM c JOIN sellers se ON se.seller_id = c.seller_id GROUP BY se.seller_id, se.name', message: 'Com > 2, quem comprou exatamente 2 vezes com o vendedor fica de fora. Pelo menos 2 vezes é >= 2.' },
    ],
  },
  'sql-final-m4-e3': {
    skills: ['sql.top-n-group', 'sql.window-rank', 'sql.date-trunc'],
    hints: [
      'Cada vendedor tem o seu melhor mês: a comparação é entre os meses do mesmo vendedor.',
      'Agregue por vendedor e mês numa CTE, ranqueie os meses dentro de cada vendedor e filtre a posição 1. O name vem de sellers.',
      'Use RANK() OVER (PARTITION BY seller_id ORDER BY faturamento DESC) AS rk, junte com sellers e filtre rk = 1.',
    ],
    explanation: "WITH m AS (SELECT seller_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2),\n     r AS (SELECT *, RANK() OVER (PARTITION BY seller_id ORDER BY faturamento DESC) AS rk FROM m)\nSELECT se.name, r.mes, r.faturamento\nFROM r\nJOIN sellers se ON se.seller_id = r.seller_id\nWHERE r.rk = 1\n\nA partição por seller_id faz cada vendedor ter o seu próprio 1º lugar. Sem ela, o ranking seria entre todos os pares vendedor e mês, e só o melhor do reino apareceria.",
    commonErrors: [
      { solution: "WITH m AS (SELECT seller_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2), r AS (SELECT *, RANK() OVER (ORDER BY faturamento DESC) AS rk FROM m) SELECT se.name, r.mes, r.faturamento FROM r JOIN sellers se ON se.seller_id = r.seller_id WHERE r.rk = 1", message: 'Sem PARTITION BY seller_id, o ranking é único e só o melhor mês do reino sobra. Particione por vendedor.' },
    ],
  },
  'sql-final-m4-e4': {
    skills: ['sql.cte-chain', 'sql.window-agg', 'sql.left-join'],
    hints: [
      'São três etapas: o líquido de cada vendedor, a média desse líquido na região da loja dele e a comparação. A region vem de stores.',
      'Reaproveite o cálculo do líquido (faturamento menos reembolsos com LEFT JOIN e COALESCE) e use AVG(liquido) OVER (PARTITION BY region) para a média da região em cada linha.',
      'Com m contendo liquido e media_regiao, filtre WHERE liquido > media_regiao e mostre ROUND(0.05 * liquido, 2) AS bonus.',
    ],
    explanation: 'WITH f AS (SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id),\n     d AS (SELECT s.seller_id, SUM(r.refund) AS reembolsos FROM returns r JOIN sales s ON s.sale_id = r.sale_id GROUP BY s.seller_id),\n     l AS (SELECT se.name, st.region, f.faturamento - COALESCE(d.reembolsos, 0) AS liquido\n           FROM sellers se\n           JOIN stores st ON st.store_id = se.store_id\n           JOIN f ON f.seller_id = se.seller_id\n           LEFT JOIN d ON d.seller_id = se.seller_id),\n     m AS (SELECT *, AVG(liquido) OVER (PARTITION BY region) AS media_regiao FROM l)\nSELECT name, region, ROUND(0.05 * liquido, 2) AS bonus\nFROM m\nWHERE liquido > media_regiao\n\nA média em janela por região coloca a régua certa ao lado de cada vendedor, e o filtro fica numa etapa externa porque window functions não podem ir no WHERE. O bônus é sobre o líquido, não sobre o faturamento bruto.',
    commonErrors: [
      { solution: 'WITH f AS (SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id), d AS (SELECT s.seller_id, SUM(r.refund) AS reembolsos FROM returns r JOIN sales s ON s.sale_id = r.sale_id GROUP BY s.seller_id), l AS (SELECT se.name, st.region, f.faturamento - COALESCE(d.reembolsos, 0) AS liquido FROM sellers se JOIN stores st ON st.store_id = se.store_id JOIN f ON f.seller_id = se.seller_id LEFT JOIN d ON d.seller_id = se.seller_id), m AS (SELECT *, AVG(liquido) OVER () AS media_regiao FROM l) SELECT name, region, ROUND(0.05 * liquido, 2) AS bonus FROM m WHERE liquido > media_regiao', message: 'OVER () calcula a média de todos os vendedores do reino. A regra compara com a média da mesma região: use PARTITION BY region.' },
      { solution: 'WITH f AS (SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id), d AS (SELECT s.seller_id, SUM(r.refund) AS reembolsos FROM returns r JOIN sales s ON s.sale_id = r.sale_id GROUP BY s.seller_id), l AS (SELECT se.name, st.region, f.faturamento, f.faturamento - COALESCE(d.reembolsos, 0) AS liquido FROM sellers se JOIN stores st ON st.store_id = se.store_id JOIN f ON f.seller_id = se.seller_id LEFT JOIN d ON d.seller_id = se.seller_id), m AS (SELECT *, AVG(liquido) OVER (PARTITION BY region) AS media_regiao FROM l) SELECT name, region, ROUND(0.05 * faturamento, 2) AS bonus FROM m WHERE liquido > media_regiao', message: 'O bônus foi calculado sobre o faturamento bruto. A regra paga 5% do líquido, depois de descontar os reembolsos.' },
    ],
  },
  'sql-final-m4-e5': {
    skills: ['sql.share-of-total', 'sql.window-rank', 'sql.cte-chain'],
    hints: [
      'O placar usa o líquido: faturamento menos reembolsos, ambos agregados por região. A região de cada venda vem da loja (stores).',
      'Monte uma CTE com o faturamento por região e outra com os reembolsos por região (returns, sales e stores), junte com LEFT JOIN e calcule o líquido. Depois, percentual e posição com window functions.',
      'Sobre l (region, liquido), use ROUND(100.0 * liquido / SUM(liquido) OVER (), 2) e RANK() OVER (ORDER BY liquido DESC), terminando com ORDER BY liquido DESC.',
    ],
    explanation: 'WITH f AS (SELECT st.region, SUM(s.total) AS faturamento FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region),\n     d AS (SELECT st.region, SUM(r.refund) AS reembolsos\n           FROM returns r JOIN sales s ON s.sale_id = r.sale_id JOIN stores st ON st.store_id = s.store_id GROUP BY st.region),\n     l AS (SELECT f.region, f.faturamento - COALESCE(d.reembolsos, 0) AS liquido FROM f LEFT JOIN d ON d.region = f.region)\nSELECT region, liquido,\n       ROUND(100.0 * liquido / SUM(liquido) OVER (), 2) AS pct_liquido,\n       RANK() OVER (ORDER BY liquido DESC) AS posicao\nFROM l\nORDER BY liquido DESC\n\nFaturamento e reembolsos são agregados por região separadamente e só então subtraídos. O percentual usa o líquido do reino como denominador, e o exercício é ordenado.',
    commonErrors: [
      { solution: 'WITH l AS (SELECT st.region, SUM(s.total) AS liquido FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region) SELECT region, liquido, ROUND(100.0 * liquido / SUM(liquido) OVER (), 2) AS pct_liquido, RANK() OVER (ORDER BY liquido DESC) AS posicao FROM l ORDER BY liquido DESC', message: 'Esse é o faturamento bruto: faltou descontar os reembolsos das devoluções. Some refund por região (returns com sales e stores) e subtraia.' },
    ],
  },
  'sql-final-m5-e1': {
    skills: ['sql.fan-out', 'sql.cte-chain', 'sql.granularity'],
    hints: [
      'Produtos do catálogo e faturamento são de granularidades diferentes: um vem de products, o outro de sales.',
      'Se você juntar products com sales e contar, cada venda vira uma linha e a contagem de produtos explode. Agregue cada medida em sua própria CTE e junte pela categoria.',
      'Uma CTE com COUNT(*) de products por category, outra com SUM(s.total) por p.category, e um LEFT JOIN entre elas com COALESCE no faturamento.',
    ],
    explanation: 'WITH c AS (SELECT category, COUNT(*) AS produtos FROM products GROUP BY category),\n     f AS (SELECT p.category, SUM(s.total) AS faturamento\n           FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category)\nSELECT c.category, c.produtos, COALESCE(f.faturamento, 0) AS faturamento\nFROM c\nLEFT JOIN f ON f.category = c.category\n\nContar produtos depois de juntar com sales contaria vendas, não produtos (fan-out). Agregando cada lado antes, as duas CTEs têm uma linha por categoria e o JOIN não duplica nada.',
    commonErrors: [
      { solution: 'SELECT p.category, COUNT(*) AS produtos, SUM(s.total) AS faturamento FROM products p JOIN sales s ON s.product_id = p.product_id GROUP BY p.category', message: 'Depois do JOIN com sales, cada venda é uma linha e COUNT(*) conta vendas, não produtos do catálogo. Conte os produtos em products antes de juntar, ou numa CTE separada.' },
    ],
  },
  'sql-final-m5-e2': {
    skills: ['sql.self-join', 'sql.window-rank', 'sql.date-math'],
    hints: [
      'Você precisa comparar a primeira e a segunda compra de cada cliente. O limite de 30 dias é inclusivo.',
      'Numere as compras com ROW_NUMBER por cliente (sale_date, sale_id) e junte a CTE com ela mesma para pôr a compra 1 e a 2 na mesma linha.',
      'Com a.n = 1 e b.n = 2 no JOIN, filtre WHERE b.sale_date - a.sale_date <= 30 e conte as linhas.',
    ],
    explanation: 'WITH o AS (SELECT customer_id, sale_date,\n                  ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS n\n           FROM sales)\nSELECT COUNT(*) AS clientes\nFROM o a\nJOIN o b ON b.customer_id = a.customer_id AND a.n = 1 AND b.n = 2\nWHERE b.sale_date - a.sale_date <= 30\n\nCada par (compra 1, compra 2) aparece uma vez por cliente, então COUNT(*) conta clientes. O <= inclui quem voltou exatamente no 30º dia, e esse caso existe nos dados.',
    commonErrors: [
      { solution: 'WITH o AS (SELECT customer_id, sale_date, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS n FROM sales) SELECT COUNT(*) AS clientes FROM o a JOIN o b ON b.customer_id = a.customer_id AND a.n = 1 AND b.n = 2 WHERE b.sale_date - a.sale_date < 30', message: 'Com < 30, quem fez a segunda compra exatamente 30 dias depois fica de fora. O enunciado diz que esse caso conta: use <= 30.' },
    ],
  },
  'sql-final-m5-e3': {
    skills: ['sql.coalesce', 'sql.growth', 'sql.conditional-agg'],
    hints: [
      'Uma das lojas não vendeu em março. Dividir por zero quebra a consulta, e o enunciado quer NULL nesse caso.',
      'Use SUM(CASE WHEN ... THEN total ELSE 0 END) para março e abril. Na divisão, NULLIF(valor, 0) transforma o zero em NULL, e a conta inteira vira NULL.',
      'A variação fica ROUND(100.0 * (abril - marco) / NULLIF(marco, 0), 2), calculada sobre a CTE com marco e abril por store_id.',
    ],
    explanation: "WITH m AS (SELECT store_id,\n                  SUM(CASE WHEN sale_date >= DATE '2026-03-01' AND sale_date < DATE '2026-04-01' THEN total ELSE 0 END) AS marco,\n                  SUM(CASE WHEN sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-05-01' THEN total ELSE 0 END) AS abril\n           FROM sales GROUP BY store_id)\nSELECT store_id, marco, abril, ROUND(100.0 * (abril - marco) / NULLIF(marco, 0), 2) AS variacao_pct\nFROM m\n\nO ELSE 0 dá 0 ao mês sem vendas, e o NULLIF(marco, 0) evita o erro de divisão por zero devolvendo NULL. Trocar esse NULL por 0 seria afirmar que não houve variação, o que é falso.",
    commonErrors: [
      { solution: "WITH m AS (SELECT store_id, SUM(CASE WHEN sale_date >= DATE '2026-03-01' AND sale_date < DATE '2026-04-01' THEN total ELSE 0 END) AS marco, SUM(CASE WHEN sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-05-01' THEN total ELSE 0 END) AS abril FROM sales GROUP BY store_id) SELECT store_id, marco, abril, COALESCE(ROUND(100.0 * (abril - marco) / NULLIF(marco, 0), 2), 0) AS variacao_pct FROM m", message: 'O COALESCE transformou em 0 a variação da loja sem vendas em março. O enunciado pede NULL nesse caso: sem base, a variação não existe.' },
      { solution: "WITH m AS (SELECT store_id, SUM(CASE WHEN sale_date >= DATE '2026-03-01' AND sale_date < DATE '2026-04-01' THEN total ELSE 0 END) AS marco, SUM(CASE WHEN sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-05-01' THEN total ELSE 0 END) AS abril FROM sales GROUP BY store_id) SELECT store_id, marco, abril, ROUND(100.0 * (abril - marco) / NULLIF(abril, 0), 2) AS variacao_pct FROM m", message: 'A base da variação é março, o mês anterior. Dividir por abril dá outro número: o denominador deve ser NULLIF(marco, 0).' },
    ],
  },
  'sql-final-m5-e4': {
    skills: ['sql.share-of-total', 'sql.window-agg', 'sql.cte'],
    hints: [
      'O percentual é sobre o faturamento de todas as categorias, mesmo as que não vão aparecer no resultado.',
      'Calcule o percentual com SUM(fat) OVER () numa etapa e só depois filtre. Filtrar antes faz o OVER () enxergar apenas as categorias que sobraram.',
      'Com t (category, 100.0 * fat / SUM(fat) OVER () AS pct), filtre WHERE pct > 20 numa etapa externa e arredonde com ROUND(pct, 2).',
    ],
    explanation: 'WITH f AS (SELECT p.category, SUM(s.total) AS fat FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category),\n     t AS (SELECT category, 100.0 * fat / SUM(fat) OVER () AS pct FROM f)\nSELECT category, ROUND(pct, 2) AS pct\nFROM t\nWHERE pct > 20\n\nA window function é calculada depois do WHERE da mesma consulta. Calculando o percentual numa CTE e filtrando por fora, o denominador continua sendo o reino inteiro.',
    commonErrors: [
      { solution: 'WITH f AS (SELECT p.category, SUM(s.total) AS fat FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category) SELECT category, ROUND(100.0 * fat / SUM(fat) OVER (), 2) AS pct FROM f WHERE fat > 0.2 * (SELECT SUM(fat) FROM f)', message: 'O filtro está certo, mas o WHERE roda antes do OVER (): o denominador passou a ser só a soma das categorias grandes. Calcule o percentual numa etapa e filtre depois.' },
    ],
  },
  'sql-final-m5-e5': {
    skills: ['sql.count-distinct', 'sql.multi-join', 'sql.group-by'],
    hints: [
      'Cada devolução está em returns, o cliente está na venda (sales) e o tier em customers. Alguns clientes devolveram mais de uma vez.',
      'Junte returns, sales e customers e agrupe por tier. Para contar clientes uma vez só, use COUNT(DISTINCT ...).',
      'Use COUNT(DISTINCT s.customer_id) AS clientes e SUM(r.refund) AS reembolsado, agrupando por c.tier.',
    ],
    explanation: 'SELECT c.tier, COUNT(DISTINCT s.customer_id) AS clientes, SUM(r.refund) AS reembolsado\nFROM returns r\nJOIN sales s ON s.sale_id = r.sale_id\nJOIN customers c ON c.customer_id = s.customer_id\nGROUP BY c.tier\n\nCada linha é uma devolução, então um cliente com duas devoluções aparece duas vezes. COUNT(DISTINCT) conta clientes, enquanto o SUM do refund precisa mesmo somar todas as devoluções.',
    commonErrors: [
      { solution: 'SELECT c.tier, COUNT(*) AS clientes, SUM(r.refund) AS reembolsado FROM returns r JOIN sales s ON s.sale_id = r.sale_id JOIN customers c ON c.customer_id = s.customer_id GROUP BY c.tier', message: 'COUNT(*) conta devoluções, e há clientes que devolveram mais de uma vez. Use COUNT(DISTINCT s.customer_id) para contar cada cliente uma vez.' },
    ],
  },
} satisfies AidMap
