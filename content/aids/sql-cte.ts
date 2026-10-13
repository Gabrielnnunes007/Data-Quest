import type { AidMap } from '../types.ts'

export default {
  'sql-cte-m1-e1': {
    skills: ['sql.cte', 'sql.scalar-subquery', 'sql.group-by'],
    hints: [
      'A comparação não é com a média das vendas, e sim com a média do faturamento de cada vendedor. Primeiro você precisa do total de cada um.',
      'Uma CTE (WITH nome AS (...)) guarda o faturamento por vendedor numa etapa nomeada, que depois pode ser lida duas vezes: para listar e para calcular a média.',
      'Comece com WITH f AS (SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id) e filtre com WHERE faturamento > (SELECT AVG(faturamento) FROM f).',
    ],
    explanation: 'WITH f AS (SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id)\nSELECT seller_id, faturamento\nFROM f\nWHERE faturamento > (SELECT AVG(faturamento) FROM f)\n\nA CTE f tem uma linha por vendedor, então AVG(faturamento) sobre ela é a média entre vendedores. A armadilha é comparar com AVG(total) de sales, que é o ticket médio de uma venda, uma régua muito mais baixa.',
    commonErrors: [
      { solution: 'SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id HAVING SUM(total) > (SELECT AVG(total) FROM sales)', message: 'AVG(total) de sales é a média de uma venda, não a média do faturamento por vendedor. Calcule primeiro o total de cada vendedor (numa CTE) e tire a média desses totais.' },
    ],
  },
  'sql-cte-m1-e2': {
    skills: ['sql.cte', 'sql.scalar-subquery', 'sql.group-by'],
    hints: [
      'É o mesmo raciocínio do exercício dos vendedores, trocando o vendedor pelo cliente. A média é entre clientes, não entre vendas.',
      'Monte uma CTE com o gasto total por customer_id e use uma subquery escalar sobre essa mesma CTE para obter a média.',
      'WITH g AS (SELECT customer_id, SUM(total) AS gasto FROM sales GROUP BY customer_id) e depois um WHERE gasto > (SELECT AVG(gasto) FROM g).',
    ],
    explanation: 'WITH g AS (SELECT customer_id, SUM(total) AS gasto FROM sales GROUP BY customer_id)\nSELECT customer_id, gasto\nFROM g\nWHERE gasto > (SELECT AVG(gasto) FROM g)\n\nComo a CTE parte de sales, só entram clientes que compraram, exatamente o grupo pedido. A média é calculada sobre os gastos por cliente, não sobre as vendas individuais.',
    commonErrors: [
      { solution: 'SELECT customer_id, SUM(total) AS gasto FROM sales GROUP BY customer_id HAVING SUM(total) > (SELECT AVG(total) FROM sales)', message: 'Você comparou o gasto de cada cliente com o valor médio de uma venda. A régua certa é a média dos gastos totais por cliente, calculada sobre a etapa agregada.' },
    ],
  },
  'sql-cte-m1-e3': {
    skills: ['sql.cte', 'sql.scalar-subquery', 'sql.aggregate'],
    hints: [
      'Aqui a medida é frequência: quantas linhas de sales cada product_id tem, e não quanto faturou.',
      'Conte as vendas por produto numa CTE com COUNT(*) e compare cada contagem com a média dessas contagens.',
      'WITH v AS (SELECT product_id, COUNT(*) AS vendas FROM sales GROUP BY product_id) e filtre com vendas estritamente maior que (SELECT AVG(vendas) FROM v).',
    ],
    explanation: 'WITH v AS (SELECT product_id, COUNT(*) AS vendas FROM sales GROUP BY product_id)\nSELECT product_id, vendas\nFROM v\nWHERE vendas > (SELECT AVG(vendas) FROM v)\n\nA CTE produz uma contagem por produto vendido, e a subquery escalar tira a média dessas contagens. "Acima da média" é estritamente maior: produtos exatamente na média ficam de fora.',
    commonErrors: [
      { solution: 'WITH v AS (SELECT product_id, COUNT(*) AS vendas FROM sales GROUP BY product_id) SELECT product_id, vendas FROM v WHERE vendas >= (SELECT AVG(vendas) FROM v)', message: 'Com >= entram os produtos que vendem exatamente a média. O enunciado pede acima da média, ou seja, comparação estrita com >.' },
    ],
  },
  'sql-cte-m1-e4': {
    skills: ['sql.cte-chain', 'sql.inner-join', 'sql.cast'],
    hints: [
      'O nome do vendedor está em sellers, mas o faturamento vem de sales. E a diferença precisa da média disponível em cada linha.',
      'CTEs encadeadas ajudam: uma etapa com o faturamento por vendedor, outra com a média (uma linha só), e depois JOIN com sellers e CROSS JOIN com a média.',
      'Algo como WITH f AS (... GROUP BY seller_id), m AS (SELECT AVG(faturamento) AS media FROM f) e, no final, ROUND(f.faturamento - m.media, 2) com WHERE f.faturamento > m.media.',
    ],
    explanation: 'WITH f AS (SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id),\n     m AS (SELECT AVG(faturamento) AS media FROM f)\nSELECT se.name, f.faturamento, ROUND(f.faturamento - m.media, 2) AS diferenca\nFROM f\nJOIN sellers se ON se.seller_id = f.seller_id\nCROSS JOIN m\nWHERE f.faturamento > m.media\n\nA CTE m tem uma única linha, então o CROSS JOIN apenas cola a média em cada vendedor sem multiplicar linhas. Assim a média pode ser usada tanto no filtro quanto no cálculo da diferença.',
    commonErrors: [
      { solution: 'WITH f AS (SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id), m AS (SELECT AVG(total) AS media FROM sales) SELECT se.name, f.faturamento, ROUND(f.faturamento - m.media, 2) AS diferenca FROM f JOIN sellers se ON se.seller_id = f.seller_id CROSS JOIN m WHERE f.faturamento > m.media', message: 'A CTE m calcula a média das vendas (AVG(total) de sales), não a média do faturamento entre vendedores. Tire a média a partir da CTE f, que tem uma linha por vendedor.' },
    ],
  },
  'sql-cte-m1-e5': {
    skills: ['sql.cte-chain', 'sql.inner-join', 'sql.group-by'],
    hints: [
      'O tier mora em customers, mas o critério (gasto acima da média) vem de sales. Primeiro descubra quem são esses clientes, depois conte por nível.',
      'Encadeie etapas: uma CTE com o gasto por cliente, outra com só os clientes acima da média, e no final um JOIN com customers e GROUP BY tier.',
      'WITH g AS (... GROUP BY customer_id), acima AS (SELECT customer_id FROM g WHERE gasto > (SELECT AVG(gasto) FROM g)) e então JOIN customers c ON c.customer_id = acima.customer_id agrupando por c.tier.',
    ],
    explanation: 'WITH g AS (SELECT customer_id, SUM(total) AS gasto FROM sales GROUP BY customer_id),\n     acima AS (SELECT customer_id FROM g WHERE gasto > (SELECT AVG(gasto) FROM g))\nSELECT c.tier, COUNT(*) AS clientes\nFROM acima a\nJOIN customers c ON c.customer_id = a.customer_id\nGROUP BY c.tier\n\nCada etapa resolve um pedaço: gasto por cliente, filtro pela média e só então a contagem por tier. O INNER JOIN a partir de acima garante que níveis sem cliente acima da média não apareçam.',
    commonErrors: [
      { solution: 'SELECT tier, COUNT(*) AS clientes FROM customers GROUP BY tier', message: 'Essa contagem inclui todos os clientes cadastrados de cada tier. Falta a etapa que filtra só quem gastou acima da média entre os clientes que compraram.' },
    ],
  },
  'sql-cte-m2-e1': {
    skills: ['sql.date-trunc', 'sql.group-by', 'sql.order-by'],
    hints: [
      'Cada venda tem uma data completa em sale_date. Para somar por mês, todas as datas de um mesmo mês precisam virar o mesmo valor.',
      'A função to_char(data, \'YYYY-MM\') transforma a data num texto com ano e mês, que serve de chave para o GROUP BY.',
      "Agrupe por to_char(sale_date, 'YYYY-MM'), some total e ordene pelo mês. Como o texto começa pelo ano, a ordem alfabética já é cronológica.",
    ],
    explanation: "SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento\nFROM sales\nGROUP BY 1\nORDER BY 1\n\nO formato 'YYYY-MM' agrupa todas as vendas do mesmo mês e, por começar pelo ano, ordena cronologicamente. O exercício é ordenado, então o ORDER BY faz parte da resposta.",
    commonErrors: [
      { solution: "SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1 ORDER BY 2 DESC", message: 'Você ordenou pelo faturamento. O tesoureiro quer acompanhar mês a mês, então a ordem deve ser cronológica, pelo mês.' },
    ],
  },
  'sql-cte-m2-e2': {
    skills: ['sql.cte', 'sql.date-trunc', 'sql.aggregate'],
    hints: [
      'Um cliente só é novo no mês da sua primeira compra. Contar clientes distintos por mês misturaria novos e recorrentes.',
      'Numa CTE, encontre a data da primeira compra de cada cliente com MIN(sale_date). Depois agrupe essas datas por mês.',
      "WITH primeira AS (SELECT customer_id, MIN(sale_date) AS d FROM sales GROUP BY customer_id) e então to_char(d, 'YYYY-MM') com COUNT(*) agrupado pelo mês.",
    ],
    explanation: "WITH primeira AS (SELECT customer_id, MIN(sale_date) AS d FROM sales GROUP BY customer_id)\nSELECT to_char(d, 'YYYY-MM') AS mes, COUNT(*) AS novos_clientes\nFROM primeira\nGROUP BY 1\n\nA CTE reduz cada cliente a uma linha com a data da estreia, então cada cliente é contado uma única vez, no mês em que chegou. Contar clientes distintos por mês de venda contaria também quem já tinha comprado antes.",
    commonErrors: [
      { solution: "SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(DISTINCT customer_id) AS novos_clientes FROM sales GROUP BY 1", message: 'Isso conta os clientes ativos em cada mês, inclusive quem já tinha comprado antes. Para novos clientes, encontre primeiro a data da primeira compra de cada um (MIN) e só então agrupe por mês.' },
    ],
  },
  'sql-cte-m2-e3': {
    skills: ['sql.date-trunc', 'sql.aggregate', 'sql.cast'],
    hints: [
      'São duas medidas por mês, ambas calculadas sobre as vendas daquele mês: quantas foram e quanto valeu cada uma em média.',
      "Agrupe por to_char(sale_date, 'YYYY-MM'). O número de vendas é um COUNT(*) e o ticket médio é a média do valor da venda.",
      'O ticket médio é ROUND(AVG(total), 2): a média do valor total de cada venda, não do preço unitário.',
    ],
    explanation: "SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) AS numero_vendas, ROUND(AVG(total), 2) AS ticket_medio\nFROM sales\nGROUP BY 1\n\nTicket médio é o valor médio de uma venda, ou seja, a média de total. Usar unit_price daria o preço médio de um item, ignorando a quantidade comprada.",
    commonErrors: [
      { solution: "SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) AS numero_vendas, ROUND(AVG(unit_price), 2) AS ticket_medio FROM sales GROUP BY 1", message: 'AVG(unit_price) é o preço médio de um item, não o ticket médio. Ticket médio é o valor médio de cada venda, que está na coluna total.' },
    ],
  },
  'sql-cte-m2-e4': {
    skills: ['sql.cte', 'sql.scalar-subquery', 'sql.date-trunc'],
    hints: [
      'Primeiro você precisa do faturamento de cada mês. Só depois dá para escolher o maior.',
      'Guarde o faturamento mensal numa CTE e filtre o mês cujo faturamento é igual ao MAX dessa mesma CTE.',
      "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1) e depois WHERE faturamento = (SELECT MAX(faturamento) FROM m).",
    ],
    explanation: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1)\nSELECT mes, faturamento\nFROM m\nWHERE faturamento = (SELECT MAX(faturamento) FROM m)\n\nComparar com o MAX da própria CTE devolve o mês de pico e, se houvesse empate, todos os meses empatados.",
    commonErrors: [
      { solution: "SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1 ORDER BY 2 LIMIT 1", message: 'ORDER BY sem DESC ordena do menor para o maior, então você pegou o mês mais fraco. O pedido é o mês de maior faturamento.' },
    ],
  },
  'sql-cte-m2-e5': {
    skills: ['sql.cte-chain', 'sql.left-join', 'sql.coalesce'],
    hints: [
      'O reembolso fica em returns, mas o mês que manda é o da venda (sale_date), não o da devolução. E nem todo mês precisa ter devoluções.',
      'Faça duas CTEs agregadas por mês, uma de faturamento e outra de reembolsos (returns ligada a sales por sale_id), e junte-as com LEFT JOIN pelo mês.',
      "Na CTE de reembolsos, use to_char(s.sale_date, 'YYYY-MM') depois de JOIN sales s ON s.sale_id = r.sale_id. No final, COALESCE(d.reembolsos, 0) evita NULL no líquido.",
    ],
    explanation: "WITH f AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1),\n     d AS (SELECT to_char(s.sale_date, 'YYYY-MM') AS mes, SUM(r.refund) AS reembolsos\n           FROM returns r JOIN sales s ON s.sale_id = r.sale_id GROUP BY 1)\nSELECT f.mes, f.faturamento, COALESCE(d.reembolsos, 0) AS reembolsos,\n       f.faturamento - COALESCE(d.reembolsos, 0) AS liquido\nFROM f\nLEFT JOIN d ON d.mes = f.mes\n\nAgregar cada lado em sua própria CTE antes de juntar evita que as devoluções multipliquem o faturamento. O LEFT JOIN com COALESCE mantém meses sem devolução com reembolso 0, e o mês considerado é o da venda.",
    commonErrors: [
      { solution: "WITH f AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1), d AS (SELECT to_char(returned_on, 'YYYY-MM') AS mes, SUM(refund) AS reembolsos FROM returns GROUP BY 1) SELECT f.mes, f.faturamento, COALESCE(d.reembolsos, 0) AS reembolsos, f.faturamento - COALESCE(d.reembolsos, 0) AS liquido FROM f LEFT JOIN d ON d.mes = f.mes", message: 'Você agrupou os reembolsos pelo mês da devolução (returned_on). O enunciado pede o mês da venda: ligue returns a sales pelo sale_id e use sale_date.' },
    ],
  },
  'sql-cte-m3-e1': {
    skills: ['sql.share-of-total', 'sql.cte', 'sql.inner-join'],
    hints: [
      'A região está em stores, e o faturamento em sales. O percentual é o faturamento da região dividido pelo faturamento de todo o reino.',
      'Numa CTE, some o faturamento por região (JOIN sales com stores). Depois divida cada linha pela soma de toda a CTE, obtida com uma subquery escalar.',
      'Com WITH r AS (SELECT st.region, SUM(s.total) AS fat ... GROUP BY st.region), calcule 100.0 * fat / (SELECT SUM(fat) FROM r).',
    ],
    explanation: 'WITH r AS (SELECT st.region, SUM(s.total) AS fat FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region)\nSELECT region, 100.0 * fat / (SELECT SUM(fat) FROM r) AS percentual\nFROM r\n\nO denominador é a soma de todas as regiões, ou seja, o faturamento total do reino. Multiplicar por 100 coloca o resultado na escala de 0 a 100 pedida.',
    commonErrors: [
      { solution: 'WITH r AS (SELECT st.region, SUM(s.total) AS fat FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region) SELECT region, fat / (SELECT SUM(fat) FROM r) AS percentual FROM r', message: 'Essa divisão dá a fração entre 0 e 1. O enunciado pede o percentual de 0 a 100: multiplique por 100.' },
    ],
  },
  'sql-cte-m3-e2': {
    skills: ['sql.share-of-total', 'sql.cte', 'sql.inner-join'],
    hints: [
      'A category vem de products, e o faturamento é a soma de total em sales. O peso é calculado sobre o faturamento, não sobre o número de vendas.',
      'Mesmo molde das regiões: CTE com o faturamento por categoria e divisão pelo total da própria CTE.',
      'WITH c AS (SELECT p.category, SUM(s.total) AS fat FROM sales s JOIN products p ON ... GROUP BY p.category) e então 100.0 * fat / (SELECT SUM(fat) FROM c).',
    ],
    explanation: 'WITH c AS (SELECT p.category, SUM(s.total) AS fat FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category)\nSELECT category, 100.0 * fat / (SELECT SUM(fat) FROM c) AS percentual\nFROM c\n\nA participação no faturamento compara somas de total. Contar vendas mediria a participação em quantidade de pedidos, que é outra métrica.',
    commonErrors: [
      { solution: 'SELECT p.category, 100.0 * COUNT(*) / (SELECT COUNT(*) FROM sales) AS percentual FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category', message: 'Você calculou a fatia do número de vendas. O pedido é a fatia do faturamento: some total por categoria e divida pelo total do reino.' },
    ],
  },
  'sql-cte-m3-e3': {
    skills: ['sql.share-of-total', 'sql.cte', 'sql.cast'],
    hints: [
      'Não precisa de outra tabela: store_id já está em sales. O que importa é a ordem entre multiplicar por 100 e arredondar.',
      'Calcule o faturamento por loja numa CTE, divida pela soma da CTE e arredonde só no final, depois de multiplicar por 100.',
      'A expressão fica ROUND(100.0 * fat / (SELECT SUM(fat) FROM l), 2), com l sendo a CTE agrupada por store_id.',
    ],
    explanation: 'WITH l AS (SELECT store_id, SUM(total) AS fat FROM sales GROUP BY store_id)\nSELECT store_id, ROUND(100.0 * fat / (SELECT SUM(fat) FROM l), 2) AS percentual\nFROM l\n\nO ROUND precisa envolver a conta inteira, já na escala de 0 a 100. Arredondar a fração antes de multiplicar por 100 perde precisão: sobram só valores múltiplos de 1, como 17.00.',
    commonErrors: [
      { solution: 'WITH l AS (SELECT store_id, SUM(total) AS fat FROM sales GROUP BY store_id) SELECT store_id, ROUND(fat / (SELECT SUM(fat) FROM l), 2) * 100 AS percentual FROM l', message: 'Você arredondou a fração (0 a 1) a 2 casas e só depois multiplicou por 100, perdendo as casas decimais do percentual. Multiplique por 100 antes do ROUND.' },
    ],
  },
  'sql-cte-m3-e4': {
    skills: ['sql.share-of-total', 'sql.cast', 'sql.cte'],
    hints: [
      'A medida agora é quantity, a quantidade de itens de cada venda, e não o valor em dinheiro (total).',
      'Some quantity por categoria numa CTE (sales com products) e divida pela soma de toda a CTE. Use 100.0 para garantir uma conta com casas decimais.',
      'Use 100.0 (com casa decimal) no começo da conta: ROUND(100.0 * itens / (SELECT SUM(itens) FROM c), 2).',
    ],
    explanation: 'WITH c AS (SELECT p.category, SUM(s.quantity) AS itens FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category)\nSELECT category, ROUND(100.0 * itens / (SELECT SUM(itens) FROM c), 2) AS percentual_itens\nFROM c\n\nA medida é a soma de quantity, não de total: uma categoria pode ter muitos itens baratos e pouco faturamento. O 100.0 garante a conta em numeric, sem divisão inteira.',
    commonErrors: [
      { solution: 'WITH c AS (SELECT p.category, SUM(s.total) AS itens FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category) SELECT category, ROUND(100.0 * itens / (SELECT SUM(itens) FROM c), 2) AS percentual_itens FROM c', message: 'Você somou total, que é faturamento. Aqui a medida é a quantidade de itens: some quantity por categoria e divida pela soma de quantity do reino.' },
    ],
  },
  'sql-cte-m3-e5': {
    skills: ['sql.cte-chain', 'sql.share-of-total', 'sql.granularity'],
    hints: [
      'O denominador muda: não é o faturamento do reino, é o faturamento da loja onde o vendedor vendeu.',
      'Encadeie duas CTEs: uma com o faturamento por seller_id e store_id, outra com o faturamento por loja. Depois junte as duas pelo store_id.',
      'Com v (por vendedor e loja) e l (SELECT store_id, SUM(fat) AS fat_loja FROM v GROUP BY store_id), calcule ROUND(100.0 * v.fat / l.fat_loja, 2) após JOIN l ON l.store_id = v.store_id.',
    ],
    explanation: 'WITH v AS (SELECT seller_id, store_id, SUM(total) AS fat FROM sales GROUP BY seller_id, store_id),\n     l AS (SELECT store_id, SUM(fat) AS fat_loja FROM v GROUP BY store_id)\nSELECT v.seller_id, v.store_id, ROUND(100.0 * v.fat / l.fat_loja, 2) AS pct_na_loja\nFROM v\nJOIN l ON l.store_id = v.store_id\n\nCada vendedor é comparado com o total da própria loja, que vem da segunda CTE. Dividir pelo total do reino responderia outra pergunta: o peso do vendedor no reino inteiro.',
    commonErrors: [
      { solution: 'SELECT seller_id, store_id, ROUND(100.0 * SUM(total) / (SELECT SUM(total) FROM sales), 2) AS pct_na_loja FROM sales GROUP BY seller_id, store_id', message: 'Você dividiu pelo faturamento do reino inteiro. O peso pedido é dentro da loja: o denominador deve ser o faturamento da loja do vendedor.' },
    ],
  },
  'sql-cte-m4-e1': {
    skills: ['sql.date-math', 'sql.aggregate', 'sql.group-by'],
    hints: [
      'Tudo sai de sales, agrupando por cliente. A recência depende da compra mais recente de cada um.',
      'Agrupe por customer_id e use COUNT(*), SUM(total) e MAX(sale_date). Em PostgreSQL, data menos data dá o número de dias.',
      "Os dias sem comprar ficam DATE '2026-06-30' - MAX(sale_date). Cuidado para não usar a primeira compra.",
    ],
    explanation: "SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto,\n       DATE '2026-06-30' - MAX(sale_date) AS dias_sem_comprar\nFROM sales\nGROUP BY customer_id\n\nA recência conta a partir da última compra, por isso MAX(sale_date). Subtrair duas datas em PostgreSQL devolve um inteiro de dias.",
    commonErrors: [
      { solution: "SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto, DATE '2026-06-30' - MIN(sale_date) AS dias_sem_comprar FROM sales GROUP BY customer_id", message: 'MIN(sale_date) é a primeira compra. Os dias sem comprar contam a partir da última compra, então use MAX(sale_date).' },
    ],
  },
  'sql-cte-m4-e2': {
    skills: ['sql.case', 'sql.cte', 'sql.group-by'],
    hints: [
      'A classificação depende de dois números por cliente: gasto total e número de compras. Calcule-os antes de classificar.',
      'Monte uma CTE com compras e gasto por cliente e aplique um CASE WHEN. O CASE para no primeiro WHEN verdadeiro, então a ordem das regras importa.',
      "Teste primeiro gasto >= 2500 (Campeão), depois compras >= 6 (Fiel) e deixe 'Ocasional' no ELSE.",
    ],
    explanation: "WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto FROM sales GROUP BY customer_id)\nSELECT customer_id,\n       CASE WHEN gasto >= 2500 THEN 'Campeão'\n            WHEN compras >= 6 THEN 'Fiel'\n            ELSE 'Ocasional' END AS segmento\nFROM base\n\nComo o CASE devolve o primeiro WHEN verdadeiro, testar Campeão antes de Fiel já garante que Fiel seja só quem não é Campeão. Inverter a ordem rotularia Campeões com 6 ou mais compras como Fiéis.",
    commonErrors: [
      { solution: "WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto FROM sales GROUP BY customer_id) SELECT customer_id, CASE WHEN compras >= 6 THEN 'Fiel' WHEN gasto >= 2500 THEN 'Campeão' ELSE 'Ocasional' END AS segmento FROM base", message: 'O CASE para no primeiro WHEN verdadeiro. Testando compras antes de gasto, Campeões com 6 ou mais compras viram Fiéis. Coloque a regra de Campeão primeiro.' },
    ],
  },
  'sql-cte-m4-e3': {
    skills: ['sql.cte-chain', 'sql.case', 'sql.group-by'],
    hints: [
      'Agora o resultado é por segmento, não por cliente. Você precisa primeiro rotular cada cliente e só depois agrupar pelos rótulos.',
      'Encadeie CTEs: base (compras e gasto por cliente), seg (base com a coluna segmento via CASE) e um GROUP BY segmento no final.',
      'No passo final, COUNT(*) conta clientes e ROUND(AVG(gasto), 2) dá o gasto médio, pois cada linha de seg é um cliente.',
    ],
    explanation: "WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto FROM sales GROUP BY customer_id),\n     seg AS (SELECT customer_id, gasto,\n                    CASE WHEN gasto >= 2500 THEN 'Campeão' WHEN compras >= 6 THEN 'Fiel' ELSE 'Ocasional' END AS segmento\n             FROM base)\nSELECT segmento, COUNT(*) AS clientes, ROUND(AVG(gasto), 2) AS gasto_medio\nFROM seg\nGROUP BY segmento\n\nComo seg tem uma linha por cliente, AVG(gasto) é a média por cliente. A ordem do CASE continua decisiva: Campeão precisa ser testado antes de Fiel.",
    commonErrors: [
      { solution: "WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto FROM sales GROUP BY customer_id), seg AS (SELECT customer_id, gasto, CASE WHEN compras >= 6 THEN 'Fiel' WHEN gasto >= 2500 THEN 'Campeão' ELSE 'Ocasional' END AS segmento FROM base) SELECT segmento, COUNT(*) AS clientes, ROUND(AVG(gasto), 2) AS gasto_medio FROM seg GROUP BY segmento", message: 'A ordem do CASE está invertida: quem tem 6 ou mais compras vira Fiel mesmo tendo gastado 2500 ou mais. Teste a regra de Campeão primeiro.' },
    ],
  },
  'sql-cte-m4-e4': {
    skills: ['sql.cte-chain', 'sql.date-math', 'sql.inner-join'],
    hints: [
      'Três critérios combinados: não ser Campeão (gasto abaixo de 2500), ter pelo menos 6 compras e estar há mais de 20 dias sem comprar. O nome vem de customers.',
      'Monte uma CTE base com compras, gasto e dias sem comprar por cliente, filtre os Fiéis numa segunda etapa e junte com customers.',
      "Na base, use DATE '2026-06-30' - MAX(sale_date). Os Fiéis são WHERE gasto < 2500 AND compras >= 6, e no final filtre dias_sem_comprar > 20.",
    ],
    explanation: "WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto,\n                     DATE '2026-06-30' - MAX(sale_date) AS dias_sem_comprar\n              FROM sales GROUP BY customer_id),\n     fieis AS (SELECT * FROM base WHERE gasto < 2500 AND compras >= 6)\nSELECT c.name, f.dias_sem_comprar\nFROM fieis f\nJOIN customers c ON c.customer_id = f.customer_id\nWHERE f.dias_sem_comprar > 20\n\nFiel não é só quem tem 6 ou mais compras: é quem tem isso sem ser Campeão, daí o gasto < 2500. O filtro de recência é estrito, mais de 20 dias.",
    commonErrors: [
      { solution: "WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto, DATE '2026-06-30' - MAX(sale_date) AS dias_sem_comprar FROM sales GROUP BY customer_id), fieis AS (SELECT * FROM base WHERE compras >= 6) SELECT c.name, f.dias_sem_comprar FROM fieis f JOIN customers c ON c.customer_id = f.customer_id WHERE f.dias_sem_comprar > 20", message: 'Faltou excluir os Campeões. Fiel é quem tem pelo menos 6 compras e gasto abaixo de 2500; sem esse filtro, Campeões entram no alerta.' },
    ],
  },
  'sql-cte-m4-e5': {
    skills: ['sql.cte-chain', 'sql.share-of-total', 'sql.case'],
    hints: [
      'O peso do segmento é medido em faturamento: quanto do total do reino veio dos clientes de cada segmento.',
      'Encadeie: gasto e compras por cliente, segmento via CASE, soma do gasto por segmento e, por fim, divisão pela soma de todos os segmentos.',
      'Com tot AS (SELECT segmento, SUM(gasto) AS fat FROM seg GROUP BY segmento), calcule ROUND(100.0 * fat / (SELECT SUM(fat) FROM tot), 2).',
    ],
    explanation: "WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto FROM sales GROUP BY customer_id),\n     seg AS (SELECT gasto, CASE WHEN gasto >= 2500 THEN 'Campeão' WHEN compras >= 6 THEN 'Fiel' ELSE 'Ocasional' END AS segmento FROM base),\n     tot AS (SELECT segmento, SUM(gasto) AS fat FROM seg GROUP BY segmento)\nSELECT segmento, ROUND(100.0 * fat / (SELECT SUM(fat) FROM tot), 2) AS pct_faturamento\nFROM tot\n\nCada etapa sobe um nível de agregação: venda, cliente, segmento. A soma de tot é o faturamento do reino, e o percentual é sobre dinheiro, não sobre número de clientes.",
    commonErrors: [
      { solution: "WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto FROM sales GROUP BY customer_id), seg AS (SELECT CASE WHEN gasto >= 2500 THEN 'Campeão' WHEN compras >= 6 THEN 'Fiel' ELSE 'Ocasional' END AS segmento FROM base) SELECT segmento, ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM seg), 2) AS pct_faturamento FROM seg GROUP BY segmento", message: 'Você calculou a fatia de clientes de cada segmento. O pedido é a fatia do faturamento: some o gasto dos clientes de cada segmento e divida pelo total.' },
    ],
  },
  'sql-cte-m5-e1': {
    skills: ['sql.cast', 'sql.cte', 'sql.share-of-total'],
    hints: [
      'As vendas estão em sales e as devoluções em returns. Cada contagem é um número inteiro.',
      'Conte cada tabela numa CTE e divida uma contagem pela outra. Cuidado: em PostgreSQL, inteiro dividido por inteiro trunca o resultado.',
      'Multiplique por 100.0 antes de dividir: 100.0 * d.devolvidas / v.vendas, juntando as duas CTEs de uma linha cada.',
    ],
    explanation: 'WITH v AS (SELECT COUNT(*) AS vendas FROM sales),\n     d AS (SELECT COUNT(*) AS devolvidas FROM returns)\nSELECT 100.0 * d.devolvidas / v.vendas AS pct_devolvidas\nFROM v, d\n\nCOUNT devolve inteiros, e a divisão inteira jogaria fora as casas decimais (ou zeraria o resultado). O 100.0 no início converte a conta para numeric.',
    commonErrors: [
      { solution: 'WITH v AS (SELECT COUNT(*) AS vendas FROM sales), d AS (SELECT COUNT(*) AS devolvidas FROM returns) SELECT 100 * d.devolvidas / v.vendas AS pct_devolvidas FROM v, d', message: 'Todos os números são inteiros, então a divisão é inteira e as casas decimais somem. Use 100.0 para forçar a conta em numeric.' },
      { solution: 'WITH v AS (SELECT COUNT(*) AS vendas FROM sales), d AS (SELECT COUNT(*) AS devolvidas FROM returns) SELECT d.devolvidas / v.vendas * 100 AS pct_devolvidas FROM v, d', message: 'devolvidas / vendas entre inteiros dá 0, e 0 vezes 100 continua 0. Converta para numeric antes de dividir, por exemplo começando com 100.0 *.' },
    ],
  },
  'sql-cte-m5-e2': {
    skills: ['sql.fan-out', 'sql.cte-chain', 'sql.granularity'],
    hints: [
      'Vendedores e vendas são duas listas diferentes da mesma loja. Juntá-las linha a linha cria combinações demais.',
      'Agregue cada lado separadamente (vendedores por loja em sellers, faturamento por loja em sales) em CTEs e só depois junte pelo store_id.',
      'Com v (COUNT(*) de sellers por store_id) e f (SUM(total) de sales por store_id), faça v JOIN f ON f.store_id = v.store_id.',
    ],
    explanation: 'WITH v AS (SELECT store_id, COUNT(*) AS vendedores FROM sellers GROUP BY store_id),\n     f AS (SELECT store_id, SUM(total) AS faturamento FROM sales GROUP BY store_id)\nSELECT v.store_id, v.vendedores, f.faturamento\nFROM v\nJOIN f ON f.store_id = v.store_id\n\nSe você juntar sellers e sales pela loja antes de agregar, cada venda se repete uma vez por vendedor da loja e o SUM(total) fica multiplicado. Agregando antes, cada CTE tem uma linha por loja e o JOIN não duplica nada.',
    commonErrors: [
      { solution: 'SELECT se.store_id, COUNT(DISTINCT se.seller_id) AS vendedores, SUM(s.total) AS faturamento FROM sellers se JOIN sales s ON s.store_id = se.store_id GROUP BY se.store_id', message: 'O JOIN pela loja repete cada venda uma vez para cada vendedor da loja, e o SUM(total) fica inflado (fan-out). O DISTINCT salvou a contagem, mas não a soma. Agregue cada tabela antes de juntar.' },
    ],
  },
  'sql-cte-m5-e3': {
    skills: ['sql.left-join', 'sql.coalesce', 'sql.null-logic'],
    hints: [
      'O universo é a tabela customers inteira, não só quem aparece em sales. Quem nunca comprou também conta.',
      'Calcule o gasto por cliente numa CTE e faça LEFT JOIN a partir de customers. AVG ignora NULL, então quem não comprou precisa virar 0.',
      'No SELECT final, use ROUND(AVG(COALESCE(g.gasto, 0)), 2) com FROM customers c LEFT JOIN g ON g.customer_id = c.customer_id.',
    ],
    explanation: 'WITH g AS (SELECT customer_id, SUM(total) AS gasto FROM sales GROUP BY customer_id)\nSELECT ROUND(AVG(COALESCE(g.gasto, 0)), 2) AS gasto_medio\nFROM customers c\nLEFT JOIN g ON g.customer_id = c.customer_id\n\nO LEFT JOIN mantém os clientes sem compra, que chegam com gasto NULL. Como AVG ignora NULL, o COALESCE transforma esse NULL em 0 para que eles entrem no denominador.',
    commonErrors: [
      { solution: 'WITH g AS (SELECT customer_id, SUM(total) AS gasto FROM sales GROUP BY customer_id) SELECT ROUND(AVG(gasto), 2) AS gasto_medio FROM g', message: 'Essa média considera só quem comprou. O enunciado quer todos os clientes cadastrados, com gasto 0 para quem nunca comprou: parta de customers com LEFT JOIN.' },
    ],
  },
  'sql-cte-m5-e4': {
    skills: ['sql.left-join', 'sql.coalesce', 'sql.cte'],
    hints: [
      'Todas as lojas de stores devem aparecer, inclusive as que não venderam nenhum produto da categoria Artefatos.',
      'Filtre e conte os Artefatos por loja numa CTE (sales com products) e depois faça LEFT JOIN a partir de stores. Lojas sem par ficam com NULL.',
      "Na CTE, WHERE p.category = 'Artefatos' e GROUP BY s.store_id. No final, COALESCE(a.n, 0) com FROM stores st LEFT JOIN a ON a.store_id = st.store_id.",
    ],
    explanation: "WITH a AS (SELECT s.store_id, COUNT(*) AS n FROM sales s JOIN products p ON p.product_id = s.product_id\n           WHERE p.category = 'Artefatos' GROUP BY s.store_id)\nSELECT st.name, COALESCE(a.n, 0) AS vendas_artefatos\nFROM stores st\nLEFT JOIN a ON a.store_id = st.store_id\n\nFiltrar a categoria dentro da CTE, antes do LEFT JOIN, impede que o WHERE elimine as lojas sem Artefatos. O COALESCE converte o NULL dessas lojas em 0.",
    commonErrors: [
      { solution: "SELECT st.name, COUNT(s.sale_id) AS vendas_artefatos FROM stores st LEFT JOIN sales s ON s.store_id = st.store_id LEFT JOIN products p ON p.product_id = s.product_id WHERE p.category = 'Artefatos' GROUP BY st.name", message: 'O WHERE p.category = \'Artefatos\' depois do LEFT JOIN descarta as lojas sem Artefatos, transformando o LEFT em INNER. Filtre a categoria numa etapa anterior (CTE) ou na condição do JOIN.' },
      { solution: "WITH a AS (SELECT s.store_id, COUNT(*) AS n FROM sales s JOIN products p ON p.product_id = s.product_id WHERE p.category = 'Artefatos' GROUP BY s.store_id) SELECT st.name, a.n AS vendas_artefatos FROM stores st LEFT JOIN a ON a.store_id = st.store_id", message: 'A loja sem Artefatos aparece, mas com NULL. O enunciado pede 0: use COALESCE na contagem vinda do LEFT JOIN.' },
    ],
  },
  'sql-cte-m5-e5': {
    skills: ['sql.ties', 'sql.cte', 'sql.scalar-subquery'],
    hints: [
      'O enunciado avisa que pode haver empate no menor número de vendas. Pegar só uma linha pode esconder meses.',
      'Calcule as vendas por mês numa CTE e filtre pelos meses cuja contagem é igual ao MIN da própria CTE, em vez de usar LIMIT 1.',
      "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) AS vendas FROM sales GROUP BY 1) e depois WHERE vendas = (SELECT MIN(vendas) FROM m).",
    ],
    explanation: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) AS vendas FROM sales GROUP BY 1)\nSELECT mes, vendas\nFROM m\nWHERE vendas = (SELECT MIN(vendas) FROM m)\n\nComparar com o mínimo devolve todos os meses empatados. ORDER BY vendas LIMIT 1 escolheria um só, de forma arbitrária, e esconderia os demais.",
    commonErrors: [
      { solution: "SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) AS vendas FROM sales GROUP BY 1 ORDER BY 2 LIMIT 1", message: 'LIMIT 1 devolve só um mês, mas há empate no menor número de vendas. Filtre os meses cuja contagem é igual ao mínimo para trazer todos os empatados.' },
    ],
  },
} satisfies AidMap
