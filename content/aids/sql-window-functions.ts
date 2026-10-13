import type { AidMap } from '../types.ts'

export default {
  'sql-window-functions-m1-e1': {
    skills: ['sql.window-rank', 'sql.window-partition'],
    hints: [
      'Cada venda continua sendo uma linha no resultado. O que muda é que cada uma ganha um número contado só entre as vendas do mesmo vendedor.',
      'ROW_NUMBER() OVER (...) numera linhas sem agrupar. Dentro do OVER, PARTITION BY reinicia a contagem para cada grupo e ORDER BY define a sequência.',
      'Use ROW_NUMBER() OVER (PARTITION BY seller_id ORDER BY sale_date) AS numero junto com sale_id, direto de sales.',
    ],
    explanation: 'SELECT sale_id, ROW_NUMBER() OVER (PARTITION BY seller_id ORDER BY sale_date) AS numero\nFROM sales\n\nO PARTITION BY seller_id faz a numeração recomeçar em 1 para cada vendedor, e o ORDER BY sale_date garante que 1 seja a venda mais antiga. Sem o PARTITION BY, a numeração seria única para o reino inteiro.',
    commonErrors: [
      { solution: 'SELECT sale_id, ROW_NUMBER() OVER (ORDER BY sale_date) AS numero FROM sales', message: 'Sem PARTITION BY, a numeração corre pelo reino inteiro, sem recomeçar por vendedor. Adicione PARTITION BY seller_id dentro do OVER.' },
    ],
  },
  'sql-window-functions-m1-e2': {
    skills: ['sql.window-rank', 'sql.window-partition', 'sql.ties'],
    hints: [
      'O ranking é por loja e pelo valor total da venda. Repare no detalhe sobre vendas empatadas.',
      'Funções de ranking diferem nos empates: ROW_NUMBER sempre dá números diferentes, RANK repete a posição para empatados e pula a seguinte.',
      'Use RANK() OVER (PARTITION BY store_id ORDER BY total DESC) AS posicao, mostrando sale_id.',
    ],
    explanation: 'SELECT sale_id, RANK() OVER (PARTITION BY store_id ORDER BY total DESC) AS posicao\nFROM sales\n\nRANK dá a mesma posição para vendas com o mesmo total dentro da loja, como o enunciado pede. ROW_NUMBER desempataria de forma arbitrária, e há lojas com vendas de mesmo valor.',
    commonErrors: [
      { solution: 'SELECT sale_id, ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY total DESC) AS posicao FROM sales', message: 'ROW_NUMBER nunca repete números, então vendas empatadas recebem posições diferentes. Para empates dividirem a posição, use RANK.' },
      { solution: 'SELECT sale_id, RANK() OVER (PARTITION BY store_id ORDER BY total) AS posicao FROM sales', message: 'Sem DESC, a posição 1 fica com a menor venda. O ranking pedido vai da maior para a menor: use ORDER BY total DESC.' },
    ],
  },
  'sql-window-functions-m1-e3': {
    skills: ['sql.window-rank', 'sql.window-partition', 'sql.ties'],
    hints: [
      'É a mesma numeração da crônica dos vendedores, só que agora o grupo é o cliente. E existe um critério de desempate explícito.',
      'ROW_NUMBER com PARTITION BY customer_id numera as compras de cada cliente. O ORDER BY do OVER pode ter mais de uma coluna.',
      'Use ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS numero_compra.',
    ],
    explanation: 'SELECT sale_id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS numero_compra\nFROM sales\n\nO sale_id no ORDER BY desempata compras feitas no mesmo dia, deixando a numeração determinística. O PARTITION BY customer_id recomeça a contagem para cada cliente.',
    commonErrors: [
      { solution: 'SELECT sale_id, ROW_NUMBER() OVER (ORDER BY sale_date, sale_id) AS numero_compra FROM sales', message: 'Sem PARTITION BY customer_id, as compras são numeradas no reino inteiro. A numeração precisa recomeçar em 1 para cada cliente.' },
    ],
  },
  'sql-window-functions-m1-e4': {
    skills: ['sql.window-rank', 'sql.window-partition', 'sql.ties'],
    hints: [
      'Tudo está em products. A posição é pelo unit_price, dentro de cada category, com o mais caro em primeiro.',
      'DENSE_RANK funciona como RANK, mas não deixa buracos depois de empates: dois produtos em 1º fazem o próximo ser 2º.',
      'Use DENSE_RANK() OVER (PARTITION BY category ORDER BY unit_price DESC) AS posicao, junto com product_id e category.',
    ],
    explanation: 'SELECT product_id, category, DENSE_RANK() OVER (PARTITION BY category ORDER BY unit_price DESC) AS posicao\nFROM products\n\nDENSE_RANK repete a posição em empates e não pula a seguinte, exatamente o pedido. O DESC coloca o produto mais caro na posição 1.',
    commonErrors: [
      { solution: 'SELECT product_id, category, DENSE_RANK() OVER (PARTITION BY category ORDER BY unit_price) AS posicao FROM products', message: 'Sem DESC, o produto mais barato fica em 1º. O enunciado define 1 como o mais caro: use ORDER BY unit_price DESC.' },
    ],
  },
  'sql-window-functions-m1-e5': {
    skills: ['sql.window-rank', 'sql.cte', 'sql.top-n-group'],
    hints: [
      'Você quer uma linha por vendedor, mas com colunas da venda inteira (sale_id e sale_date), não só a menor data.',
      'Numere as vendas de cada vendedor com ROW_NUMBER numa CTE e, fora dela, fique só com a linha número 1. Não dá para filtrar uma window function no WHERE da mesma consulta.',
      'WITH r AS (SELECT seller_id, sale_id, sale_date, ROW_NUMBER() OVER (PARTITION BY seller_id ORDER BY sale_date, sale_id) AS rn FROM sales) e depois WHERE rn = 1.',
    ],
    explanation: 'WITH r AS (SELECT seller_id, sale_id, sale_date,\n                  ROW_NUMBER() OVER (PARTITION BY seller_id ORDER BY sale_date, sale_id) AS rn\n           FROM sales)\nSELECT seller_id, sale_id, sale_date\nFROM r\nWHERE rn = 1\n\nA window function é calculada depois do WHERE, por isso o filtro rn = 1 precisa ficar numa etapa externa. O PARTITION BY seller_id garante uma estreia por vendedor.',
    commonErrors: [
      { solution: 'WITH r AS (SELECT seller_id, sale_id, sale_date, ROW_NUMBER() OVER (ORDER BY sale_date, sale_id) AS rn FROM sales) SELECT seller_id, sale_id, sale_date FROM r WHERE rn = 1', message: 'Sem PARTITION BY seller_id, só existe uma linha número 1 no reino inteiro. Particione por vendedor para ter a primeira venda de cada um.' },
    ],
  },
  'sql-window-functions-m2-e1': {
    skills: ['sql.window-rank', 'sql.window-partition', 'sql.cte'],
    hints: [
      'O ranking é pelo faturamento de cada produto, que ainda precisa ser calculado somando as vendas. A categoria vem de products.',
      'Primeiro agregue o faturamento por produto numa CTE (com a category). Depois aplique RANK particionado pela categoria.',
      'Com f contendo product_id, category e fat, use RANK() OVER (PARTITION BY category ORDER BY fat DESC) AS posicao.',
    ],
    explanation: 'WITH f AS (SELECT s.product_id, p.category, SUM(s.total) AS fat\n           FROM sales s JOIN products p ON p.product_id = s.product_id\n           GROUP BY s.product_id, p.category)\nSELECT product_id, RANK() OVER (PARTITION BY category ORDER BY fat DESC) AS posicao\nFROM f\n\nO GROUP BY reduz as vendas a uma linha por produto, e só então a window function ranqueia esses totais dentro de cada categoria.',
    commonErrors: [
      { solution: 'WITH f AS (SELECT s.product_id, p.category, SUM(s.total) AS fat FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY s.product_id, p.category) SELECT product_id, RANK() OVER (ORDER BY fat DESC) AS posicao FROM f', message: 'Sem PARTITION BY category, o ranking é geral entre todos os produtos. Cada categoria precisa do seu próprio pódio.' },
    ],
  },
  'sql-window-functions-m2-e2': {
    skills: ['sql.window-agg', 'sql.window-partition'],
    hints: [
      'Cada produto continua numa linha própria. Ao lado do preço dele, entra um valor calculado sobre toda a sua categoria.',
      'Funções de agregação como AVG podem virar window functions com OVER: calculam sobre um grupo sem colapsar as linhas.',
      'Use AVG(unit_price) OVER (PARTITION BY category) AS media_categoria, sem GROUP BY.',
    ],
    explanation: 'SELECT product_id, unit_price, AVG(unit_price) OVER (PARTITION BY category) AS media_categoria\nFROM products\n\nCom OVER, o AVG é calculado para cada categoria e repetido em todas as linhas dela, mantendo os produtos individuais. Um GROUP BY devolveria só uma linha por categoria.',
    commonErrors: [
      { solution: 'SELECT product_id, unit_price, AVG(unit_price) OVER () AS media_categoria FROM products', message: 'OVER () vazio calcula a média de todos os produtos. Para a média da categoria, use PARTITION BY category dentro do OVER.' },
    ],
  },
  'sql-window-functions-m2-e3': {
    skills: ['sql.window-agg', 'sql.window-partition', 'sql.expressions'],
    hints: [
      'Duas colunas novas dependem do maior preço da categoria de cada produto, sem perder as linhas individuais.',
      'MAX(unit_price) OVER (PARTITION BY category) devolve o maior preço da categoria em cada linha. Uma window function pode participar de uma expressão aritmética.',
      'A diferença é quanto o produto custa a menos: o maior preço menos unit_price, ou seja, MAX(unit_price) OVER (PARTITION BY category) - unit_price.',
    ],
    explanation: 'SELECT product_id, unit_price,\n       MAX(unit_price) OVER (PARTITION BY category) AS max_categoria,\n       MAX(unit_price) OVER (PARTITION BY category) - unit_price AS diferenca\nFROM products\n\nO MAX em janela repete o teto da categoria em cada linha, e a subtração mostra a distância até ele. A ordem da subtração importa: o produto mais caro fica com 0 e os demais com valores positivos.',
    commonErrors: [
      { solution: 'SELECT product_id, unit_price, MAX(unit_price) OVER (PARTITION BY category) AS max_categoria, unit_price - MAX(unit_price) OVER (PARTITION BY category) AS diferenca FROM products', message: 'A subtração está invertida e gera valores negativos. Quanto o produto custa a menos é o maior preço menos o preço do produto.' },
    ],
  },
  'sql-window-functions-m2-e4': {
    skills: ['sql.share-of-total', 'sql.window-agg', 'sql.window-partition'],
    hints: [
      'O denominador não é o reino inteiro: é o faturamento da categoria do produto.',
      'Agregue o faturamento por produto numa CTE e, depois, use SUM(...) OVER (PARTITION BY category) para ter o total da categoria em cada linha.',
      'A coluna fica ROUND(100.0 * faturamento / SUM(faturamento) OVER (PARTITION BY category), 2).',
    ],
    explanation: 'WITH f AS (SELECT s.product_id, p.category, SUM(s.total) AS faturamento\n           FROM sales s JOIN products p ON p.product_id = s.product_id\n           GROUP BY s.product_id, p.category)\nSELECT product_id, faturamento,\n       ROUND(100.0 * faturamento / SUM(faturamento) OVER (PARTITION BY category), 2) AS pct_categoria\nFROM f\n\nO SUM em janela particionado por categoria coloca o total da categoria ao lado de cada produto, sem precisar de outra CTE e JOIN. Sem o PARTITION BY, o denominador seria o reino inteiro.',
    commonErrors: [
      { solution: 'WITH f AS (SELECT s.product_id, p.category, SUM(s.total) AS faturamento FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY s.product_id, p.category) SELECT product_id, faturamento, ROUND(100.0 * faturamento / SUM(faturamento) OVER (), 2) AS pct_categoria FROM f', message: 'OVER () soma o faturamento de todos os produtos, então você calculou o peso no reino. O peso pedido é dentro da categoria: use PARTITION BY category.' },
    ],
  },
  'sql-window-functions-m2-e5': {
    skills: ['sql.top-n-group', 'sql.window-rank', 'sql.cte-chain'],
    hints: [
      'São 2 produtos por categoria, não 2 no total. Cada categoria precisa do seu próprio corte.',
      'Encadeie etapas: faturamento por produto, ranking dentro da categoria e, por fim, um filtro pela posição.',
      'Na segunda CTE, RANK() OVER (PARTITION BY category ORDER BY faturamento DESC) AS rk, e no SELECT final WHERE rk <= 2.',
    ],
    explanation: 'WITH f AS (SELECT p.category, s.product_id, SUM(s.total) AS faturamento\n           FROM sales s JOIN products p ON p.product_id = s.product_id\n           GROUP BY p.category, s.product_id),\n     r AS (SELECT *, RANK() OVER (PARTITION BY category ORDER BY faturamento DESC) AS rk FROM f)\nSELECT category, product_id, faturamento\nFROM r\nWHERE rk <= 2\n\nO top N por grupo é feito ranqueando dentro de cada partição e filtrando a posição numa etapa externa. Um ORDER BY com LIMIT 2 cortaria o reino inteiro, não cada categoria.',
    commonErrors: [
      { solution: 'SELECT p.category, s.product_id, SUM(s.total) AS faturamento FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category, s.product_id ORDER BY faturamento DESC LIMIT 2', message: 'LIMIT 2 devolve os 2 maiores do reino inteiro. Para 2 por categoria, ranqueie com PARTITION BY category e filtre a posição.' },
    ],
  },
  'sql-window-functions-m3-e1': {
    skills: ['sql.window-frame', 'sql.window-partition', 'sql.ties'],
    hints: [
      'O acumulado é por loja e segue a ordem das vendas. Repare que há um critério de desempate para vendas do mesmo dia.',
      'SUM(total) OVER (PARTITION BY ... ORDER BY ...) gera um total acumulado. Com empate no ORDER BY, a moldura padrão soma de uma vez todas as linhas empatadas.',
      'Use SUM(total) OVER (PARTITION BY store_id ORDER BY sale_date, sale_id) AS acumulado.',
    ],
    explanation: 'SELECT sale_id, SUM(total) OVER (PARTITION BY store_id ORDER BY sale_date, sale_id) AS acumulado\nFROM sales\n\nCom ORDER BY dentro do OVER, o SUM vira um acumulado até a linha atual. A moldura padrão (RANGE) trata linhas com o mesmo valor de ORDER BY como uma só, então sem o sale_id duas vendas da mesma loja no mesmo dia mostrariam o mesmo acumulado.',
    commonErrors: [
      { solution: 'SELECT sale_id, SUM(total) OVER (PARTITION BY store_id ORDER BY sale_date) AS acumulado FROM sales', message: 'Ordenando só por sale_date, vendas da mesma loja no mesmo dia viram pares na moldura padrão e recebem o mesmo acumulado. Inclua sale_id no ORDER BY como desempate.' },
      { solution: 'SELECT sale_id, SUM(total) OVER (ORDER BY sale_date, sale_id) AS acumulado FROM sales', message: 'Sem PARTITION BY store_id, o acumulado soma as vendas de todas as lojas. Cada loja tem o seu próprio cofre.' },
    ],
  },
  'sql-window-functions-m3-e2': {
    skills: ['sql.window-frame', 'sql.date-trunc', 'sql.cte'],
    hints: [
      'Primeiro o faturamento de cada mês, depois a soma corrida desses meses.',
      'Agregue por mês numa CTE e aplique SUM(faturamento) OVER (ORDER BY mes). O ORDER BY dentro do OVER é o que transforma a soma em acumulado.',
      "Com WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento ... GROUP BY 1), selecione mes, faturamento e SUM(faturamento) OVER (ORDER BY mes).",
    ],
    explanation: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1)\nSELECT mes, faturamento, SUM(faturamento) OVER (ORDER BY mes) AS acumulado\nFROM m\n\nO texto 'YYYY-MM' ordena cronologicamente, e o ORDER BY no OVER faz cada linha somar todos os meses até ela. Sem o ORDER BY, cada linha receberia o total do semestre.",
    commonErrors: [
      { solution: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1) SELECT mes, faturamento, SUM(faturamento) OVER () AS acumulado FROM m", message: 'Sem ORDER BY no OVER, o SUM considera todos os meses e repete o total do semestre em cada linha. O ORDER BY mes é que torna a soma acumulada.' },
    ],
  },
  'sql-window-functions-m3-e3': {
    skills: ['sql.window-frame', 'sql.window-partition'],
    hints: [
      'O cofre agora é do cliente: o acumulado recomeça para cada customer_id, seguindo a ordem das compras.',
      'Um SUM em janela com PARTITION BY e ORDER BY dá o acumulado por grupo. Use o desempate indicado para compras no mesmo dia.',
      'Use SUM(total) OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS gasto_acumulado.',
    ],
    explanation: 'SELECT sale_id, SUM(total) OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS gasto_acumulado\nFROM sales\n\nO PARTITION BY customer_id separa os cofres e o ORDER BY com sale_id garante que duas compras do mesmo dia somem uma de cada vez, incluindo a compra atual.',
    commonErrors: [
      { solution: 'SELECT sale_id, SUM(total) OVER (PARTITION BY customer_id ORDER BY sale_date) AS gasto_acumulado FROM sales', message: 'Sem sale_id no ORDER BY, as duas compras do mesmo cliente no mesmo dia recebem o mesmo acumulado, porque a moldura padrão junta linhas empatadas. Adicione o desempate.' },
      { solution: 'SELECT sale_id, SUM(total) OVER (PARTITION BY customer_id) AS gasto_acumulado FROM sales', message: 'Sem ORDER BY, cada venda mostra o gasto total do cliente no semestre, não o acumulado até aquela compra. Ordene por sale_date e sale_id dentro do OVER.' },
    ],
  },
  'sql-window-functions-m3-e4': {
    skills: ['sql.moving-average', 'sql.window-frame', 'sql.cte'],
    hints: [
      'A média móvel olha uma janela de 3 meses que anda junto com a linha atual: o mês e os dois anteriores.',
      'Depois de agregar por mês, use AVG em janela com uma moldura explícita em linhas: ROWS BETWEEN n PRECEDING AND CURRENT ROW.',
      'A coluna fica ROUND(AVG(faturamento) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2).',
    ],
    explanation: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1)\nSELECT mes, faturamento,\n       ROUND(AVG(faturamento) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_movel\nFROM m\n\nA moldura ROWS BETWEEN 2 PRECEDING AND CURRENT ROW limita a média a 3 linhas. Sem ela, a moldura padrão vai do início até o mês atual e vira uma média acumulada. Nos primeiros meses a janela usa só os meses que existem.",
    commonErrors: [
      { solution: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1) SELECT mes, faturamento, ROUND(AVG(faturamento) OVER (ORDER BY mes), 2) AS media_movel FROM m", message: 'Sem moldura explícita, o AVG vai do primeiro mês até o atual: é uma média acumulada, não móvel. Limite a janela com ROWS BETWEEN 2 PRECEDING AND CURRENT ROW.' },
    ],
  },
  'sql-window-functions-m3-e5': {
    skills: ['sql.window-frame', 'sql.cte', 'sql.aggregate'],
    hints: [
      'Primeiro você precisa do acumulado de cada loja venda a venda. Só depois dá para achar onde ele passou de 2000.',
      'Calcule o acumulado por loja numa CTE e, fora dela, filtre as linhas acima de 2000 e pegue a menor data de cada loja.',
      'Com a CTE contendo store_id, sale_date e SUM(total) OVER (PARTITION BY store_id ORDER BY sale_date, sale_id), use WHERE acumulado > 2000 e MIN(sale_date) agrupado por store_id.',
    ],
    explanation: 'WITH a AS (SELECT store_id, sale_date,\n                  SUM(total) OVER (PARTITION BY store_id ORDER BY sale_date, sale_id) AS acumulado\n           FROM sales)\nSELECT store_id, MIN(sale_date) AS data_marco\nFROM a\nWHERE acumulado > 2000\nGROUP BY store_id\n\nComo o acumulado só cresce, a primeira venda acima de 2000 é a de menor data entre as que passaram do marco. O filtro precisa ficar fora da CTE, porque a window function é calculada depois do WHERE.',
    commonErrors: [
      { solution: 'WITH a AS (SELECT store_id, sale_date, SUM(total) OVER (ORDER BY sale_date, sale_id) AS acumulado FROM sales) SELECT store_id, MIN(sale_date) AS data_marco FROM a WHERE acumulado > 2000 GROUP BY store_id', message: 'Sem PARTITION BY store_id, o acumulado soma as vendas de todas as lojas e passa de 2000 cedo demais. Cada loja precisa do próprio acumulado.' },
    ],
  },
  'sql-window-functions-m4-e1': {
    skills: ['sql.lag-lead', 'sql.cte', 'sql.date-trunc'],
    hints: [
      'Cada linha de mês precisa trazer um valor de outra linha: a do mês imediatamente anterior.',
      'LAG(coluna) OVER (ORDER BY ...) devolve o valor da linha anterior na ordem indicada, e NULL quando não existe anterior.',
      'Depois de agregar por mês numa CTE, use LAG(faturamento) OVER (ORDER BY mes) AS mes_anterior.',
    ],
    explanation: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1)\nSELECT mes, faturamento, LAG(faturamento) OVER (ORDER BY mes) AS mes_anterior\nFROM m\n\nLAG olha uma linha para trás na ordem do OVER. No primeiro mês não há linha anterior, e o LAG devolve NULL naturalmente.",
    commonErrors: [
      { solution: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1) SELECT mes, faturamento, LEAD(faturamento) OVER (ORDER BY mes) AS mes_anterior FROM m", message: 'LEAD olha para a frente e traz o mês seguinte. Para o mês anterior, use LAG.' },
    ],
  },
  'sql-window-functions-m4-e2': {
    skills: ['sql.lag-lead', 'sql.date-math', 'sql.window-partition'],
    hints: [
      'A comparação é sempre com a venda anterior do mesmo vendedor, não com a venda anterior do reino.',
      'LAG(sale_date) com PARTITION BY seller_id traz a data da venda anterior do vendedor. Data menos data dá os dias em PostgreSQL.',
      'A coluna fica sale_date - LAG(sale_date) OVER (PARTITION BY seller_id ORDER BY sale_date).',
    ],
    explanation: 'SELECT sale_id, sale_date - LAG(sale_date) OVER (PARTITION BY seller_id ORDER BY sale_date) AS dias_desde_anterior\nFROM sales\n\nO PARTITION BY isola a sequência de cada vendedor, então a primeira venda de cada um não tem anterior e fica NULL. A subtração de datas devolve o intervalo em dias.',
    commonErrors: [
      { solution: 'SELECT sale_id, sale_date - LAG(sale_date) OVER (ORDER BY sale_date) AS dias_desde_anterior FROM sales', message: 'Sem PARTITION BY seller_id, o LAG pega a venda anterior de qualquer vendedor. O intervalo pedido é entre vendas do mesmo vendedor.' },
    ],
  },
  'sql-window-functions-m4-e3': {
    skills: ['sql.lag-lead', 'sql.cte'],
    hints: [
      'Agora o valor a buscar está na linha seguinte, a do próximo mês.',
      'LEAD é o espelho do LAG: devolve o valor da próxima linha na ordem do OVER e NULL na última.',
      'Depois de agregar por mês numa CTE, use LEAD(faturamento) OVER (ORDER BY mes) AS proximo_mes.',
    ],
    explanation: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1)\nSELECT mes, faturamento, LEAD(faturamento) OVER (ORDER BY mes) AS proximo_mes\nFROM m\n\nLEAD olha uma linha à frente. No último mês não existe próximo, e o resultado é NULL.",
    commonErrors: [
      { solution: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1) SELECT mes, faturamento, LAG(faturamento) OVER (ORDER BY mes) AS proximo_mes FROM m", message: 'LAG olha para trás e traz o mês anterior. Para o mês seguinte, use LEAD.' },
    ],
  },
  'sql-window-functions-m4-e4': {
    skills: ['sql.growth', 'sql.lag-lead', 'sql.cast'],
    hints: [
      'A variação compara o mês atual com o anterior, e a base da porcentagem é o mês anterior.',
      'Use LAG(faturamento) OVER (ORDER BY mes) para trazer o mês anterior e monte a fórmula 100 * (atual - anterior) / anterior.',
      'A coluna fica ROUND(100.0 * (faturamento - LAG(faturamento) OVER (ORDER BY mes)) / LAG(faturamento) OVER (ORDER BY mes), 2). No primeiro mês, o NULL do LAG propaga sozinho.',
    ],
    explanation: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1)\nSELECT mes, faturamento,\n       ROUND(100.0 * (faturamento - LAG(faturamento) OVER (ORDER BY mes)) / LAG(faturamento) OVER (ORDER BY mes), 2) AS variacao_pct\nFROM m\n\nO crescimento é medido em relação ao mês anterior, por isso ele é o denominador. Qualquer conta com NULL dá NULL, então o primeiro mês fica NULL sem tratamento extra.",
    commonErrors: [
      { solution: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1) SELECT mes, faturamento, ROUND(100.0 * (faturamento - LAG(faturamento) OVER (ORDER BY mes)) / faturamento, 2) AS variacao_pct FROM m", message: 'Você dividiu pelo mês atual. A variação percentual usa o mês anterior como base: o denominador deve ser o valor do LAG.' },
    ],
  },
  'sql-window-functions-m4-e5': {
    skills: ['sql.lag-lead', 'sql.date-math', 'sql.cte'],
    hints: [
      'Para cada compra, calcule a distância até a compra anterior do mesmo cliente. Depois escolha a maior distância de cada um.',
      'LAG(sale_date) particionado por customer_id dá a compra anterior. Numa CTE, guarde a diferença em dias e, fora dela, agregue com MAX.',
      'Na CTE: sale_date - LAG(sale_date) OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS dias. Fora: MAX(dias) com WHERE dias IS NOT NULL, agrupando por customer_id.',
    ],
    explanation: 'WITH g AS (SELECT customer_id,\n                  sale_date - LAG(sale_date) OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS dias\n           FROM sales)\nSELECT customer_id, MAX(dias) AS maior_intervalo\nFROM g\nWHERE dias IS NOT NULL\nGROUP BY customer_id\n\nA primeira compra de cada cliente tem dias NULL. Filtrar esses NULLs remove quem só comprou uma vez, que não teria intervalo nenhum. O PARTITION BY impede medir a distância entre compras de clientes diferentes.',
    commonErrors: [
      { solution: 'WITH g AS (SELECT customer_id, sale_date - LAG(sale_date) OVER (ORDER BY sale_date, sale_id) AS dias FROM sales) SELECT customer_id, MAX(dias) AS maior_intervalo FROM g WHERE dias IS NOT NULL GROUP BY customer_id', message: 'Sem PARTITION BY customer_id, o LAG pega a compra anterior de qualquer cliente. O intervalo precisa ser entre compras consecutivas do mesmo cliente.' },
      { solution: 'WITH g AS (SELECT customer_id, sale_date - LAG(sale_date) OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS dias FROM sales) SELECT customer_id, MAX(dias) AS maior_intervalo FROM g GROUP BY customer_id', message: 'Sem filtrar dias IS NOT NULL, o cliente com uma única compra aparece com maior_intervalo NULL. O enunciado pede só clientes com pelo menos 2 compras.' },
    ],
  },
  'sql-window-functions-m5-e1': {
    skills: ['sql.window-rank', 'sql.window-partition', 'sql.cte'],
    hints: [
      'A corrida é disputada mês a mês: a posição compara as lojas dentro do mesmo mês.',
      'Agregue o faturamento por loja e mês numa CTE e aplique RANK particionado pelo mês.',
      'Com a CTE agrupada por store_id e mes, use RANK() OVER (PARTITION BY mes ORDER BY faturamento DESC) AS posicao.',
    ],
    explanation: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2)\nSELECT store_id, mes, faturamento, RANK() OVER (PARTITION BY mes ORDER BY faturamento DESC) AS posicao\nFROM m\n\nA partição define quem compete com quem: particionar por mes compara as lojas dentro de cada mês. Particionar por store_id compararia os meses de uma mesma loja.",
    commonErrors: [
      { solution: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2) SELECT store_id, mes, faturamento, RANK() OVER (PARTITION BY store_id ORDER BY faturamento DESC) AS posicao FROM m", message: 'Particionando por store_id, você ranqueou os meses de cada loja. A posição pedida compara as lojas dentro de cada mês: particione por mes.' },
    ],
  },
  'sql-window-functions-m5-e2': {
    skills: ['sql.share-of-total', 'sql.window-agg', 'sql.window-partition'],
    hints: [
      'O denominador é o faturamento do reino naquele mês, ou seja, a soma de todas as lojas no mesmo mês.',
      'Depois de agregar por loja e mês, SUM(faturamento) OVER (PARTITION BY mes) coloca o total do mês em cada linha.',
      'A coluna fica ROUND(100.0 * faturamento / SUM(faturamento) OVER (PARTITION BY mes), 2).',
    ],
    explanation: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2)\nSELECT store_id, mes, ROUND(100.0 * faturamento / SUM(faturamento) OVER (PARTITION BY mes), 2) AS pct_do_mes\nFROM m\n\nO SUM em janela por mês soma todas as lojas daquele mês sem colapsar as linhas. Os percentuais de um mesmo mês somam 100.",
    commonErrors: [
      { solution: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2) SELECT store_id, mes, ROUND(100.0 * faturamento / SUM(faturamento) OVER (PARTITION BY store_id), 2) AS pct_do_mes FROM m", message: 'Particionando por store_id, o denominador é o semestre da própria loja. O pedido é a fatia do reino no mês: particione por mes.' },
    ],
  },
  'sql-window-functions-m5-e3': {
    skills: ['sql.top-n-group', 'sql.window-rank', 'sql.share-of-total'],
    hints: [
      'Junta duas coisas da corrida: quem ficou em 1º em cada mês e qual fatia do mês essa loja teve.',
      'Numa CTE, calcule para cada loja e mês a posição (RANK por mes) e o percentual do mês (SUM em janela por mes). Filtre a posição 1 numa etapa externa.',
      'Em r, use RANK() OVER (PARTITION BY mes ORDER BY faturamento DESC) AS posicao e 100.0 * faturamento / SUM(faturamento) OVER (PARTITION BY mes) AS pct. Fora, WHERE posicao = 1.',
    ],
    explanation: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2),\n     r AS (SELECT mes, store_id,\n                  RANK() OVER (PARTITION BY mes ORDER BY faturamento DESC) AS posicao,\n                  100.0 * faturamento / SUM(faturamento) OVER (PARTITION BY mes) AS pct\n           FROM m)\nSELECT mes, store_id, ROUND(pct, 2) AS pct_do_mes\nFROM r\nWHERE posicao = 1\n\nO percentual precisa ser calculado antes do filtro: se você filtrar a líder primeiro, o SUM em janela só enxergaria ela e daria 100%.",
    commonErrors: [
      { solution: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2), r AS (SELECT mes, store_id, RANK() OVER (PARTITION BY mes ORDER BY faturamento DESC) AS posicao, 100.0 * faturamento / SUM(faturamento) OVER () AS pct FROM m) SELECT mes, store_id, ROUND(pct, 2) AS pct_do_mes FROM r WHERE posicao = 1", message: 'OVER () soma o faturamento do semestre inteiro. O peso pedido é dentro do mês: o denominador precisa de PARTITION BY mes.' },
    ],
  },
  'sql-window-functions-m5-e4': {
    skills: ['sql.window-rank', 'sql.cte-chain', 'sql.group-by'],
    hints: [
      'Primeiro descubra quem liderou cada mês. Depois conte, por loja, quantas lideranças ela acumulou.',
      'Encadeie: faturamento por loja e mês, RANK particionado por mês e, no fim, filtro pela posição 1 com GROUP BY store_id.',
      'Em r, RANK() OVER (PARTITION BY mes ORDER BY faturamento DESC) AS posicao. No final, COUNT(*) AS meses_na_lideranca com WHERE posicao = 1 GROUP BY store_id.',
    ],
    explanation: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2),\n     r AS (SELECT store_id, RANK() OVER (PARTITION BY mes ORDER BY faturamento DESC) AS posicao FROM m)\nSELECT store_id, COUNT(*) AS meses_na_lideranca\nFROM r\nWHERE posicao = 1\nGROUP BY store_id\n\nO ranking dentro de cada mês marca as líderes, e o GROUP BY conta quantas vezes cada loja foi 1ª. Lojas que nunca lideraram não aparecem, porque nenhuma linha delas passa no filtro.",
    commonErrors: [
      { solution: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2), r AS (SELECT store_id, RANK() OVER (PARTITION BY store_id ORDER BY faturamento DESC) AS posicao FROM m) SELECT store_id, COUNT(*) AS meses_na_lideranca FROM r WHERE posicao = 1 GROUP BY store_id", message: 'Particionando por store_id, cada loja tem a sua melhor posição 1, o seu melhor mês. A liderança é entre lojas dentro do mesmo mês: particione por mes.' },
    ],
  },
  'sql-window-functions-m5-e5': {
    skills: ['sql.window-frame', 'sql.window-agg', 'sql.cte-chain'],
    hints: [
      'Para cada loja você precisa de dois números lado a lado em cada mês: o acumulado até ali e o total do semestre.',
      'Use duas window functions sobre o faturamento mensal: uma com ORDER BY mes (acumulado) e outra só com PARTITION BY store_id (total da loja). Depois filtre e pegue o menor mês.',
      'Na CTE: SUM(faturamento) OVER (PARTITION BY store_id ORDER BY mes) AS acumulado e SUM(faturamento) OVER (PARTITION BY store_id) AS total_loja. Fora: WHERE acumulado >= 0.5 * total_loja e MIN(mes).',
    ],
    explanation: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2),\n     a AS (SELECT store_id, mes,\n                  SUM(faturamento) OVER (PARTITION BY store_id ORDER BY mes) AS acumulado,\n                  SUM(faturamento) OVER (PARTITION BY store_id) AS total_loja\n           FROM m)\nSELECT store_id, MIN(mes) AS mes_metade\nFROM a\nWHERE acumulado >= 0.5 * total_loja\nGROUP BY store_id\n\nO mesmo SUM vira acumulado com ORDER BY e total da partição sem ele. Como o acumulado só cresce, o primeiro mês que atinge a metade é o menor mês que passa no filtro.",
    commonErrors: [
      { solution: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2), a AS (SELECT store_id, mes, faturamento, SUM(faturamento) OVER (PARTITION BY store_id) AS total_loja FROM m) SELECT store_id, MIN(mes) AS mes_metade FROM a WHERE faturamento >= 0.5 * total_loja GROUP BY store_id", message: 'Você comparou o faturamento de um único mês com a metade do semestre. O critério é o acumulado mês a mês: some com ORDER BY mes dentro do OVER.' },
    ],
  },
  'sql-window-functions-m6-e1': {
    skills: ['sql.window-rank', 'sql.ties', 'sql.cte'],
    hints: [
      'O detalhe decisivo é o comportamento nos empates: dividem a posição e a seguinte não pula números.',
      'Das funções de ranking, só DENSE_RANK repete a posição em empates sem deixar buracos. RANK pula e ROW_NUMBER nunca repete.',
      'Conte as compras por cliente numa CTE e use DENSE_RANK() OVER (ORDER BY compras DESC) AS posicao.',
    ],
    explanation: 'WITH c AS (SELECT customer_id, COUNT(*) AS compras FROM sales GROUP BY customer_id)\nSELECT customer_id, compras, DENSE_RANK() OVER (ORDER BY compras DESC) AS posicao\nFROM c\n\nVários clientes têm o mesmo número de compras. Com RANK, depois de um empate a posição seguinte pularia números. DENSE_RANK mantém a sequência contínua.',
    commonErrors: [
      { solution: 'WITH c AS (SELECT customer_id, COUNT(*) AS compras FROM sales GROUP BY customer_id) SELECT customer_id, compras, RANK() OVER (ORDER BY compras DESC) AS posicao FROM c', message: 'RANK repete a posição nos empates, mas pula números depois deles. O enunciado pede que a posição seguinte não pule: use DENSE_RANK.' },
      { solution: 'WITH c AS (SELECT customer_id, COUNT(*) AS compras FROM sales GROUP BY customer_id) SELECT customer_id, compras, ROW_NUMBER() OVER (ORDER BY compras DESC) AS posicao FROM c', message: 'ROW_NUMBER dá posições diferentes para clientes empatados. Quem tem o mesmo número de compras deve dividir a posição.' },
    ],
  },
  'sql-window-functions-m6-e2': {
    skills: ['sql.window-frame', 'sql.cte', 'sql.dates'],
    hints: [
      'Só aparecem vendas de junho, mas o acumulado precisa contar desde janeiro.',
      'O WHERE roda antes das window functions. Se você filtrar junho na mesma consulta, o acumulado só enxerga junho. Calcule o acumulado numa CTE e filtre depois.',
      "Na CTE, SUM(total) OVER (PARTITION BY store_id ORDER BY sale_date, sale_id) AS acumulado_no_ano. Fora, WHERE sale_date >= DATE '2026-06-01' AND sale_date < DATE '2026-07-01'.",
    ],
    explanation: "WITH a AS (SELECT sale_id, sale_date,\n                  SUM(total) OVER (PARTITION BY store_id ORDER BY sale_date, sale_id) AS acumulado_no_ano\n           FROM sales)\nSELECT sale_id, acumulado_no_ano\nFROM a\nWHERE sale_date >= DATE '2026-06-01' AND sale_date < DATE '2026-07-01'\n\nA ordem lógica do SQL aplica o WHERE antes do OVER. Calculando o acumulado sobre todas as vendas numa CTE e filtrando só depois, as vendas de janeiro a maio continuam somando.",
    commonErrors: [
      { solution: "SELECT sale_id, SUM(total) OVER (PARTITION BY store_id ORDER BY sale_date, sale_id) AS acumulado_no_ano FROM sales WHERE sale_date >= DATE '2026-06-01' AND sale_date < DATE '2026-07-01'", message: 'O WHERE é aplicado antes da window function, então o acumulado começa do zero em junho. Calcule o acumulado numa CTE com todas as vendas e filtre junho por fora.' },
    ],
  },
  'sql-window-functions-m6-e3': {
    skills: ['sql.window-frame', 'sql.window-partition'],
    hints: [
      'Toda venda do vendedor deve mostrar o mesmo número: o total da venda mais recente dele no semestre.',
      'LAST_VALUE com ORDER BY usa por padrão uma moldura que termina na linha atual, então a "última" linha vira a própria venda. É preciso ampliar a moldura.',
      'Use LAST_VALUE(total) OVER (PARTITION BY seller_id ORDER BY sale_date ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING).',
    ],
    explanation: 'SELECT sale_id,\n       LAST_VALUE(total) OVER (PARTITION BY seller_id ORDER BY sale_date\n                               ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS ultima_venda_vendedor\nFROM sales\n\nA moldura padrão vai do início até a linha atual, e com ela o LAST_VALUE devolveria o total da própria venda. Estendendo até UNBOUNDED FOLLOWING, todas as linhas enxergam a última venda do vendedor.',
    commonErrors: [
      { solution: 'SELECT sale_id, LAST_VALUE(total) OVER (PARTITION BY seller_id ORDER BY sale_date) AS ultima_venda_vendedor FROM sales', message: 'Com a moldura padrão, a janela termina na linha atual e o LAST_VALUE devolve o total da própria venda. Estenda a moldura até UNBOUNDED FOLLOWING.' },
    ],
  },
  'sql-window-functions-m6-e4': {
    skills: ['sql.lag-lead', 'sql.date-math', 'sql.left-join'],
    hints: [
      'O mês anterior é o do calendário, não a linha anterior da loja. Uma loja que pulou um mês precisa mostrar 0 para ele.',
      'LAG pega a linha anterior que existe, e pula meses sem venda. Para comparar com o mês de calendário, junte a tabela mensal com ela mesma deslocando um mês.',
      "Agregue por loja e date_trunc('month', sale_date)::date numa CTE m e faça m a LEFT JOIN m b ON b.store_id = a.store_id AND b.m = (a.m - interval '1 month')::date, com COALESCE(b.faturamento, 0).",
    ],
    explanation: "WITH m AS (SELECT store_id, date_trunc('month', sale_date)::date AS m, SUM(total) AS faturamento FROM sales GROUP BY 1, 2)\nSELECT a.store_id, to_char(a.m, 'YYYY-MM') AS mes, a.faturamento, COALESCE(b.faturamento, 0) AS mes_anterior\nFROM m a\nLEFT JOIN m b ON b.store_id = a.store_id AND b.m = (a.m - interval '1 month')::date\nWHERE a.m >= DATE '2026-02-01'\n\nUma loja não vendeu em um dos meses, e o LAG trataria o mês anterior existente como se fosse o imediatamente anterior. O self-join pela data menos um mês acha exatamente o mês de calendário, e o LEFT JOIN com COALESCE dá 0 quando ele não existe.",
    commonErrors: [
      { solution: "WITH m AS (SELECT store_id, date_trunc('month', sale_date)::date AS m, SUM(total) AS faturamento FROM sales GROUP BY 1, 2), l AS (SELECT store_id, m, faturamento, COALESCE(LAG(faturamento) OVER (PARTITION BY store_id ORDER BY m), 0) AS mes_anterior FROM m) SELECT store_id, to_char(m, 'YYYY-MM') AS mes, faturamento, mes_anterior FROM l WHERE m >= DATE '2026-02-01'", message: 'O LAG pega a linha anterior da loja, que pode ser de dois meses antes quando a loja pulou um mês. O mês anterior do calendário exige comparar datas: junte a tabela mensal com ela mesma, deslocando um mês.' },
    ],
  },
  'sql-window-functions-m6-e5': {
    skills: ['sql.dedup', 'sql.window-rank', 'sql.ties'],
    hints: [
      'Uma linha por cliente, com a compra mais recente. Há um cliente com duas compras no mesmo dia, e a regra de desempate está no enunciado.',
      'ROW_NUMBER com PARTITION BY customer_id e um ORDER BY decrescente deixa a compra mais recente com o número 1. Inclua o desempate no ORDER BY.',
      'Use ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date DESC, sale_id DESC) AS rn numa CTE e filtre rn = 1 por fora.',
    ],
    explanation: 'WITH r AS (SELECT customer_id, sale_id, total,\n                  ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date DESC, sale_id DESC) AS rn\n           FROM sales)\nSELECT customer_id, sale_id, total\nFROM r\nWHERE rn = 1\n\nROW_NUMBER garante exatamente uma linha por cliente, e o sale_id DESC resolve o empate de data como o enunciado manda. Juntar com MAX(sale_date) traria duas linhas para o cliente que comprou duas vezes no último dia.',
    commonErrors: [
      { solution: 'SELECT s.customer_id, s.sale_id, s.total FROM sales s JOIN (SELECT customer_id, MAX(sale_date) AS d FROM sales GROUP BY customer_id) u ON u.customer_id = s.customer_id AND u.d = s.sale_date', message: 'Comparar com MAX(sale_date) traz duas linhas para o cliente que fez duas compras no último dia. Use ROW_NUMBER com o desempate por sale_id DESC para ficar com uma só.' },
    ],
  },
} satisfies AidMap
