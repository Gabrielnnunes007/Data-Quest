-- DATA QUEST seed, parte 16 de 30. GERADO por scripts/build-content.mts.
-- Rode TODAS as partes, em ordem (01, 02, ...). Para repetir, repita a sequência inteira a partir da 01:
-- uma parte sozinha pode depender da anterior. Repetir a sequência não duplica nada.
begin;
insert into private.exercise_explanations (exercise_id, body) values
  ($q$sql-validation-m3-e4$q$, $q$SELECT customer_id, COUNT(*) AS pedidos, SUM(amount) AS total
FROM (
  SELECT customer_id, amount FROM north_orders
  UNION ALL
  SELECT c.customer_id, s.amount
  FROM south_orders s
  JOIN customers c ON c.legacy_code = s.client_code
) t
GROUP BY customer_id

Empilhar os dois arquivos mantém a granularidade de pedido e só depois agrega por cliente, sem nenhuma multiplicação. É a alternativa ao "agregar antes de juntar" quando se quer um total único dos dois lados.$q$),
  ($q$sql-validation-m3-e5$q$, $q$4 x 3 = 12 linhas. Quanto mais pedidos nos dois lados, maior o produto: com cada lado agregado, o cliente teria 1 linha. Prever o fator de multiplicação é uma forma de validar antes mesmo de rodar a consulta.$q$),
  ($q$sql-validation-m3-e6$q$, $q$SELECT COUNT(*) AS linhas,
       COUNT(DISTINCT s.sale_id) AS vendas_distintas,
       CASE WHEN COUNT(*) <> COUNT(DISTINCT s.sale_id) THEN 'sim' ELSE 'nao' END AS duplicado
FROM sales s
JOIN products p ON p.product_id = s.product_id

Cada venda tem exatamente um produto, então o JOIN é N:1 e preserva a granularidade: o teste dá "nao". Se o JOIN fosse com uma tabela que tem várias linhas por venda, o resultado seria "sim". O padrão é reutilizável depois de qualquer JOIN.$q$),
  ($q$sql-validation-m4-e1$q$, $q$SELECT order_id FROM south_orders
EXCEPT
SELECT s.order_id
FROM south_orders s
JOIN customers c ON c.legacy_code = s.client_code
ORDER BY order_id

EXCEPT mostra exatamente o que explica a diferença entre os dois relatórios: três pedidos órfãos, cujos valores somados (597,90) são a diferença entre 2475,10 e 1877,20. Reconciliar é achar as linhas, não apenas os totais.$q$),
  ($q$sql-validation-m4-e2$q$, $q$SELECT COUNT(*) AS vendas_sem_cidade,
       SUM(s.total) AS valor_sem_cidade
FROM sales s
JOIN customers c ON c.customer_id = s.customer_id
WHERE c.city IS NULL

Agrupar por uma coluna com NULL cria uma linha "vazia" no resultado (ou perde as linhas, se um filtro as eliminar). Quantificar o grupo sem cidade mostra quanto do faturamento ficou fora de um relatório e permite decidir se é aceitável ou se o cadastro precisa de correção.$q$),
  ($q$sql-validation-m4-e3$q$, $q$A diferença entre 14 e 15 pode esconder pares de clientes trocados (um falta em A, outro falta em B). Só a diferença simétrica mostra tudo. Comparar totais não diz quais linhas diferem.$q$),
  ($q$sql-validation-m4-e4$q$, $q$(SELECT customer_id FROM north_orders
 EXCEPT
 SELECT c.customer_id FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code)
UNION
(SELECT c.customer_id FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code
 EXCEPT
 SELECT customer_id FROM north_orders)

Cada EXCEPT pega um lado da diferença, e o UNION junta os dois. Clientes que compraram nos dois arquivos (como Brenna e Evan) somem das duas partes. Essa é a mesma técnica que reconcilia dois relatórios.$q$),
  ($q$sql-validation-m4-e5$q$, $q$SELECT to_char(order_date, 'YYYY-MM') AS mes,
       SUM(amount) FILTER (WHERE origem = 'norte') AS total_norte,
       SUM(amount) FILTER (WHERE origem = 'sul') AS total_sul,
       SUM(amount) FILTER (WHERE origem = 'norte') - SUM(amount) FILTER (WHERE origem = 'sul') AS diferenca
FROM (
  SELECT order_date, amount, 'norte' AS origem FROM north_orders
  UNION ALL
  SELECT order_date, amount, 'sul' AS origem FROM south_orders
) t
GROUP BY 1
ORDER BY 1

Empilhar com um marcador de origem e pivotar com FILTER é um padrão de reconciliação: cada mês mostra os dois totais e a diferença na mesma linha. Se algum mês só existisse em um dos arquivos, a soma do outro seria NULL e a diferença também; aqui os dois têm pedidos em todos os meses.$q$),
  ($q$sql-validation-m4-e6$q$, $q$4355,60 - 3757,70 = 597,90, exatamente a soma dos três pedidos órfãos do Sul (410,00 + 128,00 + 59,90). Uma diferença que se explica por linhas conhecidas é uma diferença resolvida.$q$),
  ($q$sql-validation-m5-e1$q$, $q$SELECT COUNT(*) AS linhas,
       COUNT(DISTINCT sale_id) AS ids_distintos,
       COUNT(*) FILTER (WHERE total IS NULL) AS totais_nulos,
       COUNT(*) FILTER (WHERE total <= 0) AS totais_invalidos,
       SUM(total) AS receita
FROM sales

Um painel de controle roda uma vez e mede unicidade, nulos e valores impossíveis antes de qualquer análise. O teste de nulos usa IS NULL: total = NULL nunca é verdadeiro e devolveria sempre 0, mesmo que existissem nulos, dando uma falsa sensação de segurança.$q$),
  ($q$sql-validation-m5-e2$q$, $q$Se o JOIN só acrescentasse colunas, as linhas e a receita permaneceriam iguais. As 12 linhas a mais e a receita maior indicam duplicação (fan-out), provavelmente por uma chave não única do outro lado. Nada disso é arredondamento.$q$),
  ($q$sql-validation-m5-e3$q$, $q$SELECT etapa, linhas
FROM (
SELECT 'pedidos' AS etapa, COUNT(*) AS linhas, 1 AS ordem
FROM north_orders n
UNION ALL
SELECT 'com_cliente', COUNT(*), 2
FROM north_orders n
JOIN customers c ON c.customer_id = n.customer_id
UNION ALL
SELECT 'com_cidade', COUNT(*), 3
FROM north_orders n
JOIN customers c ON c.customer_id = n.customer_id
JOIN cities ci ON ci.city_id = c.city_id
UNION ALL
SELECT 'com_regiao', COUNT(*), 4
FROM north_orders n
JOIN customers c ON c.customer_id = n.customer_id
JOIN cities ci ON ci.city_id = c.city_id
JOIN regions r ON r.region_id = ci.region_id

) t
ORDER BY ordem

Cada etapa deve manter o número de linhas se as chaves estão íntegras e as relações são N:1. Uma queda aponta chaves órfãs; um aumento aponta chaves repetidas. O funil localiza em qual JOIN o problema nasce.$q$),
  ($q$sql-validation-m5-e4$q$, $q$SELECT COUNT(*) AS clientes,
       COUNT(*) FILTER (WHERE c.city IS NULL) AS sem_cidade,
       COUNT(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)) AS sem_compra,
       ROUND(100.0 * COUNT(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)) / COUNT(*), 1) AS pct_sem_compra
FROM customers c

O NOT EXISTS evita multiplicar clientes por vendas, e o FILTER permite colocar vários indicadores na mesma linha. Os 3 clientes sem cidade e os 3 sem compra são diferentes (um não implica o outro): conhecer isso orienta a limpeza do cadastro.$q$),
  ($q$sql-validation-m5-e5$q$, $q$A comparação com um total calculado sem JOINs e a checagem das linhas são baratas e pegam as duas falhas mais comuns: perda e duplicação. Rodar duas vezes repete o mesmo erro, e a estrutura da consulta não prova nada sobre o resultado.$q$),
  ($q$sql-validation-m5-e6$q$, $q$WITH por_loja AS (
  SELECT store_id, SUM(total) AS receita
  FROM sales
  GROUP BY store_id
), controle AS (
  SELECT SUM(total) AS total_geral FROM sales
)
SELECT p.store_id,
       p.receita,
       ROUND(100.0 * p.receita / c.total_geral, 1) AS pct_do_total,
       CASE WHEN (SELECT SUM(receita) FROM por_loja) = c.total_geral THEN 'sim' ELSE 'nao' END AS confere_com_soma
FROM por_loja p
CROSS JOIN controle c

O percentual da participação só faz sentido se o total geral usado como denominador for confiável, e a coluna de controle confirma que as partes fecham com ele. É o padrão de relatório entregável: o resultado e a prova de que ele fecha.$q$),
  ($q$sql-window-functions-m1-e1$q$, $q$SELECT sale_id, ROW_NUMBER() OVER (PARTITION BY seller_id ORDER BY sale_date) AS numero
FROM sales

O PARTITION BY seller_id faz a numeração recomeçar em 1 para cada vendedor, e o ORDER BY sale_date garante que 1 seja a venda mais antiga. Sem o PARTITION BY, a numeração seria única para o reino inteiro.$q$),
  ($q$sql-window-functions-m1-e2$q$, $q$SELECT sale_id, RANK() OVER (PARTITION BY store_id ORDER BY total DESC) AS posicao
FROM sales

RANK dá a mesma posição para vendas com o mesmo total dentro da loja, como o enunciado pede. ROW_NUMBER desempataria de forma arbitrária, e há lojas com vendas de mesmo valor.$q$),
  ($q$sql-window-functions-m1-e3$q$, $q$SELECT sale_id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS numero_compra
FROM sales

O sale_id no ORDER BY desempata compras feitas no mesmo dia, deixando a numeração determinística. O PARTITION BY customer_id recomeça a contagem para cada cliente.$q$),
  ($q$sql-window-functions-m1-e4$q$, $q$SELECT product_id, category, DENSE_RANK() OVER (PARTITION BY category ORDER BY unit_price DESC) AS posicao
FROM products

DENSE_RANK repete a posição em empates e não pula a seguinte, exatamente o pedido. O DESC coloca o produto mais caro na posição 1.$q$),
  ($q$sql-window-functions-m1-e5$q$, $q$WITH r AS (SELECT seller_id, sale_id, sale_date,
                  ROW_NUMBER() OVER (PARTITION BY seller_id ORDER BY sale_date, sale_id) AS rn
           FROM sales)
SELECT seller_id, sale_id, sale_date
FROM r
WHERE rn = 1

A window function é calculada depois do WHERE, por isso o filtro rn = 1 precisa ficar numa etapa externa. O PARTITION BY seller_id garante uma estreia por vendedor.$q$),
  ($q$sql-window-functions-m1-e6$q$, $q$SELECT sale_id, customer_id, sale_date
FROM (
  SELECT sale_id, customer_id, sale_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date DESC, sale_id DESC) AS rn
  FROM sales
) t
WHERE rn <= 2

ROW_NUMBER com PARTITION BY reinicia a contagem em cada cliente, e a ordem decrescente coloca a compra mais recente em 1. O filtro vai fora da subquery porque o WHERE é avaliado antes das window functions.$q$),
  ($q$sql-window-functions-m2-e1$q$, $q$WITH f AS (SELECT s.product_id, p.category, SUM(s.total) AS fat
           FROM sales s JOIN products p ON p.product_id = s.product_id
           GROUP BY s.product_id, p.category)
SELECT product_id, RANK() OVER (PARTITION BY category ORDER BY fat DESC) AS posicao
FROM f

O GROUP BY reduz as vendas a uma linha por produto, e só então a window function ranqueia esses totais dentro de cada categoria.$q$),
  ($q$sql-window-functions-m2-e2$q$, $q$SELECT product_id, unit_price, AVG(unit_price) OVER (PARTITION BY category) AS media_categoria
FROM products

Com OVER, o AVG é calculado para cada categoria e repetido em todas as linhas dela, mantendo os produtos individuais. Um GROUP BY devolveria só uma linha por categoria.$q$),
  ($q$sql-window-functions-m2-e3$q$, $q$SELECT product_id, unit_price,
       MAX(unit_price) OVER (PARTITION BY category) AS max_categoria,
       MAX(unit_price) OVER (PARTITION BY category) - unit_price AS diferenca
FROM products

O MAX em janela repete o teto da categoria em cada linha, e a subtração mostra a distância até ele. A ordem da subtração importa: o produto mais caro fica com 0 e os demais com valores positivos.$q$),
  ($q$sql-window-functions-m2-e4$q$, $q$WITH f AS (SELECT s.product_id, p.category, SUM(s.total) AS faturamento
           FROM sales s JOIN products p ON p.product_id = s.product_id
           GROUP BY s.product_id, p.category)
SELECT product_id, faturamento,
       ROUND(100.0 * faturamento / SUM(faturamento) OVER (PARTITION BY category), 2) AS pct_categoria
FROM f

O SUM em janela particionado por categoria coloca o total da categoria ao lado de cada produto, sem precisar de outra CTE e JOIN. Sem o PARTITION BY, o denominador seria o reino inteiro.$q$),
  ($q$sql-window-functions-m2-e5$q$, $q$WITH f AS (SELECT p.category, s.product_id, SUM(s.total) AS faturamento
           FROM sales s JOIN products p ON p.product_id = s.product_id
           GROUP BY p.category, s.product_id),
     r AS (SELECT *, RANK() OVER (PARTITION BY category ORDER BY faturamento DESC) AS rk FROM f)
SELECT category, product_id, faturamento
FROM r
WHERE rk <= 2

O top N por grupo é feito ranqueando dentro de cada partição e filtrando a posição numa etapa externa. Um ORDER BY com LIMIT 2 cortaria o reino inteiro, não cada categoria.$q$),
  ($q$sql-window-functions-m2-e6$q$, $q$SELECT sale_id,
       ROUND(100.0 * total / SUM(total) OVER (PARTITION BY customer_id), 2) AS pct_do_cliente
FROM sales

SUM(total) OVER (PARTITION BY customer_id) traz o gasto total do cliente para cada uma de suas linhas, sem GROUP BY. Dividir o total da venda por ele dá a fatia da venda no gasto do cliente.$q$),
  ($q$sql-window-functions-m3-e1$q$, $q$SELECT sale_id, SUM(total) OVER (PARTITION BY store_id ORDER BY sale_date, sale_id) AS acumulado
FROM sales

Com ORDER BY dentro do OVER, o SUM vira um acumulado até a linha atual. A moldura padrão (RANGE) trata linhas com o mesmo valor de ORDER BY como uma só, então sem o sale_id duas vendas da mesma loja no mesmo dia mostrariam o mesmo acumulado.$q$),
  ($q$sql-window-functions-m3-e2$q$, $q$WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1)
SELECT mes, faturamento, SUM(faturamento) OVER (ORDER BY mes) AS acumulado
FROM m

O texto 'YYYY-MM' ordena cronologicamente, e o ORDER BY no OVER faz cada linha somar todos os meses até ela. Sem o ORDER BY, cada linha receberia o total do semestre.$q$),
  ($q$sql-window-functions-m3-e3$q$, $q$SELECT sale_id, SUM(total) OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS gasto_acumulado
FROM sales

O PARTITION BY customer_id separa os cofres e o ORDER BY com sale_id garante que duas compras do mesmo dia somem uma de cada vez, incluindo a compra atual.$q$),
  ($q$sql-window-functions-m3-e4$q$, $q$WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1)
SELECT mes, faturamento,
       ROUND(AVG(faturamento) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_movel
FROM m

A moldura ROWS BETWEEN 2 PRECEDING AND CURRENT ROW limita a média a 3 linhas. Sem ela, a moldura padrão vai do início até o mês atual e vira uma média acumulada. Nos primeiros meses a janela usa só os meses que existem.$q$),
  ($q$sql-window-functions-m3-e5$q$, $q$WITH a AS (SELECT store_id, sale_date,
                  SUM(total) OVER (PARTITION BY store_id ORDER BY sale_date, sale_id) AS acumulado
           FROM sales)
SELECT store_id, MIN(sale_date) AS data_marco
FROM a
WHERE acumulado > 2000
GROUP BY store_id

Como o acumulado só cresce, a primeira venda acima de 2000 é a de menor data entre as que passaram do marco. O filtro precisa ficar fora da CTE, porque a window function é calculada depois do WHERE.$q$),
  ($q$sql-window-functions-m3-e6$q$, $q$WITH mensal AS (
  SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento
  FROM sales
  GROUP BY TO_CHAR(sale_date, 'YYYY-MM')
)
SELECT mes, faturamento,
       SUM(faturamento) OVER () - SUM(faturamento) OVER (ORDER BY mes) AS faltam
FROM mensal

SUM() OVER () soma todas as linhas, enquanto SUM() OVER (ORDER BY mes) acumula até o mês corrente, inclusive. A diferença é o que ainda virá depois do mês, e junho fecha em zero.$q$),
  ($q$sql-window-functions-m4-e1$q$, $q$WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1)
SELECT mes, faturamento, LAG(faturamento) OVER (ORDER BY mes) AS mes_anterior
FROM m

LAG olha uma linha para trás na ordem do OVER. No primeiro mês não há linha anterior, e o LAG devolve NULL naturalmente.$q$),
  ($q$sql-window-functions-m4-e2$q$, $q$SELECT sale_id, sale_date - LAG(sale_date) OVER (PARTITION BY seller_id ORDER BY sale_date) AS dias_desde_anterior
FROM sales

O PARTITION BY isola a sequência de cada vendedor, então a primeira venda de cada um não tem anterior e fica NULL. A subtração de datas devolve o intervalo em dias.$q$),
  ($q$sql-window-functions-m4-e3$q$, $q$WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1)
SELECT mes, faturamento, LEAD(faturamento) OVER (ORDER BY mes) AS proximo_mes
FROM m

LEAD olha uma linha à frente. No último mês não existe próximo, e o resultado é NULL.$q$),
  ($q$sql-window-functions-m4-e4$q$, $q$WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1)
SELECT mes, faturamento,
       ROUND(100.0 * (faturamento - LAG(faturamento) OVER (ORDER BY mes)) / LAG(faturamento) OVER (ORDER BY mes), 2) AS variacao_pct
FROM m

O crescimento é medido em relação ao mês anterior, por isso ele é o denominador. Qualquer conta com NULL dá NULL, então o primeiro mês fica NULL sem tratamento extra.$q$),
  ($q$sql-window-functions-m4-e5$q$, $q$WITH g AS (SELECT customer_id,
                  sale_date - LAG(sale_date) OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS dias
           FROM sales)
SELECT customer_id, MAX(dias) AS maior_intervalo
FROM g
WHERE dias IS NOT NULL
GROUP BY customer_id

A primeira compra de cada cliente tem dias NULL. Filtrar esses NULLs remove quem só comprou uma vez, que não teria intervalo nenhum. O PARTITION BY impede medir a distância entre compras de clientes diferentes.$q$),
  ($q$sql-window-functions-m4-e6$q$, $q$WITH mensal AS (
  SELECT p.category, TO_CHAR(s.sale_date, 'YYYY-MM') AS mes, SUM(s.total) AS fat
  FROM sales s
  JOIN products p ON p.product_id = s.product_id
  GROUP BY p.category, TO_CHAR(s.sale_date, 'YYYY-MM')
),
comparado AS (
  SELECT category, mes, fat,
         LAG(fat) OVER (PARTITION BY category ORDER BY mes) AS anterior
  FROM mensal
)
SELECT category, mes, ROUND(100.0 * (anterior - fat) / anterior, 2) AS queda_pct
FROM comparado
WHERE anterior IS NOT NULL
  AND 100.0 * (anterior - fat) / anterior >= 50

O PARTITION BY category impede que o LAG olhe o último mês de outra categoria. Como window functions não podem ficar no WHERE, a comparação é guardada numa CTE e a queda percentual é filtrada depois.$q$),
  ($q$sql-window-functions-m5-e1$q$, $q$WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2)
SELECT store_id, mes, faturamento, RANK() OVER (PARTITION BY mes ORDER BY faturamento DESC) AS posicao
FROM m

A partição define quem compete com quem: particionar por mes compara as lojas dentro de cada mês. Particionar por store_id compararia os meses de uma mesma loja.$q$),
  ($q$sql-window-functions-m5-e2$q$, $q$WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2)
SELECT store_id, mes, ROUND(100.0 * faturamento / SUM(faturamento) OVER (PARTITION BY mes), 2) AS pct_do_mes
FROM m

O SUM em janela por mês soma todas as lojas daquele mês sem colapsar as linhas. Os percentuais de um mesmo mês somam 100.$q$),
  ($q$sql-window-functions-m5-e3$q$, $q$WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2),
     r AS (SELECT mes, store_id,
                  RANK() OVER (PARTITION BY mes ORDER BY faturamento DESC) AS posicao,
                  100.0 * faturamento / SUM(faturamento) OVER (PARTITION BY mes) AS pct
           FROM m)
SELECT mes, store_id, ROUND(pct, 2) AS pct_do_mes
FROM r
WHERE posicao = 1

O percentual precisa ser calculado antes do filtro: se você filtrar a líder primeiro, o SUM em janela só enxergaria ela e daria 100%.$q$),
  ($q$sql-window-functions-m5-e4$q$, $q$WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2),
     r AS (SELECT store_id, RANK() OVER (PARTITION BY mes ORDER BY faturamento DESC) AS posicao FROM m)
SELECT store_id, COUNT(*) AS meses_na_lideranca
FROM r
WHERE posicao = 1
GROUP BY store_id

O ranking dentro de cada mês marca as líderes, e o GROUP BY conta quantas vezes cada loja foi 1ª. Lojas que nunca lideraram não aparecem, porque nenhuma linha delas passa no filtro.$q$),
  ($q$sql-window-functions-m5-e5$q$, $q$WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2),
     a AS (SELECT store_id, mes,
                  SUM(faturamento) OVER (PARTITION BY store_id ORDER BY mes) AS acumulado,
                  SUM(faturamento) OVER (PARTITION BY store_id) AS total_loja
           FROM m)
SELECT store_id, MIN(mes) AS mes_metade
FROM a
WHERE acumulado >= 0.5 * total_loja
GROUP BY store_id

O mesmo SUM vira acumulado com ORDER BY e total da partição sem ele. Como o acumulado só cresce, o primeiro mês que atinge a metade é o menor mês que passa no filtro.$q$),
  ($q$sql-window-functions-m5-e6$q$, $q$WITH fat AS (
  SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, store_id, SUM(total) AS faturamento
  FROM sales
  GROUP BY TO_CHAR(sale_date, 'YYYY-MM'), store_id
),
ranking AS (
  SELECT mes, store_id,
         ROW_NUMBER() OVER (PARTITION BY mes ORDER BY faturamento DESC) AS pos
  FROM fat
),
lideres AS (
  SELECT mes, store_id AS lider FROM ranking WHERE pos = 1
)
SELECT mes, lider, LAG(lider) OVER (ORDER BY mes) AS lider_anterior
FROM lideres

Encadear dois níveis de janela exige CTEs: o primeiro nível (ROW_NUMBER por mês) reduz o dado a uma linha por mês, e só então o LAG compara meses consecutivos. Fazer os dois no mesmo SELECT misturaria as lojas de todos os meses.$q$),
  ($q$sql-window-functions-m6-e1$q$, $q$WITH c AS (SELECT customer_id, COUNT(*) AS compras FROM sales GROUP BY customer_id)
SELECT customer_id, compras, DENSE_RANK() OVER (ORDER BY compras DESC) AS posicao
FROM c

Vários clientes têm o mesmo número de compras. Com RANK, depois de um empate a posição seguinte pularia números. DENSE_RANK mantém a sequência contínua.$q$),
  ($q$sql-window-functions-m6-e2$q$, $q$WITH a AS (SELECT sale_id, sale_date,
                  SUM(total) OVER (PARTITION BY store_id ORDER BY sale_date, sale_id) AS acumulado_no_ano
           FROM sales)
SELECT sale_id, acumulado_no_ano
FROM a
WHERE sale_date >= DATE '2026-06-01' AND sale_date < DATE '2026-07-01'

A ordem lógica do SQL aplica o WHERE antes do OVER. Calculando o acumulado sobre todas as vendas numa CTE e filtrando só depois, as vendas de janeiro a maio continuam somando.$q$),
  ($q$sql-window-functions-m6-e3$q$, $q$SELECT sale_id,
       LAST_VALUE(total) OVER (PARTITION BY seller_id ORDER BY sale_date
                               ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS ultima_venda_vendedor
FROM sales

A moldura padrão vai do início até a linha atual, e com ela o LAST_VALUE devolveria o total da própria venda. Estendendo até UNBOUNDED FOLLOWING, todas as linhas enxergam a última venda do vendedor.$q$),
  ($q$sql-window-functions-m6-e4$q$, $q$WITH m AS (SELECT store_id, date_trunc('month', sale_date)::date AS m, SUM(total) AS faturamento FROM sales GROUP BY 1, 2)
SELECT a.store_id, to_char(a.m, 'YYYY-MM') AS mes, a.faturamento, COALESCE(b.faturamento, 0) AS mes_anterior
FROM m a
LEFT JOIN m b ON b.store_id = a.store_id AND b.m = (a.m - interval '1 month')::date
WHERE a.m >= DATE '2026-02-01'

Uma loja não vendeu em um dos meses, e o LAG trataria o mês anterior existente como se fosse o imediatamente anterior. O self-join pela data menos um mês acha exatamente o mês de calendário, e o LEFT JOIN com COALESCE dá 0 quando ele não existe.$q$),
  ($q$sql-window-functions-m6-e5$q$, $q$WITH r AS (SELECT customer_id, sale_id, total,
                  ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date DESC, sale_id DESC) AS rn
           FROM sales)
SELECT customer_id, sale_id, total
FROM r
WHERE rn = 1

ROW_NUMBER garante exatamente uma linha por cliente, e o sale_id DESC resolve o empate de data como o enunciado manda. Juntar com MAX(sale_date) traria duas linhas para o cliente que comprou duas vezes no último dia.$q$),
  ($q$sql-window-functions-m6-e6$q$, $q$WITH mensal AS (
  SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento
  FROM sales
  GROUP BY TO_CHAR(sale_date, 'YYYY-MM')
)
SELECT mes, faturamento, ROUND(AVG(faturamento) OVER (), 2) AS media_semestre
FROM mensal

Com ORDER BY na janela, a moldura padrão acumula até a linha atual e a "média" passa a ser uma média móvel crescente. Para uma constante, o OVER fica vazio e a média considera todas as linhas.$q$),
  ($q$sql-window-functions-m7-e1$q$, $q$SELECT tier, customer_id, gasto, posicao
FROM (
  SELECT c.tier, c.customer_id, SUM(s.total) AS gasto,
         RANK() OVER (PARTITION BY c.tier ORDER BY SUM(s.total) DESC) AS posicao
  FROM customers c
  JOIN sales s ON s.customer_id = c.customer_id
  GROUP BY c.tier, c.customer_id
) t
WHERE posicao <= 2

O GROUP BY roda antes da window function, por isso SUM(s.total) já está disponível dentro do OVER. A posição reinicia em cada nível e o filtro é aplicado na consulta de fora.$q$),
  ($q$sql-window-functions-m7-e2$q$, $q$SELECT sale_id, seller_id, total,
       MAX(total) OVER (PARTITION BY seller_id) - total AS dif_do_melhor
FROM sales

MAX(total) OVER (PARTITION BY seller_id) acrescenta o recorde do vendedor a cada uma de suas linhas. Quem tem a melhor venda recebe 0, e as demais mostram a distância até o recorde.$q$),
  ($q$sql-window-functions-m7-e3$q$, $q$SELECT sale_id,
       ROUND(AVG(total) OVER (
         PARTITION BY seller_id
         ORDER BY sale_date, sale_id
         ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
       ), 2) AS media_3
FROM sales

Uma moldura de ROWS conta linhas físicas, e é por isso que no começo de cada vendedor ela simplesmente tem menos linhas para a média. Sem a moldura explícita, o padrão (início até a linha atual) devolveria uma média acumulada.$q$),
  ($q$sql-window-functions-m7-e4$q$, $q$A junção com MAX(sale_date) e o RANK devolvem as duas compras do cliente 12 porque elas têm a mesma data. ROW_NUMBER nunca empata, e o desempate por sale_id torna a escolha determinística. LIMIT 1 devolveria uma única linha para todos os clientes juntos.$q$),
  ($q$sql-window-functions-m7-e5$q$, $q$WITH mensal AS (
  SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, SUM(total) AS fat
  FROM sales
  GROUP BY TO_CHAR(sale_date, 'YYYY-MM')
),
vizinhos AS (
  SELECT mes, fat,
         LAG(fat, 1) OVER (ORDER BY mes) AS m1,
         LAG(fat, 2) OVER (ORDER BY mes) AS m2
  FROM mensal
)
SELECT mes
FROM vizinhos
WHERE fat < m1 AND m1 < m2

Dois LAG com deslocamentos diferentes colocam três meses na mesma linha, e uma cadeia de desigualdades expressa "caiu duas vezes seguidas". Comparar só com o mês anterior encontraria quedas isoladas, não sequências.$q$),
  ($q$sql-window-functions-m7-e6$q$, $q$WITH primeira AS (
  SELECT customer_id, MIN(sale_date) AS primeira_compra
  FROM sales
  GROUP BY customer_id
),
por_mes AS (
  SELECT TO_CHAR(primeira_compra, 'YYYY-MM') AS mes, COUNT(*) AS novos
  FROM primeira
  GROUP BY TO_CHAR(primeira_compra, 'YYYY-MM')
)
SELECT mes, novos, SUM(novos) OVER (ORDER BY mes) AS acumulados
FROM por_mes

Cada cliente é contado uma única vez, no mês da primeira compra, e o acumulado é uma soma corrente sobre essa série. Contar clientes distintos por mês de compra repetiria quem compra em vários meses.$q$),
  ($q$sql-window-functions-m7-e7$q$, $q$1 PRECEDING AND 1 FOLLOWING forma uma janela centrada de até 3 linhas. Em março ela cobre fevereiro (80), março (120) e abril (90), totalizando 290. Nas pontas da série a janela encolhe porque não há vizinho.$q$),
  ($q$sql-window-frames-m1-e1$q$, $q$WITH d AS (SELECT sale_date AS dia, SUM(total) AS faturamento_dia FROM sales GROUP BY sale_date)
SELECT dia, faturamento_dia,
       SUM(faturamento_dia) OVER (ORDER BY dia ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado
FROM d

A janela roda depois do GROUP BY, por isso agregar por dia numa CTE e acumular por cima dá exatamente uma linha por dia. Aplicar a janela direto em sales devolveria uma linha por venda.$q$),
  ($q$sql-window-frames-m1-e2$q$, $q$WITH m AS (SELECT p.category, to_char(s.sale_date, 'YYYY-MM') AS mes, SUM(s.total) AS faturamento
           FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY 1, 2)
SELECT category, mes, faturamento,
       ROUND(100.0 * SUM(faturamento) OVER (PARTITION BY category ORDER BY mes ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)
             / SUM(faturamento) OVER (PARTITION BY category), 2) AS pct_acumulado
FROM m

O numerador tem moldura até a linha atual; o denominador, sem ORDER BY, vale para a partição inteira. No último mês de cada categoria o percentual fecha em 100.$q$),
  ($q$sql-window-frames-m1-e3$q$, $q$SELECT sale_id,
       ROUND(AVG(total) OVER (PARTITION BY seller_id ORDER BY sale_date, sale_id
                              ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_3
FROM sales

2 PRECEDING mais a linha atual formam 3 linhas. Nas duas primeiras vendas de cada vendedor a moldura tem menos linhas e o AVG usa só as que existem, como o enunciado permite.$q$),
  ($q$sql-window-frames-m1-e4$q$, $q$Em janeiro não existe linha anterior, então a moldura tem só 2 linhas: janeiro e fevereiro. AVG divide pela quantidade de linhas presentes: (6474,80 + 5842,80) / 2 = 6158,80. A moldura centrada só tem 3 linhas a partir de fevereiro.$q$),
  ($q$sql-window-frames-m1-e5$q$, $q$WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2)
SELECT store_id, mes, faturamento,
       ROUND(AVG(faturamento) OVER (PARTITION BY store_id ORDER BY mes
                                    ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 2) AS media_anteriores
FROM m

A moldura termina em 1 PRECEDING, então o mês atual nunca entra na própria média. No primeiro mês a moldura está vazia e o AVG devolve NULL, exatamente o pedido.$q$),
  ($q$sql-window-frames-m1-e6$q$, $q$WITH r AS (SELECT sale_id, sale_date, total,
                  MAX(total) OVER (ORDER BY sale_date, sale_id
                                   ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS recorde_anterior
           FROM sales)
SELECT sale_id, sale_date, total FROM r
WHERE recorde_anterior IS NULL OR total > recorde_anterior
ORDER BY sale_date, sale_id

A venda 95 empata com o recorde de 1500 e não entra: o critério é estritamente maior. Sem o IS NULL, a primeira venda some, porque comparar com NULL nunca é verdadeiro.$q$),
  ($q$sql-window-frames-m2-e1$q$, $q$WITH meses AS (SELECT generate_series(DATE '2026-01-01', DATE '2026-06-01', INTERVAL '1 month')::date AS m), grade AS (SELECT st.store_id, meses.m FROM stores st CROSS JOIN meses), f AS (SELECT store_id, date_trunc('month', sale_date)::date AS m, SUM(total) AS fat FROM sales GROUP BY 1, 2), g AS (SELECT grade.store_id, grade.m, COALESCE(f.fat, 0) AS fat FROM grade LEFT JOIN f ON f.store_id = grade.store_id AND f.m = grade.m)
SELECT store_id, to_char(m, 'YYYY-MM') AS mes, fat AS faturamento,
       LAG(fat) OVER (PARTITION BY store_id ORDER BY m) AS mes_anterior
FROM g

Com a grade, a loja 6 tem uma linha de março com 0 e abril passa a ser comparado com março, não com fevereiro. LAG anda por linhas, então quem garante que a linha anterior é o mês anterior é a grade.$q$),
  ($q$sql-window-frames-m2-e2$q$, $q$WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1)
SELECT mes,
       CASE WHEN COUNT(*) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) = 3
            THEN ROUND(AVG(faturamento) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2)
       END AS media_movel_3
FROM m

O COUNT na mesma moldura diz quantas linhas a média usou. Sem essa verificação, janeiro e fevereiro aparecem com médias de 1 e 2 meses, que não são comparáveis com as demais. Uma alternativa equivalente é ROW_NUMBER() >= 3.$q$),
  ($q$sql-window-frames-m2-e3$q$, $q$WITH meses AS (SELECT generate_series(DATE '2026-01-01', DATE '2026-06-01', INTERVAL '1 month')::date AS m), grade AS (SELECT st.store_id, meses.m FROM stores st CROSS JOIN meses), f AS (SELECT store_id, date_trunc('month', sale_date)::date AS m, SUM(total) AS fat FROM sales GROUP BY 1, 2), g AS (SELECT grade.store_id, grade.m, COALESCE(f.fat, 0) AS fat FROM grade LEFT JOIN f ON f.store_id = grade.store_id AND f.m = grade.m),
v AS (SELECT store_id, m, fat, LAG(fat) OVER (PARTITION BY store_id ORDER BY m) AS ant FROM g)
SELECT store_id, to_char(m, 'YYYY-MM') AS mes,
       ROUND(100.0 * (fat - ant) / NULLIF(ant, 0), 2) AS variacao_pct
FROM v

A loja 6 em abril compara com um março zerado: NULLIF evita a divisão por zero e devolve NULL. A loja 5 em junho cai para 0 e mostra -100%, uma queda real que só aparece com a grade.$q$),
  ($q$sql-window-frames-m2-e4$q$, $q$A moldura padrão com ORDER BY é RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, e RANGE trata linhas com o mesmo valor de ordenação como pares: todas entram juntas. Por isso 136,50 + 294,00 + 465,00 = 895,50 nas duas. Para um acumulado venda a venda, use ROWS ou desempate com sale_id.$q$),
  ($q$sql-window-frames-m2-e5$q$, $q$SELECT sale_id,
       SUM(total) OVER (ORDER BY sale_date RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado_fim_dia
FROM sales

Com RANGE, todas as vendas da mesma data são pares e entram juntas na moldura, então cada venda vê o dia inteiro. Escrever a moldura explicitamente deixa claro que o empate é intencional.$q$),
  ($q$sql-window-frames-m2-e6$q$, $q$WITH meses AS (SELECT generate_series(DATE '2026-01-01', DATE '2026-07-01', INTERVAL '1 month')::date AS m),
v AS (SELECT date_trunc('month', sale_date)::date AS m, SUM(total) AS vendas FROM sales GROUP BY 1),
r AS (SELECT date_trunc('month', returned_on)::date AS m, SUM(refund) AS reembolsos FROM returns GROUP BY 1),
l AS (SELECT meses.m, COALESCE(v.vendas, 0) - COALESCE(r.reembolsos, 0) AS liquido_mes
      FROM meses LEFT JOIN v ON v.m = meses.m LEFT JOIN r ON r.m = meses.m)
SELECT to_char(m, 'YYYY-MM') AS mes, liquido_mes,
       SUM(liquido_mes) OVER (ORDER BY m ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS liquido_acumulado
FROM l

O calendário garante a linha de julho, cujo líquido é negativo (-54,60). Partindo das vendas, julho some e o acumulado final fica maior do que o caixa real.$q$),
  ($q$sql-window-frames-m3-e1$q$, $q$SELECT sale_id,
       COUNT(*) OVER (PARTITION BY store_id ORDER BY sale_date, sale_id
                      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS n_venda
FROM sales

Na loja 6, as vendas 31 e 32 são de 2026-02-14 e o COUNT original deu o mesmo número às duas, porque RANGE inclui os pares. Com sale_id no ORDER BY e ROWS, a contagem avança uma linha por vez.$q$),
  ($q$sql-window-frames-m3-e2$q$, $q$WITH d AS (SELECT sale_date AS dia, SUM(total) AS fat FROM sales GROUP BY sale_date)
SELECT dia,
       SUM(fat) OVER (ORDER BY dia RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW) AS soma_7_dias
FROM d

RANGE com intervalo inclui só os dias entre dia - 6 e dia, existam quantas linhas existirem. Em 2026-01-10, por exemplo, ROWS somava desde 2026-01-03, mas a janela de 7 dias começa em 2026-01-04.$q$),
  ($q$sql-window-frames-m3-e3$q$, $q$WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2)
SELECT store_id, mes, faturamento,
       LAG(faturamento) OVER (PARTITION BY store_id ORDER BY mes) AS anterior
FROM m

Na versão original, janeiro da loja 2 recebia junho da loja 1, porque as lojas estavam só ordenadas, não separadas. PARTITION BY reinicia a janela e deixa o primeiro mês de cada loja com NULL.$q$),
  ($q$sql-window-frames-m3-e4$q$, $q$A janela ordena pelo valor da coluna, e o nome do mês é texto: Apr < Feb < Jan < Jun < Mar < May. Junho fica depois de Feb e Jan na ordem alfabética, e a moldura pega vizinhos errados. Ordene por uma data (date_trunc) ou por 'YYYY-MM', que é ordenável como texto.$q$),
  ($q$sql-window-frames-m3-e5$q$, $q$WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1)
SELECT mes, SUM(faturamento) OVER (ORDER BY mes ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado
FROM m

Com ROWS sobre as vendas, cada venda tem um acumulado próprio e o DISTINCT não junta nada. Mudar o grão para mês antes da janela é a correção robusta; não dependa do DISTINCT para consertar granularidade.$q$),
  ($q$sql-window-frames-m3-e6$q$, $q$WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1)
SELECT mes,
       ROUND(100.0 * SUM(faturamento) OVER (ORDER BY mes) / SUM(faturamento) OVER (), 2) AS pct_acumulado
FROM m

Com ORDER BY nas duas janelas, numerador e denominador eram o mesmo acumulado e a razão era sempre 1. O ORDER BY transforma a soma em acumulado; sem ele, OVER () dá o total fixo.$q$),
  ($q$sql-window-frames-m4-e1$q$, $q$RANGE com intervalo mede a distância no calendário: entram só os meses entre m - 2 meses e m, mesmo que algum deles não exista como linha. ROWS 2 PRECEDING pegaria as duas linhas anteriores, que podem estar mais longe. Sem moldura, a soma acumula desde o início, e PARTITION BY m isola cada mês.$q$),
  ($q$sql-window-frames-m4-e2$q$, $q$WITH m AS (SELECT store_id, date_trunc('month', sale_date)::date AS m, SUM(total) AS fat FROM sales GROUP BY 1, 2)
SELECT store_id, to_char(m, 'YYYY-MM') AS mes,
       SUM(fat) OVER (PARTITION BY store_id ORDER BY m
                      RANGE BETWEEN INTERVAL '2 months' PRECEDING AND CURRENT ROW) AS soma_3_meses
FROM m

Na loja 6, abril soma só fevereiro e abril (março não existe), e janeiro fica de fora por estar a 3 meses. Com ROWS, janeiro entraria indevidamente. RANGE com intervalo só funciona com ORDER BY em data, não em texto.$q$),
  ($q$sql-window-frames-m4-e3$q$, $q$SELECT sale_id, total,
       ROUND(AVG(total) OVER (PARTITION BY seller_id ORDER BY sale_date, sale_id
                              ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
                              EXCLUDE CURRENT ROW), 2) AS media_outras
FROM sales

A moldura cobre todas as vendas do vendedor e EXCLUDE CURRENT ROW tira a própria venda, então uma venda muito alta não infla a média com que ela é comparada.$q$),
  ($q$sql-window-frames-m4-e4$q$, $q$LAG anda por linhas, não por datas: se março não existe, abril é comparado com fevereiro. O self-join pela data menos 1 mês procura exatamente o mês anterior e devolve NULL quando ele não existe. Para usar LAG com segurança, crie antes a grade completa de meses.$q$),
  ($q$sql-window-frames-m4-e5$q$, $q$SELECT sale_id, total,
       NTH_VALUE(total, 2) OVER (PARTITION BY seller_id ORDER BY total DESC
                                 ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS segunda_maior
FROM sales

Com a moldura padrão (até a linha atual), a maior venda de cada vendedor teria segunda_maior NULL, porque a moldura dela só contém ela mesma. A moldura completa resolve. Um ROW_NUMBER = 2 numa CTE com JOIN de volta também funciona, mas exige mais etapas.$q$),
  ($q$sql-window-frames-m4-e6$q$, $q$WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1),
l AS (SELECT mes, faturamento, LAG(faturamento, 3) OVER (ORDER BY mes) AS tri_anterior FROM m)
SELECT mes, faturamento, tri_anterior,
       ROUND(100.0 * (faturamento - tri_anterior) / tri_anterior, 2) AS variacao_pct
FROM l
WHERE mes >= '2026-04'

LAG(x, 3) volta 3 linhas, o que aqui equivale a 3 meses porque todos os meses existem. Se o WHERE ficasse na mesma consulta do LAG, janeiro a março seriam removidos antes da janela e tri_anterior viraria NULL.$q$),
  ($q$sql-window-frames-m5-e1$q$, $q$As janelas completas terminam de março a junho: março (6474,80 + 5842,80 + 6940,00) / 3 = 6419,20; abril 6075,23; maio 5706,03; junho 5631,37. Março é a maior. Janeiro teria 6474,80 se você aceitasse a janela de 1 mês, que não é comparável.$q$),
  ($q$sql-window-frames-m5-e2$q$, $q$A variação mês a mês mede um salto pontual sobre uma base fraca (maio). A média móvel suaviza e mostra que a média de abril a junho ainda é a menor do semestre. As duas leituras juntas dizem: houve recuperação, mas ainda não há tendência de alta confirmada.$q$),
  ($q$sql-window-frames-m5-e3$q$, $q$WITH meses AS (SELECT generate_series(DATE '2026-01-01', DATE '2026-06-01', INTERVAL '1 month')::date AS m), grade AS (SELECT st.store_id, meses.m FROM stores st CROSS JOIN meses), f AS (SELECT store_id, date_trunc('month', sale_date)::date AS m, SUM(total) AS fat FROM sales GROUP BY 1, 2), g AS (SELECT grade.store_id, grade.m, COALESCE(f.fat, 0) AS fat FROM grade LEFT JOIN f ON f.store_id = grade.store_id AND f.m = grade.m),
v AS (SELECT store_id, m, LAG(fat) OVER (PARTITION BY store_id ORDER BY m) - fat AS queda FROM g),
r AS (SELECT store_id, m, queda, ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY queda DESC) AS rn
      FROM v WHERE queda > 0)
SELECT store_id, to_char(m, 'YYYY-MM') AS mes, queda FROM r WHERE rn = 1

O filtro queda > 0 também descarta o NULL de janeiro, que ficaria em primeiro no DESC. Com a grade, o pior tombo da loja 6 é março (de 1164,30 para 0); sem ela, março nem existe e a resposta muda para maio.$q$),
  ($q$sql-window-frames-m5-e4$q$, $q$WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1),
a AS (SELECT mes, AVG(faturamento) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS mm,
             ROW_NUMBER() OVER (ORDER BY mes) AS n FROM m),
c AS (SELECT mes, mm, LAG(mm) OVER (ORDER BY mes) AS mm_ant FROM a WHERE n >= 3)
SELECT mes, ROUND(mm, 2) AS media_movel,
       CASE WHEN mm > mm_ant THEN 'alta' WHEN mm < mm_ant THEN 'queda' END AS tendencia
FROM c

Filtrar n >= 3 antes do LAG faz março não ter anterior. A leitura: depois de março, a média de 3 meses só cai, apesar do bom junho.$q$),
  ($q$sql-window-frames-m5-e5$q$, $q$Enquanto houver venda, o acumulado cresce, mesmo que cada mês venda menos que o anterior. A pergunta "está crescendo?" é respondida pelo valor de cada período ou pela inclinação do acumulado. O vendedor 3, por exemplo, faturou bem menos em maio e junho do que em fevereiro.$q$),
  ($q$sql-window-frames-m5-e6$q$, $q$WITH m AS (SELECT store_id, date_trunc('month', sale_date)::date AS m, SUM(total) AS fat FROM sales GROUP BY 1, 2),
a AS (SELECT store_id, m,
             SUM(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acum,
             SUM(fat) OVER (PARTITION BY store_id) AS total_loja FROM m)
SELECT store_id, ROUND(100.0 * MAX(acum) / MAX(total_loja), 2) AS pct_ate_marco
FROM a WHERE m <= DATE '2026-03-01' GROUP BY store_id

O total da loja é calculado antes do WHERE, sobre o semestre inteiro. Pegar o maior acumulado até março mantém a loja 6, que parou em fevereiro (59%). Uma agregação condicional chega ao mesmo resultado.$q$),
  ($q$sql-window-frames-m6-e1$q$, $q$SELECT sale_id,
       SUM(total) OVER (ORDER BY sale_date, sale_id ROWS BETWEEN 4 PRECEDING AND CURRENT ROW) AS soma_5
FROM sales

Com ORDER BY só em sale_date, vendas do mesmo dia ficariam em ordem indefinida e a moldura ROWS poderia pegar linhas diferentes a cada execução. O sale_id torna a ordem determinística.$q$),
  ($q$sql-window-frames-m6-e2$q$, $q$Funções de agregação, também em janela, ignoram NULL: a média de abril usa só fevereiro e abril e fica inflada. Se a ausência de venda significa faturamento zero, transforme NULL em 0 com COALESCE antes da janela.$q$),
  ($q$sql-window-frames-m6-e3$q$, $q$WITH p AS (SELECT customer_id, MIN(sale_date) AS primeira FROM sales GROUP BY customer_id),
n AS (SELECT to_char(primeira, 'YYYY-MM') AS mes, COUNT(*) AS novos FROM p GROUP BY 1),
meses AS (SELECT DISTINCT to_char(sale_date, 'YYYY-MM') AS mes FROM sales)
SELECT meses.mes,
       SUM(COALESCE(n.novos, 0)) OVER (ORDER BY meses.mes ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS clientes_acumulados
FROM meses LEFT JOIN n ON n.mes = meses.mes

Contar cada cliente só no mês de estreia transforma um COUNT(DISTINCT) acumulado numa soma acumulada simples. Março, maio e junho não têm clientes novos, mas precisam aparecer com o mesmo acumulado do mês anterior.$q$),
  ($q$sql-window-frames-m6-e4$q$, $q$WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2)
SELECT store_id, mes,
       SUM(faturamento) OVER (PARTITION BY store_id ORDER BY mes
                              ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING) AS restante
FROM m

A moldura começa na linha atual e vai até o fim da partição. No primeiro mês, restante é o semestre inteiro da loja; no último, só o próprio mês.$q$),
  ($q$sql-window-frames-m6-e5$q$, $q$SELECT sale_id, ROUND(100.0 * total / MAX(total) OVER (PARTITION BY seller_id), 2) AS pct_do_maximo
FROM sales

Sem ORDER BY, a moldura é a partição inteira e o MAX é o do semestre. Com ORDER BY sale_date, cada venda seria comparada só com o máximo até ela, e a primeira venda de cada vendedor teria sempre 100%.$q$),
  ($q$sql-window-frames-m6-e6$q$, $q$A moldura RANGE inclui todas as vendas com sale_date entre 2026-02-08 e 2026-02-14, inclusive, e todas as vendas de 2026-02-14 são pares entre si. São as vendas 23 a 32: 10 vendas. Com ROWS BETWEEN 6 PRECEDING seriam sempre 7 linhas, independentemente das datas.$q$),
  ($q$sql-window-frames-m7-e1$q$, $q$WITH meses AS (SELECT generate_series(DATE '2026-01-01', DATE '2026-06-01', INTERVAL '1 month')::date AS m), grade AS (SELECT st.store_id, meses.m FROM stores st CROSS JOIN meses), f AS (SELECT store_id, date_trunc('month', sale_date)::date AS m, SUM(total) AS fat FROM sales GROUP BY 1, 2), g AS (SELECT grade.store_id, grade.m, COALESCE(f.fat, 0) AS fat FROM grade LEFT JOIN f ON f.store_id = grade.store_id AND f.m = grade.m)
SELECT store_id, to_char(m, 'YYYY-MM') AS mes, fat AS faturamento,
       SUM(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado
FROM g

Com a grade, a loja 5 em junho e a loja 6 em março aparecem com faturamento 0 e o acumulado repetido do mês anterior, o que deixa o painel completo e comparável entre lojas.$q$),
  ($q$sql-window-frames-m7-e2$q$, $q$WITH meses AS (SELECT generate_series(DATE '2026-01-01', DATE '2026-06-01', INTERVAL '1 month')::date AS m), grade AS (SELECT st.store_id, meses.m FROM stores st CROSS JOIN meses), f AS (SELECT store_id, date_trunc('month', sale_date)::date AS m, SUM(total) AS fat FROM sales GROUP BY 1, 2), g AS (SELECT grade.store_id, grade.m, COALESCE(f.fat, 0) AS fat FROM grade LEFT JOIN f ON f.store_id = grade.store_id AND f.m = grade.m)
SELECT store_id, to_char(m, 'YYYY-MM') AS mes,
       ROUND(AVG(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_movel_3
FROM g

Com uma linha por mês, ROWS BETWEEN 2 PRECEDING equivale a 3 meses do calendário. O 0 de março da loja 6 puxa a média para baixo, como deve ser: a loja realmente não vendeu.$q$),
  ($q$sql-window-frames-m7-e3$q$, $q$WITH meses AS (SELECT generate_series(DATE '2026-01-01', DATE '2026-06-01', INTERVAL '1 month')::date AS m), grade AS (SELECT st.store_id, meses.m FROM stores st CROSS JOIN meses), f AS (SELECT store_id, date_trunc('month', sale_date)::date AS m, SUM(total) AS fat FROM sales GROUP BY 1, 2), g AS (SELECT grade.store_id, grade.m, COALESCE(f.fat, 0) AS fat FROM grade LEFT JOIN f ON f.store_id = grade.store_id AND f.m = grade.m),
s AS (SELECT store_id, m, SUM(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS soma_3 FROM g),
r AS (SELECT store_id, m, soma_3, ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY soma_3 DESC) AS rn
      FROM s WHERE m >= DATE '2026-03-01')
SELECT store_id, to_char(m, 'YYYY-MM') AS mes_fim, soma_3 FROM r WHERE rn = 1

O filtro por março fica depois da soma: se viesse antes, janeiro e fevereiro sairiam da moldura de março. Na loja 6, a melhor janela é a que termina em março (janeiro a março), mesmo com março zerado.$q$),
  ($q$sql-window-frames-m7-e4$q$, $q$WITH meses AS (SELECT generate_series(DATE '2026-01-01', DATE '2026-06-01', INTERVAL '1 month')::date AS m), grade AS (SELECT st.store_id, meses.m FROM stores st CROSS JOIN meses), f AS (SELECT store_id, date_trunc('month', sale_date)::date AS m, SUM(total) AS fat FROM sales GROUP BY 1, 2), g AS (SELECT grade.store_id, grade.m, COALESCE(f.fat, 0) AS fat FROM grade LEFT JOIN f ON f.store_id = grade.store_id AND f.m = grade.m),
v AS (SELECT store_id, fat, LAG(fat) OVER (PARTITION BY store_id ORDER BY m) AS ant FROM g)
SELECT store_id, COUNT(*) FILTER (WHERE fat < ant) AS meses_em_queda
FROM v GROUP BY store_id

Janeiro tem ant NULL e a comparação não é verdadeira, então ele não conta. Sem a grade, os zeros da loja 5 em junho e da loja 6 em março não seriam contados como queda.$q$),
  ($q$sql-window-frames-m7-e5$q$, $q$WITH meses AS (SELECT generate_series(DATE '2026-01-01', DATE '2026-06-01', INTERVAL '1 month')::date AS m), grade AS (SELECT st.store_id, meses.m FROM stores st CROSS JOIN meses), f AS (SELECT store_id, date_trunc('month', sale_date)::date AS m, SUM(total) AS fat FROM sales GROUP BY 1, 2), g AS (SELECT grade.store_id, grade.m, COALESCE(f.fat, 0) AS fat FROM grade LEFT JOIN f ON f.store_id = grade.store_id AND f.m = grade.m),
p AS (SELECT store_id, m, fat,
             SUM(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado,
             AVG(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS mm,
             LAG(fat) OVER (PARTITION BY store_id ORDER BY m) AS ant
      FROM g)
SELECT store_id, fat AS faturamento_junho, acumulado, ROUND(mm, 2) AS media_3m,
       ROUND(100.0 * (fat - ant) / NULLIF(ant, 0), 2) AS variacao_pct
FROM p WHERE m = DATE '2026-06-01'

As janelas enxergam o semestre porque o filtro de junho vem depois delas. A loja 5 aparece com faturamento 0 e variação de -100% graças à grade.$q$),
  ($q$sql-window-frames-m7-e6$q$, $q$Zero de faturamento num mês inteiro é o sinal mais forte de problema operacional. A loja 3 caiu sobre um maio excepcional, mas mantém a maior média de 3 meses. Os 1395% da loja 4 vêm de uma base de 136,50 em maio, e sua média de 3 meses (858,13) é mediana. Variações grandes sobre bases pequenas pedem a média móvel ao lado.$q$),
  ($q$sql-cohorts-m1-e1$q$, $q$SELECT customer_id, MIN(sale_date) AS primeira_compra
FROM sales
GROUP BY customer_id
ORDER BY primeira_compra, customer_id

MIN(sale_date) por cliente devolve a data do nascimento de cada um na base de vendas. Como vários clientes podem começar no mesmo dia, o customer_id fecha o desempate e deixa a ordem determinística.$q$),
  ($q$sql-cohorts-m1-e2$q$, $q$SELECT customer_id, sale_id, product_id
FROM (
  SELECT customer_id, sale_id, product_id,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS n
  FROM sales
) t
WHERE n = 1

ROW_NUMBER com o desempate por sale_id garante uma única primeira venda por cliente, mesmo que o cliente tenha comprado duas vezes no mesmo dia. Filtrar n = 1 em uma consulta externa é necessário, porque o WHERE não enxerga o resultado da janela.$q$),
  ($q$sql-cohorts-m1-e3$q$, $q$A coorte da primeira compra isola quem já é comprador e mede a volta. A coorte por cadastro mistura quem nunca comprou e responde outra pergunta (ativação). As duas são válidas, mas para perguntas diferentes: escolher a coorte é escolher o que se mede.$q$),
  ($q$sql-cohorts-m1-e4$q$, $q$Só os clientes 1 (3 de janeiro) e 16 (4 de janeiro) nasceram em janeiro. Os clientes 9 e 12 pertencem à coorte de fevereiro e o cliente 5, à de abril.$q$),
  ($q$sql-cohorts-m1-e5$q$, $q$SELECT c.customer_id, c.joined_on,
       MIN(s.sale_date) - c.joined_on AS dias_ate_primeira
FROM customers c
JOIN sales s ON s.customer_id = c.customer_id
GROUP BY c.customer_id, c.joined_on
ORDER BY c.customer_id

Agrupar também por joined_on mantém a coluna disponível sem agregá-la, e a subtração entre MIN(sale_date) e joined_on dá a espera em dias. Quem nunca comprou fica fora por causa do JOIN comum.$q$),
  ($q$sql-cohorts-m1-e6$q$, $q$SELECT c.tier,
       COUNT(*) AS cadastrados,
       COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)) AS compradores,
       ROUND(100.0 * COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)) / COUNT(*), 1) AS pct_ativados
FROM customers c
GROUP BY c.tier

Esta é a taxa de ativação: da coorte de cadastro, quantos chegaram a comprar. O EXISTS evita contar um cliente uma vez por venda, e o FILTER põe cadastrados e compradores na mesma linha.$q$),
  ($q$sql-cohorts-m2-e1$q$, $q$WITH primeira AS (
  SELECT customer_id,
         MIN(sale_date) AS primeira_data,
         to_char(MIN(sale_date), 'YYYY-MM') AS coorte
  FROM sales
  GROUP BY customer_id
)
SELECT coorte, COUNT(*) AS clientes
FROM primeira
GROUP BY coorte
ORDER BY coorte

O primeiro nível tem uma linha por cliente (granularidade de cliente); o segundo agrupa essas linhas por mês. Contar direto em sales por mês daria o número de vendas ou de clientes ativos, não o de novos.$q$),
  ($q$sql-cohorts-m2-e2$q$, $q$WITH primeira AS (
  SELECT customer_id,
         MIN(sale_date) AS primeira_data,
         to_char(MIN(sale_date), 'YYYY-MM') AS coorte
  FROM sales
  GROUP BY customer_id
)
SELECT p.coorte,
       COUNT(DISTINCT s.customer_id) AS clientes,
       COUNT(*) AS compras,
       SUM(s.total) AS receita,
       ROUND(SUM(s.total) / COUNT(DISTINCT s.customer_id), 2) AS receita_por_cliente
FROM sales s
JOIN primeira p ON p.customer_id = s.customer_id
GROUP BY p.coorte
ORDER BY p.coorte

O JOIN anexa a coorte a cada venda, e o GROUP BY por coorte soma tudo o que a geração comprou ao longo do tempo, não só no mês de nascimento. Dividir por clientes distintos (e não por vendas) dá a receita por cliente da coorte.$q$),
  ($q$sql-cohorts-m2-e3$q$, $q$WITH primeira AS (
  SELECT customer_id,
         MIN(sale_date) AS primeira_data,
         to_char(MIN(sale_date), 'YYYY-MM') AS coorte
  FROM sales
  GROUP BY customer_id
),
ativos AS (
  SELECT DISTINCT customer_id, to_char(sale_date, 'YYYY-MM') AS mes
  FROM sales
)
SELECT a.mes,
       COUNT(*) FILTER (WHERE a.mes = p.coorte) AS novos,
       COUNT(*) FILTER (WHERE a.mes > p.coorte) AS recorrentes
FROM ativos a
JOIN primeira p ON p.customer_id = a.customer_id
GROUP BY a.mes
ORDER BY a.mes

O DISTINCT leva a granularidade para (cliente, mês), e dois FILTER classificam cada par como novo ou recorrente. Como os meses estão em texto AAAA-MM, a comparação alfabética coincide com a cronológica.$q$),
  ($q$sql-cohorts-m2-e4$q$, $q$WITH primeira AS (
  SELECT customer_id,
         MIN(sale_date) AS primeira_data,
         to_char(MIN(sale_date), 'YYYY-MM') AS coorte
  FROM sales
  GROUP BY customer_id
)
SELECT c.tier,
       COUNT(*) FILTER (WHERE p.coorte = '2026-01') AS jan,
       COUNT(*) FILTER (WHERE p.coorte = '2026-02') AS fev,
       COUNT(*) FILTER (WHERE p.coorte NOT IN ('2026-01', '2026-02')) AS outros
FROM primeira p
JOIN customers c ON c.customer_id = p.customer_id
GROUP BY c.tier

A tabela cruzada tier por coorte mostra se algum segmento nasceu mais tarde que os outros. As três colunas particionam os compradores, então a soma delas por nível é o número de compradores do nível.$q$),
  ($q$sql-cohorts-m2-e5$q$, $q$Ativos = novos + recorrentes. A diferença 13 - 4 = 9 são os recorrentes, isto é, clientes que voltaram. Os perdidos em fevereiro seriam os 12 de janeiro que não compraram de novo, o que exige comparar as duas listas de clientes.$q$),
  ($q$sql-cohorts-m2-e6$q$, $q$WITH primeira AS (
  SELECT customer_id,
         MIN(sale_date) AS primeira_data,
         to_char(MIN(sale_date), 'YYYY-MM') AS coorte
  FROM sales
  GROUP BY customer_id
)
SELECT p.coorte, SUM(s.total) AS receita_primeiro_mes
FROM sales s
JOIN primeira p ON p.customer_id = s.customer_id
WHERE to_char(s.sale_date, 'YYYY-MM') = p.coorte
GROUP BY p.coorte
ORDER BY p.coorte

A comparação entre o mês da venda e o mês da coorte seleciona só o primeiro mês de vida. É a base do cálculo do valor inicial de uma geração, que depois se compara à receita dos meses seguintes.$q$),
  ($q$sql-cohorts-m3-e1$q$, $q$WITH primeira AS (
  SELECT customer_id,
         MIN(sale_date) AS primeira_data,
         to_char(MIN(sale_date), 'YYYY-MM') AS coorte
  FROM sales
  GROUP BY customer_id
)
SELECT s.sale_id, s.customer_id,
       (EXTRACT(YEAR FROM s.sale_date) - EXTRACT(YEAR FROM p.primeira_data)) * 12 + EXTRACT(MONTH FROM s.sale_date) - EXTRACT(MONTH FROM p.primeira_data) AS mes_indice
FROM sales s
JOIN primeira p ON p.customer_id = s.customer_id
WHERE s.customer_id = 15

A diferença de meses de calendário não depende do dia dentro do mês: uma compra em 1º de fevereiro de quem começou em 31 de janeiro tem índice 1. Dividir a diferença em dias por 30 daria resultados deslocados.$q$),
  ($q$sql-cohorts-m3-e2$q$, $q$WITH primeira AS (
  SELECT customer_id,
         MIN(sale_date) AS primeira_data,
         to_char(MIN(sale_date), 'YYYY-MM') AS coorte
  FROM sales
  GROUP BY customer_id
)
SELECT p.coorte,
       (EXTRACT(YEAR FROM s.sale_date) - EXTRACT(YEAR FROM p.primeira_data)) * 12 + EXTRACT(MONTH FROM s.sale_date) - EXTRACT(MONTH FROM p.primeira_data) AS mes_indice,
       COUNT(DISTINCT s.customer_id) AS clientes
FROM sales s
JOIN primeira p ON p.customer_id = s.customer_id
GROUP BY p.coorte, mes_indice
ORDER BY p.coorte, mes_indice

Em mes_indice 0, a contagem é o tamanho da coorte (todo cliente compra no mês de nascimento). Nos índices seguintes, é quantos voltaram a comprar naquele mês de idade. Sem DISTINCT, as compras repetidas inflariam a matriz.$q$),
  ($q$sql-cohorts-m3-e3$q$, $q$WITH primeira AS (
  SELECT customer_id,
         MIN(sale_date) AS primeira_data,
         to_char(MIN(sale_date), 'YYYY-MM') AS coorte
  FROM sales
  GROUP BY customer_id
)
SELECT p.coorte,
       (EXTRACT(YEAR FROM s.sale_date) - EXTRACT(YEAR FROM p.primeira_data)) * 12 + EXTRACT(MONTH FROM s.sale_date) - EXTRACT(MONTH FROM p.primeira_data) AS mes_indice,
       COUNT(DISTINCT s.customer_id) AS clientes
FROM sales s
JOIN primeira p ON p.customer_id = s.customer_id
GROUP BY p.coorte, mes_indice

O índice precisa ser relativo à coorte. Com o "menos 1" fixo, a coorte de fevereiro começaria no índice 1 e a de abril no 3, e as colunas da matriz deixariam de significar a mesma idade. Corrigido, todo mes_indice 0 é o mês de nascimento.$q$),
  ($q$sql-cohorts-m3-e4$q$, $q$Índice 3 corresponde a abril para a coorte de janeiro, e a tabela mostra 10 clientes ativos. Note que 10 é maior que 8 (índice 2): clientes podem sumir e voltar, então a curva de clientes ativos por mês não precisa ser decrescente.$q$),
  ($q$sql-cohorts-m3-e5$q$, $q$Se o índice 0 não for igual ao tamanho da coorte, a matriz foi mal construída (coorte ou índice errados). Esse é um excelente teste de validação antes de calcular percentuais de retenção.$q$),
  ($q$sql-cohorts-m3-e6$q$, $q$WITH primeira AS (
  SELECT customer_id,
         MIN(sale_date) AS primeira_data,
         to_char(MIN(sale_date), 'YYYY-MM') AS coorte
  FROM sales
  GROUP BY customer_id
),
ativos AS (
  SELECT p.coorte, (EXTRACT(YEAR FROM s.sale_date) - EXTRACT(YEAR FROM p.primeira_data)) * 12 + EXTRACT(MONTH FROM s.sale_date) - EXTRACT(MONTH FROM p.primeira_data) AS mes_indice, COUNT(DISTINCT s.customer_id) AS clientes
  FROM sales s
  JOIN primeira p ON p.customer_id = s.customer_id
  GROUP BY p.coorte, (EXTRACT(YEAR FROM s.sale_date) - EXTRACT(YEAR FROM p.primeira_data)) * 12 + EXTRACT(MONTH FROM s.sale_date) - EXTRACT(MONTH FROM p.primeira_data)
)
SELECT coorte,
       COALESCE(SUM(clientes) FILTER (WHERE mes_indice = 0), 0) AS m0,
       COALESCE(SUM(clientes) FILTER (WHERE mes_indice = 1), 0) AS m1,
       COALESCE(SUM(clientes) FILTER (WHERE mes_indice = 2), 0) AS m2,
       COALESCE(SUM(clientes) FILTER (WHERE mes_indice = 3), 0) AS m3
FROM ativos
WHERE coorte IN ('2026-01', '2026-02')
GROUP BY coorte

Girar o formato longo para largo é a mesma tabela cruzada de antes: FILTER por idade. O COALESCE garante 0 quando uma coorte não tem linha em uma idade, o que ocorre quando ninguém comprou naquele mês.$q$),
  ($q$sql-cohorts-m4-e1$q$, $q$WITH primeira AS (
  SELECT customer_id,
         MIN(sale_date) AS primeira_data,
         to_char(MIN(sale_date), 'YYYY-MM') AS coorte
  FROM sales
  GROUP BY customer_id
),
ativos AS (
  SELECT p.coorte, (EXTRACT(YEAR FROM s.sale_date) - EXTRACT(YEAR FROM p.primeira_data)) * 12 + EXTRACT(MONTH FROM s.sale_date) - EXTRACT(MONTH FROM p.primeira_data) AS mes_indice, COUNT(DISTINCT s.customer_id) AS clientes
  FROM sales s
  JOIN primeira p ON p.customer_id = s.customer_id
  GROUP BY p.coorte, (EXTRACT(YEAR FROM s.sale_date) - EXTRACT(YEAR FROM p.primeira_data)) * 12 + EXTRACT(MONTH FROM s.sale_date) - EXTRACT(MONTH FROM p.primeira_data)
)
SELECT coorte, mes_indice, clientes,
       ROUND(100.0 * clientes / FIRST_VALUE(clientes) OVER (PARTITION BY coorte ORDER BY mes_indice), 1) AS pct_retencao
FROM ativos
ORDER BY coorte, mes_indice

FIRST_VALUE por coorte, ordenado pelo índice, devolve o valor do índice 0, que é o tamanho da coorte. Dividir cada linha por ele dá a retenção; o índice 0 sempre vale 100%. Aqui a ordenação precisa vir dentro do OVER.$q$),
  ($q$sql-cohorts-m4-e2$q$, $q$WITH primeira AS (
  SELECT customer_id,
         MIN(sale_date) AS primeira_data,
         to_char(MIN(sale_date), 'YYYY-MM') AS coorte
  FROM sales
  GROUP BY customer_id
),
ativos AS (
  SELECT p.coorte, (EXTRACT(YEAR FROM s.sale_date) - EXTRACT(YEAR FROM p.primeira_data)) * 12 + EXTRACT(MONTH FROM s.sale_date) - EXTRACT(MONTH FROM p.primeira_data) AS mes_indice, COUNT(DISTINCT s.customer_id) AS clientes
  FROM sales s
  JOIN primeira p ON p.customer_id = s.customer_id
  GROUP BY p.coorte, (EXTRACT(YEAR FROM s.sale_date) - EXTRACT(YEAR FROM p.primeira_data)) * 12 + EXTRACT(MONTH FROM s.sale_date) - EXTRACT(MONTH FROM p.primeira_data)
)
SELECT coorte,
       SUM(clientes) FILTER (WHERE mes_indice = 0) AS tamanho,
       COALESCE(SUM(clientes) FILTER (WHERE mes_indice = 1), 0) AS voltaram_m1,
       ROUND(100.0 * COALESCE(SUM(clientes) FILTER (WHERE mes_indice = 1), 0) / SUM(clientes) FILTER (WHERE mes_indice = 0), 1) AS pct_m1
FROM ativos
GROUP BY coorte
ORDER BY coorte

A coorte de abril, com um único cliente, aparece com 0 de retorno (sem linha de índice 1). Sem o COALESCE o resultado seria NULL, que no painel parece "sem dado" em vez de "ninguém voltou". As diferenças de significado importam.$q$),
  ($q$sql-cohorts-m4-e3$q$, $q$WITH primeira AS (
  SELECT customer_id,
         MIN(sale_date) AS primeira_data,
         to_char(MIN(sale_date), 'YYYY-MM') AS coorte
  FROM sales
  GROUP BY customer_id
),
ativos AS (
  SELECT p.coorte, (EXTRACT(YEAR FROM s.sale_date) - EXTRACT(YEAR FROM p.primeira_data)) * 12 + EXTRACT(MONTH FROM s.sale_date) - EXTRACT(MONTH FROM p.primeira_data) AS mes_indice, COUNT(DISTINCT s.customer_id) AS clientes
  FROM sales s
  JOIN primeira p ON p.customer_id = s.customer_id
  GROUP BY p.coorte, (EXTRACT(YEAR FROM s.sale_date) - EXTRACT(YEAR FROM p.primeira_data)) * 12 + EXTRACT(MONTH FROM s.sale_date) - EXTRACT(MONTH FROM p.primeira_data)
)
SELECT coorte, mes_indice,
       ROUND(100.0 * clientes / FIRST_VALUE(clientes) OVER (PARTITION BY coorte ORDER BY mes_indice), 1) AS pct_retencao
FROM ativos

PARTITION BY mes_indice compara coortes entre si (participação), enquanto a retenção compara uma coorte consigo mesma ao longo do tempo (PARTITION BY coorte, dividido pelo valor inicial). Mudar a partição muda a pergunta.$q$),
  ($q$sql-cohorts-m4-e4$q$, $q$Janeiro reteve 9/12 = 75% e fevereiro, 2/4 = 50%, uma diferença de 25 pontos percentuais. Com apenas 4 clientes, cada pessoa de fevereiro vale 25 pontos: a diferença pode ser ruído, não tendência.$q$),
  ($q$sql-cohorts-m4-e5$q$, $q$Percentuais de grupos muito pequenos oscilam brutalmente. Mostrar sempre o tamanho da coorte ao lado da taxa evita decisões baseadas em ruído. Aqui, o certo é pedir mais dados antes de cancelar.$q$),
  ($q$sql-cohorts-m4-e6$q$, $q$WITH primeira AS (
  SELECT customer_id,
         MIN(sale_date) AS primeira_data,
         to_char(MIN(sale_date), 'YYYY-MM') AS coorte
  FROM sales
  GROUP BY customer_id
)
SELECT p.coorte,
       COUNT(DISTINCT p.customer_id) AS tamanho,
       COUNT(DISTINCT s.customer_id) FILTER (WHERE to_char(s.sale_date, 'YYYY-MM') > p.coorte) AS voltaram,
       ROUND(100.0 * COUNT(DISTINCT s.customer_id) FILTER (WHERE to_char(s.sale_date, 'YYYY-MM') > p.coorte) / COUNT(DISTINCT p.customer_id), 1) AS pct_voltaram
FROM primeira p
JOIN sales s ON s.customer_id = p.customer_id
GROUP BY p.coorte
ORDER BY p.coorte

Esta é a retenção acumulada ("pelo menos uma vez"), diferente da retenção mês a mês. Neste cadastro, as coortes de janeiro e fevereiro têm 100% e a de abril (só o cliente 5) tem 0%, o que mostra de novo o cuidado com coortes pequenas.$q$),
  ($q$sql-cohorts-m5-e1$q$, $q$SELECT sale_id, sale_date,
       sale_date - LAG(sale_date) OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS dias_desde_anterior
FROM sales
WHERE customer_id = 14
ORDER BY sale_date, sale_id

LAG olha a compra anterior dentro da partição do cliente, e a subtração das datas devolve os dias. O filtro do cliente 14 no WHERE é seguro aqui porque a partição já é por cliente (filtrar antes não altera a vizinhança das linhas do mesmo cliente).$q$),
  ($q$sql-cohorts-m5-e2$q$, $q$WITH intervalos AS (
  SELECT customer_id,
         sale_date - LAG(sale_date) OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS dias
  FROM sales
)
SELECT customer_id,
       COUNT(*) AS compras,
       ROUND(AVG(dias), 1) AS intervalo_medio
FROM intervalos
GROUP BY customer_id
HAVING COUNT(*) >= 2

A média ignora o NULL da primeira compra, e COUNT(*) conta todas as linhas, incluindo a primeira. Por isso o HAVING COUNT(*) >= 2 elimina quem tem uma só compra (cliente 5), que não tem intervalo algum.$q$),
  ($q$sql-cohorts-m5-e3$q$, $q$WITH ordenadas AS (
  SELECT customer_id, sale_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS n
  FROM sales
)
SELECT b.customer_id,
       b.sale_date AS segunda_compra,
       b.sale_date - a.sale_date AS dias_ate_segunda
FROM ordenadas a
JOIN ordenadas b ON b.customer_id = a.customer_id
WHERE a.n = 1 AND b.n = 2

O auto-join entre as duas posições da mesma numeração coloca primeira e segunda compra na mesma linha. Clientes sem segunda compra somem, o que é correto: não existe intervalo para eles.$q$),
  ($q$sql-cohorts-m5-e4$q$, $q$WITH por_cliente AS (
  SELECT customer_id, COUNT(*) AS compras
  FROM sales
  GROUP BY customer_id
)
SELECT c.tier,
       COUNT(*) AS compradores,
       COUNT(*) FILTER (WHERE pc.compras >= 2) AS recorrentes,
       ROUND(100.0 * COUNT(*) FILTER (WHERE pc.compras >= 2) / COUNT(*), 1) AS pct_recorrentes
FROM por_cliente pc
JOIN customers c ON c.customer_id = pc.customer_id
GROUP BY c.tier

Como a CTE tem uma linha por cliente, COUNT(*) na consulta final conta pessoas, e o FILTER separa as recorrentes. Contar direto em sales por tier daria vendas, e o mesmo cliente seria contado várias vezes.$q$),
  ($q$sql-cohorts-m5-e5$q$, $q$A média de 69,2 dias não descreve nenhum intervalo real do cliente: é efeito de um intervalo atípico (uma pausa longa). Para o ritmo habitual, a mediana (12) é mais representativa. Em dados de recompra, intervalos extremos são comuns.$q$),
  ($q$sql-cohorts-m5-e6$q$, $q$WITH intervalos AS (
  SELECT customer_id,
         sale_date - LAG(sale_date) OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS dias
  FROM sales
)
SELECT customer_id, MAX(dias) AS maior_intervalo
FROM intervalos
GROUP BY customer_id
HAVING MAX(dias) > 60
ORDER BY maior_intervalo DESC, customer_id

O HAVING age sobre o maior intervalo de cada cliente: quem passou de 60 dias aparece, com o tamanho da pausa. É o ponto de partida para identificar clientes que quase foram perdidos e voltaram.$q$),
  ($q$sql-cohorts-m6-e1$q$, $q$SELECT COUNT(DISTINCT customer_id) AS clientes_ativos
FROM sales
WHERE sale_date > (SELECT MAX(sale_date) FROM sales) - 30

Contando o dia de hoje, uma janela de 30 dias abrange 30 datas: de hoje - 29 até hoje, e por isso a condição é "maior que hoje - 30". Usar >= hoje - 30 incluiria 31 datas. É o tipo de erro de uma unidade que passa despercebido sem teste.$q$),
  ($q$sql-cohorts-m6-e2$q$, $q$WITH ultima AS (
  SELECT customer_id, MAX(sale_date) AS ultima_compra
  FROM sales
  GROUP BY customer_id
), ref AS (
  SELECT MAX(sale_date) AS hoje FROM sales
)
SELECT CASE WHEN r.hoje - u.ultima_compra <= 29 THEN '0-29 dias'
            WHEN r.hoje - u.ultima_compra <= 59 THEN '30-59 dias'
            ELSE '60+ dias' END AS faixa,
       COUNT(*) AS clientes
FROM ultima u
CROSS JOIN ref r
GROUP BY 1

CASE avalia as condições em ordem, então basta escrever os limites superiores: o ELSE pega o que sobra. Reduzir a uma linha por cliente antes do CASE garante que a contagem fale de pessoas, e a data de referência vem dos dados.$q$),
  ($q$sql-cohorts-m6-e3$q$, $q$WITH ativos AS (
  SELECT DISTINCT customer_id, date_trunc('month', sale_date) AS mes
  FROM sales
)
SELECT to_char(a.mes, 'YYYY-MM') AS mes,
       COUNT(*) AS ativos,
       COUNT(ant.customer_id) AS voltaram
FROM ativos a
LEFT JOIN ativos ant ON ant.customer_id = a.customer_id
                    AND ant.mes = a.mes - INTERVAL '1 month'
GROUP BY a.mes
ORDER BY a.mes

O LEFT JOIN mantém todos os ativos do mês, e a coluna da CTE deslocada só é preenchida para quem também comprou no mês anterior. COUNT(coluna) ignora os NULL e conta exatamente os que voltaram. Em janeiro, ninguém tem mês anterior.$q$),
  ($q$sql-cohorts-m6-e4$q$, $q$SELECT customer_id,
       COUNT(DISTINCT date_trunc('month', sale_date)) AS meses_ativos
FROM sales
GROUP BY customer_id
HAVING COUNT(DISTINCT date_trunc('month', sale_date)) >= 5
ORDER BY meses_ativos DESC, customer_id

Truncar a data transforma cada compra em "o mês dela", e o DISTINCT elimina as repetições. Essa é a base de métricas como "meses ativos" e de definições de cliente fiel que não dependem do volume de compras.$q$),
  ($q$sql-cohorts-m6-e5$q$, $q$São 30 dias entre 29 de maio e 28 de junho. Com a janela de 30 dias contando hoje (de hoje - 29 até hoje), o cliente está fora: ele ficaria dentro só se tivesse comprado até 29 dias atrás. A janela de uma regra de negócio precisa ser explícita.$q$),
  ($q$sql-cohorts-m6-e6$q$, $q$SELECT customer_id,
       COUNT(*) AS compras,
       (SELECT MAX(sale_date) FROM sales) - MAX(sale_date) AS dias_sem_comprar
FROM sales
GROUP BY customer_id
HAVING COUNT(*) >= 3
   AND (SELECT MAX(sale_date) FROM sales) - MAX(sale_date) > 30
ORDER BY dias_sem_comprar DESC, customer_id

O HAVING combina um critério de frequência e um de recência, ambos calculados por cliente. A subconsulta escalar mantém a data de hoje atrelada aos dados, e não a um valor digitado que envelhece.$q$),
  ($q$sql-cohorts-m7-e1$q$, $q$WITH primeira AS (
  SELECT customer_id,
         MIN(sale_date) AS primeira_data,
         to_char(MIN(sale_date), 'YYYY-MM') AS coorte
  FROM sales
  GROUP BY customer_id
)
SELECT p.coorte,
       COUNT(DISTINCT p.customer_id) AS clientes,
       COALESCE(SUM(s.total) FILTER (WHERE (EXTRACT(YEAR FROM s.sale_date) - EXTRACT(YEAR FROM p.primeira_data)) * 12 + EXTRACT(MONTH FROM s.sale_date) - EXTRACT(MONTH FROM p.primeira_data) <= 2), 0) AS receita_3m,
       ROUND(COALESCE(SUM(s.total) FILTER (WHERE (EXTRACT(YEAR FROM s.sale_date) - EXTRACT(YEAR FROM p.primeira_data)) * 12 + EXTRACT(MONTH FROM s.sale_date) - EXTRACT(MONTH FROM p.primeira_data) <= 2), 0) / COUNT(DISTINCT p.customer_id), 2) AS receita_3m_por_cliente
FROM primeira p
JOIN sales s ON s.customer_id = p.customer_id
GROUP BY p.coorte
ORDER BY p.coorte

Esse é o início da análise de valor de vida (LTV): comparar o que cada geração gerou nos mesmos três meses de idade. O FILTER no numerador e a contagem sem filtro no denominador mantêm a comparação justa entre coortes que só têm 4 meses de dados e as que têm 6.$q$),
  ($q$sql-cohorts-m7-e2$q$, $q$WITH primeira AS (
  SELECT customer_id,
         MIN(sale_date) AS primeira_data,
         to_char(MIN(sale_date), 'YYYY-MM') AS coorte
  FROM sales
  GROUP BY customer_id
)
SELECT to_char(s.sale_date, 'YYYY-MM') AS mes,
       COALESCE(SUM(s.total) FILTER (WHERE to_char(s.sale_date, 'YYYY-MM') = p.coorte), 0) AS receita_novos,
       COALESCE(SUM(s.total) FILTER (WHERE to_char(s.sale_date, 'YYYY-MM') > p.coorte), 0) AS receita_recorrentes,
       ROUND(100.0 * COALESCE(SUM(s.total) FILTER (WHERE to_char(s.sale_date, 'YYYY-MM') = p.coorte), 0) / SUM(s.total), 1) AS pct_novos
FROM sales s
JOIN primeira p ON p.customer_id = s.customer_id
GROUP BY 1
ORDER BY 1

Cada venda cai em exatamente um dos grupos, então as duas colunas somam a receita do mês. Em março, nenhum cliente novo entra e a receita é toda de recorrentes: sem o COALESCE, esse zero apareceria como NULL.$q$),
  ($q$sql-cohorts-m7-e3$q$, $q$Pegar só dois pontos de uma curva que oscila leva a conclusões opostas dependendo da escolha. Além disso, o período mais recente costuma estar incompleto. Uma resposta honesta descreve a variação e diz o que falta para concluir.$q$),
  ($q$sql-cohorts-m7-e4$q$, $q$WITH primeira AS (
  SELECT customer_id,
         MIN(sale_date) AS primeira_data,
         to_char(MIN(sale_date), 'YYYY-MM') AS coorte
  FROM sales
  GROUP BY customer_id
),
ativos AS (
  SELECT p.coorte, (EXTRACT(YEAR FROM s.sale_date) - EXTRACT(YEAR FROM p.primeira_data)) * 12 + EXTRACT(MONTH FROM s.sale_date) - EXTRACT(MONTH FROM p.primeira_data) AS mes_indice, COUNT(DISTINCT s.customer_id) AS clientes
  FROM sales s
  JOIN primeira p ON p.customer_id = s.customer_id
  GROUP BY p.coorte, (EXTRACT(YEAR FROM s.sale_date) - EXTRACT(YEAR FROM p.primeira_data)) * 12 + EXTRACT(MONTH FROM s.sale_date) - EXTRACT(MONTH FROM p.primeira_data)
)
SELECT coorte,
       ROUND(100.0 * SUM(clientes) FILTER (WHERE mes_indice = 1) / SUM(clientes) FILTER (WHERE mes_indice = 0), 1) AS pct_m1,
       ROUND(100.0 * SUM(clientes) FILTER (WHERE mes_indice = 2) / SUM(clientes) FILTER (WHERE mes_indice = 0), 1) AS pct_m2,
       ROUND(100.0 * SUM(clientes) FILTER (WHERE mes_indice = 3) / SUM(clientes) FILTER (WHERE mes_indice = 0), 1) AS pct_m3
FROM ativos
WHERE coorte IN ('2026-01', '2026-02')
GROUP BY coorte

Colocar as coortes lado a lado nas mesmas idades é a comparação que a matriz permite: comparar a coorte de fevereiro no mês 3 com a de janeiro no mês 3, e não com o mesmo mês de calendário. Lembre que fevereiro tem apenas 4 clientes.$q$),
  ($q$sql-cohorts-m7-e5$q$, $q$Uma regra única de 30 dias trata igual clientes com ritmos muito diferentes. Combinar recência com frequência, valor e intervalo habitual evita incomodar quem está dentro do seu ritmo e prioriza quem realmente se afastou.$q$),
  ($q$sql-cohorts-m7-e6$q$, $q$WITH resumo AS (
  SELECT customer_id,
         to_char(MIN(sale_date), 'YYYY-MM') AS coorte,
         COUNT(*) AS compras,
         SUM(total) AS receita,
         MAX(sale_date) AS ultima_compra
  FROM sales
  GROUP BY customer_id
), ref AS (
  SELECT MAX(sale_date) AS hoje FROM sales
)
SELECT r.customer_id, r.coorte, r.compras, r.receita, r.ultima_compra,
       ref.hoje - r.ultima_compra AS dias_sem_comprar,
       CASE WHEN ref.hoje - r.ultima_compra <= 29 THEN 'ativo' ELSE 'em risco' END AS status
FROM resumo r
CROSS JOIN ref

O retrato junta coorte, frequência, valor e recência numa tabela que pode ir direto para uma decisão. Separar a agregação (CTE por cliente) do cálculo de status mantém a consulta legível e permite mudar a regra de negócio em um só lugar.$q$),
  ($q$sql-dirty-data-m1-e1$q$, $q$SELECT COUNT(*) AS total,
       COUNT(NULLIF(TRIM(email), '')) AS com_email,
       COUNT(DISTINCT LOWER(NULLIF(TRIM(email), ''))) AS emails_distintos
FROM clients

NULLIF(TRIM(email), '') converte o vazio em NULL, e só então o COUNT o ignora. Padronizar com LOWER e TRIM antes do DISTINCT junta 'bram@guilda.el', 'Bram@Guilda.el' e ' bram@guilda.el', que são a mesma pessoa.$q$),
  ($q$sql-dirty-data-m1-e2$q$, $q$SELECT COUNT(*) AS lancamentos,
       COUNT(DISTINCT order_ref) AS pedidos,
       COUNT(*) FILTER (WHERE client_id IS NULL) AS sem_cliente,
       COUNT(*) - COUNT(amount) AS sem_valor
FROM orders

Há mais lançamentos (77) do que pedidos (70): é o primeiro sinal de importação duplicada. COUNT(*) - COUNT(amount) mede os NULLs de amount sem precisar de outro filtro.$q$),
  ($q$sql-dirty-data-m1-e3$q$, $q$COUNT(email) só descarta NULL: um email '' entra na conta. E o DISTINCT compara o texto exato, então 'bram@guilda.el' e 'Bram@Guilda.el' contam como dois. O perfil confiável usa NULLIF(TRIM(email), '') e LOWER antes de contar: 21 preenchidos e 17 emails distintos.$q$),
  ($q$sql-dirty-data-m1-e4$q$, $q$SELECT status AS status_original, LOWER(TRIM(status)) AS status_padrao, COUNT(*) AS lancamentos
FROM orders
GROUP BY status

A tabela de-para mostra que sete grafias se reduzem a três status reais. LOWER resolve 'PAGO' e 'Cancelado', e TRIM resolve 'Pago ' e 'pendente '; um sem o outro deixa variações para trás.$q$),
  ($q$sql-dirty-data-m1-e5$q$, $q$SELECT INITCAP(TRIM(category)) AS categoria, COUNT(DISTINCT category) AS grafias, COUNT(*) AS itens
FROM items
GROUP BY INITCAP(TRIM(category))

Agrupar pela expressão limpa junta 'ARMADURAS ' com 'Armaduras', e o COUNT(DISTINCT category) dentro do grupo revela quantas variações precisam ser corrigidas na origem. Sem o TRIM, 'ARMADURAS ' viraria 'Armaduras ' e formaria um grupo à parte.$q$),
  ($q$sql-dirty-data-m1-e6$q$, $q$SELECT EXTRACT(YEAR FROM order_date) AS ano, COUNT(*) AS lancamentos, MIN(order_date) AS primeira, MAX(order_date) AS ultima
FROM orders
GROUP BY EXTRACT(YEAR FROM order_date)
ORDER BY ano

O perfil revela 1900 (data de preenchimento padrão do sistema legado) e 2062 (2026 digitado com os dígitos trocados). Um filtro por mês esconderia esses casos; um perfil por ano os expõe.$q$),
  ($q$sql-dirty-data-m2-e1$q$, $q$SELECT client_id, INITCAP(TRIM(name)) AS nome
FROM clients

INITCAP resolve tanto 'doran velho' quanto 'FENRIK ALTO', e TRIM tira os espaços que fariam ' Cira Luzmar' parecer outra pessoa em comparações e agrupamentos.$q$),
  ($q$sql-dirty-data-m2-e2$q$, $q$SELECT client_id, INITCAP(NULLIF(NULLIF(TRIM(city), ''), 'N/A')) AS cidade
FROM clients

TRIM vem primeiro para que '  ' também vire vazio, e os dois NULLIF transformam os vazios disfarçados em NULL de verdade. Assim, COUNT, COALESCE e IS NULL passam a funcionar como esperado.$q$),
  ($q$sql-dirty-data-m2-e3$q$, $q$SELECT COALESCE(INITCAP(NULLIF(NULLIF(TRIM(city), ''), 'N/A')), 'Não informada') AS cidade, COUNT(*) AS clientes
FROM clients
GROUP BY 1

COALESCE só enxerga NULL. Por isso os dois NULLIF vêm antes: sem eles, '' e 'N/A' formariam grupos próprios e 'Não informada' ficaria com um cliente só.$q$),
  ($q$sql-dirty-data-m2-e4$q$, $q$NULL não é igual nem diferente de nada: city IN (...) e city = NULL dão desconhecido para o cliente sem cidade, e o WHERE o descarta. É preciso testar IS NULL à parte. A opção com COALESCE pega NULL e vazio, mas deixa 'N/A' de fora.$q$),
  ($q$sql-dirty-data-m2-e5$q$, $q$SELECT client_id, LOWER(NULLIF(TRIM(email), '')) AS email
FROM clients

Um email '' não serve para contato e confunde contagens. Convertê-lo em NULL faz com que ele seja tratado como ausente em todo o resto do processo.$q$),
  ($q$sql-dirty-data-m2-e6$q$, $q$SELECT client_id
FROM clients
WHERE LOWER(TRIM(email)) = LOWER(TRIM('  Bram@guilda.EL '))

A mesma pessoa tem três registros (2, 18 e 21), cada um com o email gravado de um jeito. Padronizar só um dos lados da comparação acharia, no máximo, um deles.$q$),
  ($q$sql-dirty-data-m3-e1$q$, $q$SELECT order_ref, COUNT(*) AS lancamentos
FROM orders
GROUP BY order_ref
HAVING COUNT(*) > 1

Sete pedidos têm dois lançamentos. Isso ainda não diz se são cópias idênticas ou versões diferentes do mesmo pedido: essa é a próxima pergunta.$q$),
  ($q$sql-dirty-data-m3-e2$q$, $q$SELECT order_ref, COUNT(*) AS copias
FROM orders
GROUP BY order_ref, client_id, item_code, order_date, quantity, amount, status
HAVING COUNT(*) > 1

Seis pedidos são cópias exatas. O G-1012 tem dois lançamentos, mas com status diferentes ('pendente' e depois 'pago'): é uma correção, e apagar 'qualquer um dos dois' poderia manter a versão errada.$q$),
  ($q$sql-dirty-data-m3-e3$q$, $q$SELECT DISTINCT ON (order_ref) entry_id, order_ref, status
FROM orders
ORDER BY order_ref, entry_id DESC

O ORDER BY decide qual linha o DISTINCT ON mantém: com entry_id DESC, o G-1012 fica com o lançamento 77, já 'pago'. A ordem ascendente manteria a versão 'pendente', que foi corrigida depois.$q$),
  ($q$sql-dirty-data-m3-e4$q$, $q$A soma ingênua dá 86928,30 e a soma com o lançamento mais recente de cada pedido dá 85158,30: diferença de 1770,00. São as cinco cópias pagas (G-1004, G-1029, G-1036, G-1044 e G-1066). O G-1012 não infla nada, porque só uma das suas versões está paga.$q$),
  ($q$sql-dirty-data-m3-e5$q$, $q$SELECT LOWER(TRIM(email)) AS email, MIN(client_id) AS id_principal, COUNT(*) AS registros
FROM clients
WHERE NULLIF(TRIM(email), '') IS NOT NULL
GROUP BY LOWER(TRIM(email))
HAVING COUNT(*) > 1

GROUP BY junta todos os NULL em um único grupo: sem o WHERE, Gaia e Tomas, que não têm email, apareceriam como uma 'duplicata'. A padronização é o que revela Bram (três registros), Cira e Hugo.$q$),
  ($q$sql-dirty-data-m3-e6$q$, $q$SELECT client_id,
       CASE WHEN NULLIF(TRIM(email), '') IS NULL THEN client_id
            ELSE MIN(client_id) OVER (PARTITION BY LOWER(TRIM(email)))
       END AS id_canonico
FROM clients

PARTITION BY coloca todos os NULL na mesma partição, então Tomas (24) seria 'fundido' com Gaia (7) só porque os dois não têm email. O CASE impede que a ausência de dado vire uma identidade compartilhada.$q$),
  ($q$sql-dirty-data-m4-e1$q$, $q$SELECT o.entry_id, o.client_id
FROM orders o
LEFT JOIN clients c ON c.client_id = o.client_id
WHERE c.client_id IS NULL
  AND o.client_id IS NOT NULL

O anti-join sozinho mistura órfãos (ids 99 e 77) com lançamentos sem cliente. São problemas diferentes, com tratamentos diferentes na origem, então vale separar.$q$),
  ($q$sql-dirty-data-m4-e2$q$, $q$SELECT DISTINCT o.item_code, i.item_code AS codigo_corrigido
FROM orders o
LEFT JOIN items i ON i.item_code = UPPER(TRIM(o.item_code))
WHERE o.item_code NOT IN (SELECT item_code FROM items)

Três dos quatro códigos são falsos órfãos ('p-03', ' P-05', 'P-07 '): recuperam o item ao padronizar. Só 'P-99' é órfão de verdade. NOT IN é seguro aqui porque items.item_code nunca é NULL.$q$),
  ($q$sql-dirty-data-m4-e3$q$, $q$Com LEFT JOIN nenhum pedido se perde, então a soma bate com o caixa, e o grupo 'Cliente desconhecido' mostra quanto dinheiro depende de correção no cadastro. O INNER JOIN some com o valor sem avisar; apagar ou reatribuir dados destrói a evidência e inventa informação.$q$),
  ($q$sql-dirty-data-m4-e4$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC)
SELECT COALESCE(INITCAP(TRIM(c.name)), 'Cliente desconhecido') AS cliente, SUM(u.amount) AS faturamento
FROM ult u
LEFT JOIN clients c ON c.client_id = u.client_id
WHERE LOWER(TRIM(u.status)) = 'pago'
GROUP BY 1

O LEFT JOIN mantém os três pedidos pagos de clientes inexistentes no grupo 'Cliente desconhecido' (398,00), então a soma do relatório bate com o total pago. Agrupar pelo nome padronizado ainda junta os registros duplicados de Bram, Cira e Hugo.$q$),
  ($q$sql-dirty-data-m4-e5$q$, $q$WITH p AS (
  SELECT payment_id, order_ref,
         ROW_NUMBER() OVER (PARTITION BY order_ref ORDER BY payment_id) AS n
  FROM payments
)
SELECT payment_id,
       CASE WHEN NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref) THEN 'pedido inexistente'
            ELSE 'pagamento repetido' END AS motivo
FROM p
WHERE n > 1
   OR NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref)

Os pagamentos 48 e 49 apontam para pedidos que não existem, e o 47 paga de novo o G-1020. O primeiro pagamento de cada pedido continua válido; só o excedente é sinalizado.$q$),
  ($q$sql-dirty-data-m4-e6$q$, $q$Cinco pedidos perdem o cliente (ids 99 e 77 inexistentes e dois NULL) e quatro perdem o item ('p-03', ' P-05', 'P-07 ' e 'P-99'). Nenhum pedido tem os dois problemas, então são 9 pedidos fora do relatório, três deles só por causa de digitação.$q$),
  ($q$sql-dirty-data-m5-e1$q$, $q$SELECT payment_id,
       CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY')
            ELSE paid_on::date END AS data_pagamento
FROM payments

O CASE escolhe a conversão pelo formato do texto. Converter '15/01/2026' com cast direto ou com máscara de mês primeiro falha (não existe mês 15) ou, pior, troca dia e mês sem erro quando o dia é até 12.$q$),
  ($q$sql-dirty-data-m5-e2$q$, $q$SELECT payment_id,
       REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric AS valor
FROM payments

A mesma expressão serve aos dois formatos: no texto do sistema novo não há 'R$' nem vírgula, então os REPLACE não mudam nada. Isso só é seguro porque nenhum valor usa separador de milhar; com '1.200,00' a troca simples quebraria.$q$),
  ($q$sql-dirty-data-m5-e3$q$, $q$WITH p AS (
  SELECT CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY') ELSE paid_on::date END AS data_pagamento,
         REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric AS valor
  FROM payments
)
SELECT to_char(data_pagamento, 'YYYY-MM') AS mes, SUM(valor) AS recebido
FROM p
GROUP BY 1
ORDER BY 1

Agrupar pelo texto original (por exemplo, os 7 primeiros caracteres de paid_on) criaria grupos como '09/01/2'. Converter primeiro garante que os dois sistemas caiam no mesmo calendário.$q$),
  ($q$sql-dirty-data-m5-e4$q$, $q$A diferença de abril (cerca de 70 mil) é do tamanho de um único lançamento: G-1046, com 500 unidades a 140,00. Atrasos e conversões de data deslocam valores pequenos entre meses vizinhos, e as cópias já foram removidas ao usar só a versão mais recente. Um desvio desse tamanho pede uma checagem de valores fora de faixa.$q$),
  ($q$sql-dirty-data-m5-e5$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC),
pag AS (
  SELECT order_ref, SUM(REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric) AS pago
  FROM payments
  GROUP BY order_ref
)
SELECT u.order_ref, u.amount AS valor_pedido, COALESCE(p.pago, 0) AS valor_pago
FROM ult u
LEFT JOIN pag p ON p.order_ref = u.order_ref
WHERE LOWER(TRIM(u.status)) = 'pago'
  AND u.amount IS DISTINCT FROM COALESCE(p.pago, 0)

Agregar os pagamentos antes do JOIN evita o fan-out do G-1020, que foi pago duas vezes. IS DISTINCT FROM mantém o G-1060, cujo valor é NULL: com <>, a comparação daria desconhecido e ele sumiria da reconciliação.$q$),
  ($q$sql-dirty-data-m5-e6$q$, $q$Agregando os pagamentos por pedido (MIN da data convertida) e juntando com os 46 pedidos deduplicados que têm pagamento, a média de order_date até o pagamento é 2,46 dias. Sem agregar, o G-1020 entra duas vezes; sem deduplicar, as cópias da importação entram em dobro.$q$),
  ($q$sql-dirty-data-m6-e1$q$, $q$SELECT entry_id,
       CASE WHEN quantity <= 0 THEN 'quantidade inválida'
            WHEN quantity > 100 THEN 'quantidade suspeita'
            WHEN amount IS NULL THEN 'valor ausente'
            ELSE 'data fora do período' END AS problema
FROM orders
WHERE quantity <= 0 OR quantity > 100 OR amount IS NULL
   OR order_date < DATE '2026-01-01' OR order_date >= DATE '2027-01-01'

O ELSE é seguro porque o WHERE já garantiu que toda linha tem ao menos um problema. Um teste amount = NULL nunca seria verdadeiro e deixaria o G-1060 de fora.$q$),
  ($q$sql-dirty-data-m6-e2$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC)
SELECT ROUND(AVG(amount), 2) AS ticket_bruto,
       ROUND(AVG(amount) FILTER (WHERE quantity BETWEEN 1 AND 100
                                   AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'), 2) AS ticket_limpo
FROM ult
WHERE LOWER(TRIM(status)) = 'pago'

Um único lançamento de 70 mil multiplica o ticket médio. AVG já ignora o amount NULL, então ele não precisa de filtro extra, mas a média bruta mostra por que nenhum indicador deve ser publicado antes da checagem de faixa.$q$),
  ($q$sql-dirty-data-m6-e3$q$, $q$Sinalizar e excluir de forma explícita protege o relatório sem destruir a evidência. Corrigir no palpite inventa um dado; excluir em silêncio esconde o problema de quem lê; manter distorce todos os indicadores do mês. A correção definitiva cabe a quem conhece o pedido.$q$),
  ($q$sql-dirty-data-m6-e4$q$, $q$SELECT client_id, 'cadastro com data impossível' AS motivo
FROM clients
WHERE signup_date < DATE '2020-01-01' OR signup_date > DATE '2026-06-30'
UNION ALL
SELECT c.client_id, 'comprou antes de se cadastrar'
FROM clients c
WHERE EXISTS (
  SELECT 1 FROM orders o
  WHERE o.client_id = c.client_id
    AND o.order_date >= DATE '2026-01-01' AND o.order_date < DATE '2027-01-01'
    AND o.order_date < c.signup_date
)

A restrição a 2026 importa: sem ela, o pedido com a data de preenchimento 1900-01-01 acusaria a cliente 5 de comprar antes do cadastro, quando o erro está no pedido. Uma regra de qualidade não deve propagar o erro de outra.$q$),
  ($q$sql-dirty-data-m6-e5$q$, $q$SELECT c.client_id
FROM clients c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.client_id = c.client_id)

Orders tem lançamentos com client_id NULL. x NOT IN (..., NULL) equivale a x <> ... AND x <> NULL, e x <> NULL é desconhecido, então nenhum cliente passa. NOT EXISTS compara linha a linha e ignora os NULL.$q$),
  ($q$sql-dirty-data-m6-e6$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC),
canon AS (SELECT client_id, CASE WHEN NULLIF(TRIM(email), '') IS NULL THEN client_id ELSE MIN(client_id) OVER (PARTITION BY LOWER(TRIM(email))) END AS cliente FROM clients)
SELECT COUNT(DISTINCT u.client_id) AS registros, COUNT(DISTINCT k.cliente) AS pessoas
FROM ult u
JOIN canon k ON k.client_id = u.client_id
WHERE LOWER(TRIM(u.status)) = 'pago'

Contar client_id superestima a base de clientes, porque registros duplicados de uma mesma pessoa contam como pessoas diferentes. O INNER JOIN com o mapa já descarta os órfãos, como o enunciado pede.$q$),
  ($q$sql-dirty-data-m7-e1$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC),
validos AS (
  SELECT order_ref, client_id, UPPER(TRIM(item_code)) AS item_code, order_date, quantity, amount
  FROM ult
  WHERE LOWER(TRIM(status)) = 'pago'
    AND quantity BETWEEN 1 AND 100
    AND amount IS NOT NULL
    AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'
)
SELECT COALESCE(INITCAP(TRIM(i.category)), 'Sem categoria') AS categoria, SUM(v.amount) AS faturamento
FROM validos v
LEFT JOIN items i ON i.item_code = v.item_code
GROUP BY 1

Cada regra elimina um tipo de ruído numa etapa nomeada, o que deixa a consulta auditável. O código normalizado recupera os falsos órfãos, e o LEFT JOIN mantém o pedido do item 'P-99' visível em 'Sem categoria'.$q$),
  ($q$sql-dirty-data-m7-e2$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC),
validos AS (
  SELECT order_ref, client_id, UPPER(TRIM(item_code)) AS item_code, order_date, quantity, amount
  FROM ult
  WHERE LOWER(TRIM(status)) = 'pago'
    AND quantity BETWEEN 1 AND 100
    AND amount IS NOT NULL
    AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'
),
canon AS (SELECT client_id, CASE WHEN NULLIF(TRIM(email), '') IS NULL THEN client_id ELSE MIN(client_id) OVER (PARTITION BY LOWER(TRIM(email))) END AS cliente FROM clients)
SELECT CASE WHEN k.cliente IS NULL THEN 'Cliente desconhecido' ELSE COALESCE(INITCAP(NULLIF(NULLIF(TRIM(c.city), ''), 'N/A')), 'Não informada') END AS cidade,
       SUM(v.amount) AS faturamento
FROM validos v
LEFT JOIN canon k ON k.client_id = v.client_id
LEFT JOIN clients c ON c.client_id = k.cliente
GROUP BY 1

O teste de k.cliente IS NULL separa o pedido sem pessoa da pessoa sem cidade antes do COALESCE, que sozinho jogaria os dois casos no mesmo grupo. Os dois LEFT JOIN garantem que a soma das cidades bata com o total dos pedidos válidos.$q$),
  ($q$sql-dirty-data-m7-e3$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC),
validos AS (
  SELECT order_ref, client_id, UPPER(TRIM(item_code)) AS item_code, order_date, quantity, amount
  FROM ult
  WHERE LOWER(TRIM(status)) = 'pago'
    AND quantity BETWEEN 1 AND 100
    AND amount IS NOT NULL
    AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'
)
SELECT to_char(order_date, 'YYYY-MM') AS mes, COUNT(*) AS pedidos, SUM(amount) AS faturamento
FROM validos
GROUP BY 1
ORDER BY 1

Com as regras aplicadas antes, abril deixa de ter 70 mil e os meses 1900-01 e 2062-03 desaparecem. A limpeza toda está na CTE; a análise final é simples justamente por isso.$q$),
  ($q$sql-dirty-data-m7-e4$q$, $q$O lançamento de 500 unidades vale 70 mil sozinho, enquanto as cópias somam 1770 e a quantidade negativa tira 280. Pedidos de clientes inexistentes continuam no relatório limpo (como desconhecidos), e as grafias de status nunca transformaram cancelado em pago: o filtro padronizado só junta variações de pago.$q$),
  ($q$sql-dirty-data-m7-e5$q$, $q$SELECT 'lançamento duplicado' AS problema, COUNT(*) - COUNT(DISTINCT order_ref) AS ocorrencias FROM orders
UNION ALL
SELECT 'cliente inexistente', COUNT(*) FROM orders o
  WHERE o.client_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM clients c WHERE c.client_id = o.client_id)
UNION ALL
SELECT 'cliente ausente', COUNT(*) FROM orders WHERE client_id IS NULL
UNION ALL
SELECT 'item inexistente', COUNT(*) FROM orders o
  WHERE NOT EXISTS (SELECT 1 FROM items i WHERE i.item_code = UPPER(TRIM(o.item_code)))
UNION ALL
SELECT 'fora de faixa', COUNT(*) FROM orders
  WHERE quantity NOT BETWEEN 1 AND 100 OR amount IS NULL
     OR order_date < DATE '2026-01-01' OR order_date >= DATE '2027-01-01'

Um painel de qualidade fixo, com regras explícitas, permite acompanhar a limpeza ao longo do tempo. Sem o client_id IS NOT NULL, os ausentes seriam contados também como inexistentes, e o mesmo problema apareceria duas vezes.$q$),
  ($q$sql-dirty-data-m7-e6$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC),
validos AS (
  SELECT order_ref, client_id, UPPER(TRIM(item_code)) AS item_code, order_date, quantity, amount
  FROM ult
  WHERE LOWER(TRIM(status)) = 'pago'
    AND quantity BETWEEN 1 AND 100
    AND amount IS NOT NULL
    AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'
),
canon AS (SELECT client_id, CASE WHEN NULLIF(TRIM(email), '') IS NULL THEN client_id ELSE MIN(client_id) OVER (PARTITION BY LOWER(TRIM(email))) END AS cliente FROM clients)
SELECT INITCAP(TRIM(c.name)) AS cliente, SUM(v.amount) AS faturamento
FROM validos v
JOIN canon k ON k.client_id = v.client_id
JOIN clients c ON c.client_id = k.cliente
GROUP BY k.cliente, c.name
ORDER BY faturamento DESC
LIMIT 3

Agrupar pelo client_id original dividiria o faturamento de Bram em três registros e o tiraria do pódio. O id canônico junta a pessoa, e o nome vem do registro principal.$q$),
  ($q$sql-investigation-m1-e1$q$, $q$SELECT COUNT(*) AS pagamentos,
       SUM(REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric) AS recebimentos
FROM payments

Antes de comparar, é preciso reproduzir cada número da forma como a área de negócio o enxerga. Aqui, a soma só funciona depois de uniformizar o texto: sem isso, o legado ("R$ 98,00") não converte ou é lido errado.$q$),
  ($q$sql-investigation-m1-e2$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC),
validos AS (
  SELECT order_ref, order_date, amount
  FROM ult
  WHERE LOWER(TRIM(status)) = 'pago'
    AND quantity BETWEEN 1 AND 100
    AND amount IS NOT NULL
    AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'
)
SELECT COUNT(*) AS pedidos, SUM(amount) AS faturamento
FROM validos

Cada regra tira um tipo de ruído: as importações duplicadas, os status em outras grafias e os lançamentos com quantidade, valor ou data impossíveis. O resultado (46 pedidos) é o número de negócio que se espera conciliar com os recebimentos.$q$),
  ($q$sql-investigation-m1-e3$q$, $q$O total bruto mistura dinheiro que nunca deveria ser recebido (pendentes, cancelados) e erros. A primeira etapa de uma investigação é garantir que os dois números comparam a mesma definição, e só então medir a diferença.$q$),
  ($q$sql-investigation-m1-e4$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC),
validos AS (
  SELECT order_ref, order_date, amount
  FROM ult
  WHERE LOWER(TRIM(status)) = 'pago'
    AND quantity BETWEEN 1 AND 100
    AND amount IS NOT NULL
    AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'
),
pg AS (
  SELECT payment_id, order_ref, REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric AS valor, CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY') ELSE paid_on::date END AS pago_em
  FROM payments
)
SELECT (SELECT SUM(amount) FROM validos) AS faturamento,
       (SELECT SUM(valor) FROM pg) AS recebimentos,
       (SELECT SUM(valor) FROM pg) - (SELECT SUM(amount) FROM validos) AS diferenca

Calculando os dois lados por caminhos independentes, a diferença fica isolada: 296,40 a mais nos recebimentos. Um número positivo significa que entrou mais dinheiro do que os pedidos válidos justificam, uma pista sobre o tipo de causa.$q$),
  ($q$sql-investigation-m1-e5$q$, $q$296,40 / 15 734,70 = 0,0188..., ou 1,9%. Ainda que pequena, a diferença é suficiente para impedir o fechamento contábil, e a investigação precisa explicá-la por completo, não só em parte.$q$),
  ($q$sql-investigation-m1-e6$q$, $q$Uma investigação procura causas verificáveis. Ajustar números ou apagar linhas esconde o problema e pode piorar. O sentido da diferença já sugere hipóteses: pagamento repetido, pagamento de pedido inexistente ou erro de conversão.$q$),
  ($q$sql-investigation-m2-e1$q$, $q$WITH pg AS (
  SELECT payment_id, order_ref, REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric AS valor, CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY') ELSE paid_on::date END AS pago_em
  FROM payments
)
SELECT order_ref, COUNT(*) AS vezes, SUM(valor) AS total
FROM pg
GROUP BY order_ref
HAVING COUNT(*) > 1

Um único order_ref (G-1020) aparece duas vezes, com o mesmo valor e a mesma data: um pagamento repetido, de 81,90. A hipótese está confirmada e já explica parte da diferença.$q$),
  ($q$sql-investigation-m2-e2$q$, $q$SELECT order_ref, COUNT(*) AS lancamentos
FROM orders
GROUP BY order_ref
HAVING COUNT(*) > 1
ORDER BY order_ref

Sete pedidos têm dois lançamentos: seis são cópias exatas e um (G-1012) é uma correção de pendente para pago. Duplicidade na importação não é a mesma coisa que duplicidade nos pagamentos, e cada uma explica uma parte diferente do problema.$q$),
  ($q$sql-investigation-m2-e3$q$, $q$SELECT SUM(o.amount) AS excesso_importacao
FROM orders o
WHERE LOWER(TRIM(o.status)) = 'pago'
  AND EXISTS (SELECT 1 FROM orders o2
              WHERE o2.order_ref = o.order_ref
                AND o2.entry_id > o.entry_id)

São cinco lançamentos antigos com status pago (G-1004, G-1029, G-1036, G-1044 e G-1066), que somam 1 770,00. Esse excesso mostra o tamanho do erro que a deduplicação evita e confirma que a diferença de 296,40 NÃO vem da importação, já que os pedidos válidos usam só o lançamento mais recente.$q$),
  ($q$sql-investigation-m2-e4$q$, $q$SELECT DISTINCT ON (order_ref) order_ref, status, amount
FROM orders
WHERE order_ref = 'G-1012'
ORDER BY order_ref, entry_id DESC

Com entry_id crescente, a primeira linha é a versão antiga (pendente), e o pedido sumiria dos pagos. A deduplicação deve ficar com o lançamento mais recente, que é a correção. Duplicar não é só apagar cópias: é escolher qual versão vale.$q$),
  ($q$sql-investigation-m2-e5$q$, $q$As cópias importadas diferem justamente na chave técnica entry_id. Para deduplicar, é preciso definir qual é a chave de negócio (order_ref) e qual linha vence. E as consultas SELECT nunca apagam nada da tabela.$q$),
  ($q$sql-investigation-m2-e6$q$, $q$WITH pg AS (
  SELECT payment_id, order_ref, REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric AS valor, CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY') ELSE paid_on::date END AS pago_em
  FROM payments
),
pgu AS (
  SELECT DISTINCT ON (order_ref) payment_id, order_ref, valor, pago_em
  FROM pg
  ORDER BY order_ref, payment_id
)
SELECT COUNT(*) AS pagamentos_unicos,
       SUM(valor) AS recebimentos_unicos
FROM pgu

Tirando a repetição de G-1020, restam 48 pagamentos únicos somando 15 652,80, ou seja, 81,90 a menos que o total anterior. A hipótese 1 explica essa parte da diferença; ainda falta 214,50.$q$),
  ($q$sql-investigation-m3-e1$q$, $q$WITH pg AS (
  SELECT payment_id, order_ref, REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric AS valor, CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY') ELSE paid_on::date END AS pago_em
  FROM payments
)
SELECT p.order_ref, p.valor
FROM pg p
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref)
ORDER BY p.order_ref

Dois pagamentos (G-0999 e G-2001) apontam para pedidos que nunca existiram na base, e somam 214,50. Junto com os 81,90 repetidos, chegam a 296,40: a diferença inteira. Ainda assim, é preciso descobrir por que existem, e não só que existem.$q$),
  ($q$sql-investigation-m3-e2$q$, $q$SELECT source,
       COUNT(*) AS pagamentos,
       SUM(REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric) AS recebimentos
FROM payments
GROUP BY source
ORDER BY source

Quebrar a soma por sistema é um teste de hipótese: se um dos sistemas estivesse convertido errado, o total dele destoaria. Aqui os dois estão coerentes, o que descarta erro de formato como causa da diferença.$q$),
  ($q$sql-investigation-m3-e3$q$, $q$WITH pg AS (
  SELECT payment_id, order_ref, REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric AS valor, CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY') ELSE paid_on::date END AS pago_em
  FROM payments
)
SELECT COUNT(*) AS pagamentos_marco,
       SUM(valor) AS recebido_marco
FROM pg
WHERE pago_em >= DATE '2026-03-01' AND pago_em < DATE '2026-04-01'

Os pagamentos do legado foram perdidos do filtro, porque comparar texto não equivale a comparar datas. A correção é uma conversão por formato antes do filtro. Esse é um erro silencioso: a consulta roda e devolve um número plausível.$q$),
  ($q$sql-investigation-m3-e4$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC),
validos AS (
  SELECT order_ref, order_date, amount
  FROM ult
  WHERE LOWER(TRIM(status)) = 'pago'
    AND quantity BETWEEN 1 AND 100
    AND amount IS NOT NULL
    AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'
),
pg AS (
  SELECT payment_id, order_ref, REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric AS valor, CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY') ELSE paid_on::date END AS pago_em
  FROM payments
)
SELECT v.order_ref, v.amount,
       SUM(p.valor) AS pago,
       SUM(p.valor) - v.amount AS diferenca
FROM validos v
LEFT JOIN pg p ON p.order_ref = v.order_ref
GROUP BY v.order_ref, v.amount
HAVING COALESCE(SUM(p.valor), 0) <> v.amount

Em vez de olhar só para totais, a comparação linha a linha encontra a causa: apenas o G-1020 diverge (pago em dobro, 81,90 a mais). Nenhum pedido válido ficou sem pagamento. Se o valor de um pagamento tivesse sido convertido errado, ele também apareceria aqui.$q$)
on conflict (exercise_id) do update set body = excluded.body;

insert into private.exercise_explanations (exercise_id, body) values
  ($q$sql-investigation-m3-e5$q$, $q$Uma única chave NULL na lista torna o NOT IN inútil. A causa não é a ausência de dados, e sim a lógica de três valores do SQL. Para anti-joins, NOT EXISTS é o padrão seguro. (Nesta base, order_ref de orders não é NULL, mas a consulta continua frágil.)$q$),
  ($q$sql-investigation-m3-e6$q$, $q$150,00 + 64,50 = 214,50. Esse valor, somado aos 81,90 do pagamento repetido, fecha os 296,40 da diferença. Quando as parcelas explicam o total, a investigação pode passar da pergunta "o quê?" para "por quê?".$q$),
  ($q$sql-investigation-m4-e1$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC),
validos AS (
  SELECT order_ref, order_date, amount
  FROM ult
  WHERE LOWER(TRIM(status)) = 'pago'
    AND quantity BETWEEN 1 AND 100
    AND amount IS NOT NULL
    AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'
),
pg AS (
  SELECT payment_id, order_ref, REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric AS valor, CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY') ELSE paid_on::date END AS pago_em
  FROM payments
),
pgu AS (
  SELECT DISTINCT ON (order_ref) payment_id, order_ref, valor, pago_em
  FROM pg
  ORDER BY order_ref, payment_id
),
f AS (
  SELECT to_char(order_date, 'YYYY-MM') AS mes, SUM(amount) AS valor
  FROM validos
  GROUP BY 1
), r AS (
  SELECT to_char(p.pago_em, 'YYYY-MM') AS mes, SUM(p.valor) AS valor
  FROM pgu p
  WHERE p.order_ref IN (SELECT order_ref FROM validos)
  GROUP BY 1
)
SELECT COALESCE(f.mes, r.mes) AS mes,
       COALESCE(f.valor, 0) AS faturado,
       COALESCE(r.valor, 0) AS recebido,
       COALESCE(f.valor, 0) - COALESCE(r.valor, 0) AS diferenca
FROM f
FULL JOIN r ON r.mes = f.mes
ORDER BY 1

O total fecha, mas abril mostra 440,00 a mais de faturado que de recebido e maio mostra o contrário: dois pedidos de fim de abril foram pagos no início de maio. Diferença que se anula entre meses é efeito de calendário, não erro de dados.$q$),
  ($q$sql-investigation-m4-e2$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC),
validos AS (
  SELECT order_ref, order_date, amount
  FROM ult
  WHERE LOWER(TRIM(status)) = 'pago'
    AND quantity BETWEEN 1 AND 100
    AND amount IS NOT NULL
    AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'
),
pg AS (
  SELECT payment_id, order_ref, REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric AS valor, CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY') ELSE paid_on::date END AS pago_em
  FROM payments
),
pgu AS (
  SELECT DISTINCT ON (order_ref) payment_id, order_ref, valor, pago_em
  FROM pg
  ORDER BY order_ref, payment_id
)
SELECT v.order_ref, v.order_date, p.pago_em
FROM validos v
JOIN pgu p ON p.order_ref = v.order_ref
WHERE date_trunc('month', p.pago_em) <> date_trunc('month', v.order_date)
ORDER BY v.order_ref

Os dois pedidos (G-1047 e G-1048) foram feitos no fim de abril e pagos em maio. Eles explicam por inteiro os 440,00 de abril e maio e provam que a diferença mensal é de calendário. A lição é separar o que é erro do que é diferença de critério de data.$q$),
  ($q$sql-investigation-m4-e3$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC)
SELECT COUNT(*) AS pedidos_pagos
FROM ult
WHERE LOWER(TRIM(status)) = 'pago'

O texto com outra grafia é o mesmo status para o negócio e diferente para o banco. A padronização antes do filtro devolve os pedidos que a comparação exata perdia, e a diferença de contagem é a medida do erro silencioso.$q$),
  ($q$sql-investigation-m4-e4$q$, $q$Diferenças que se compensam entre períodos indicam deslocamento no tempo, não erro de valor. A causa é o critério (data do pedido x data do pagamento), e o relatório mensal precisa explicitar qual critério usa para não gerar falsos alarmes.$q$),
  ($q$sql-investigation-m4-e5$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC)
SELECT LOWER(TRIM(u.status)) AS status,
       COUNT(*) AS pedidos_com_pagamento
FROM ult u
WHERE EXISTS (SELECT 1 FROM payments p WHERE p.order_ref = u.order_ref)
GROUP BY 1
ORDER BY 1

Todos os pedidos com pagamento estão no status pago, o que descarta a hipótese de dinheiro recebido por pedidos cancelados ou pendentes. Usar EXISTS evita contar G-1020 duas vezes. Descartar uma hipótese também é um resultado.$q$),
  ($q$sql-investigation-m4-e6$q$, $q$A soma é 0: o deslocamento de abril para maio não altera o total do semestre. A conferência do total é o que separa um efeito de calendário (soma zero) de um erro de valor (soma diferente de zero).$q$),
  ($q$sql-investigation-m5-e1$q$, $q$SELECT to_char(sale_date, 'YYYY-MM') AS mes,
       COUNT(*) AS vendas,
       SUM(total) AS receita,
       ROUND(AVG(total), 2) AS ticket_medio
FROM sales
GROUP BY 1
ORDER BY 1

De maio para junho, as vendas caíram (22 para 19) enquanto a receita subiu de 4 735,20 para 6 716,00. Isso descarta a hipótese de "mais movimento" e aponta para o valor por venda, que foi de 215,24 para 353,47.$q$),
  ($q$sql-investigation-m5-e2$q$, $q$WITH m AS (
  SELECT COUNT(*) FILTER (WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01') AS v_mai,
         COUNT(*) FILTER (WHERE sale_date >= '2026-06-01' AND sale_date < '2026-07-01') AS v_jun,
         AVG(total) FILTER (WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01') AS t_mai,
         AVG(total) FILTER (WHERE sale_date >= '2026-06-01' AND sale_date < '2026-07-01') AS t_jun,
         SUM(total) FILTER (WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01') AS r_mai,
         SUM(total) FILTER (WHERE sale_date >= '2026-06-01' AND sale_date < '2026-07-01') AS r_jun
  FROM sales
)
SELECT ROUND(r_jun - r_mai, 2) AS variacao,
       ROUND((v_jun - v_mai) * t_mai, 2) AS efeito_volume,
       ROUND((t_jun - t_mai) * v_jun, 2) AS efeito_ticket
FROM m

O volume contribuiu com cerca de -645,71 (três vendas a menos), e o ticket contribuiu com +2 626,51: a alta de 1 980,80 veio inteira do valor por venda. Decompor a variação em efeitos que somam o total é uma forma de validar a explicação.$q$),
  ($q$sql-investigation-m5-e3$q$, $q$SELECT p.category,
       SUM(s.total) FILTER (WHERE s.sale_date >= '2026-05-01' AND s.sale_date < '2026-06-01') AS receita_maio,
       SUM(s.total) FILTER (WHERE s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01') AS receita_junho,
       SUM(s.total) FILTER (WHERE s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01')
         - SUM(s.total) FILTER (WHERE s.sale_date >= '2026-05-01' AND s.sale_date < '2026-06-01') AS diferenca
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY p.category
ORDER BY diferenca DESC, p.category

Armaduras (+2 006) e Armas (+714) puxaram a alta, enquanto Pergaminhos (-390,80) e Artefatos (-355) perderam. A mudança de mix, com mais mercadoria cara, é a primeira pista do ticket maior.$q$),
  ($q$sql-investigation-m5-e4$q$, $q$SELECT to_char(sale_date, 'YYYY-MM') AS mes,
       COUNT(*) FILTER (WHERE total >= 500) AS vendas_grandes,
       SUM(total) FILTER (WHERE total >= 500) AS receita_grandes,
       SUM(total) FILTER (WHERE total < 500) AS receita_demais,
       ROUND(100.0 * SUM(total) FILTER (WHERE total >= 500) / SUM(total), 1) AS pct_grandes
FROM sales
WHERE sale_date >= '2026-05-01' AND sale_date < '2026-07-01'
GROUP BY 1
ORDER BY 1

As vendas grandes passaram de 2 para 5, e a receita delas, de 2 060 para 4 190, enquanto as demais vendas ficaram praticamente estáveis (de 2 675,20 para 2 526). A alta de junho nasce de poucas vendas grandes: um mês assim é menos previsível do que parece.$q$),
  ($q$sql-investigation-m5-e5$q$, $q$Os 1 395% são matematicamente corretos, mas enganam: a base de 136,50 é uma única venda pequena. Mostrar os valores absolutos e o número de vendas deixa o leitor julgar a relevância. Percentuais sobre bases pequenas sempre pedem esse cuidado.$q$),
  ($q$sql-investigation-m5-e6$q$, $q$SELECT store_id,
       COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01'), 0) AS receita_maio,
       COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-06-01' AND sale_date < '2026-07-01'), 0) AS receita_junho,
       COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-06-01' AND sale_date < '2026-07-01'), 0)
         - COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01'), 0) AS variacao
FROM sales
GROUP BY store_id
HAVING COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-06-01' AND sale_date < '2026-07-01'), 0)
     > COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01'), 0)
ORDER BY variacao DESC, store_id

Quatro lojas subiram, e duas delas (Torre de Thornwall e Mercado de Eldoria) respondem por mais de 3 mil. Duas caíram, e a loja 5 não vendeu nada em junho. Olhar só o total esconde que a alta foi concentrada.$q$),
  ($q$sql-investigation-m6-e1$q$, $q$WITH pg AS (
  SELECT payment_id, order_ref, REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric AS valor, CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY') ELSE paid_on::date END AS pago_em
  FROM payments
),
numerados AS (
  SELECT p.*,
         ROW_NUMBER() OVER (PARTITION BY p.order_ref ORDER BY p.payment_id) AS n,
         EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref) AS tem_pedido
  FROM pg p
)
SELECT payment_id, order_ref,
       CASE WHEN NOT tem_pedido THEN 'sem pedido' ELSE 'duplicado' END AS motivo,
       valor
FROM numerados
WHERE NOT tem_pedido OR n > 1
ORDER BY payment_id

O resultado são três linhas: o pagamento 47 (cópia do 14, G-1020) e os pagamentos 48 e 49 (pedidos inexistentes). Somam 296,40, a diferença inteira. Uma lista de linhas é mais forte que uma soma: dá à Tesouraria o que corrigir.$q$),
  ($q$sql-investigation-m6-e2$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC),
validos AS (
  SELECT order_ref, order_date, amount
  FROM ult
  WHERE LOWER(TRIM(status)) = 'pago'
    AND quantity BETWEEN 1 AND 100
    AND amount IS NOT NULL
    AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'
),
pg AS (
  SELECT payment_id, order_ref, REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric AS valor, CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY') ELSE paid_on::date END AS pago_em
  FROM payments
),
pgu AS (
  SELECT DISTINCT ON (order_ref) payment_id, order_ref, valor, pago_em
  FROM pg
  ORDER BY order_ref, payment_id
),
tot AS (
  SELECT (SELECT SUM(valor) FROM pg) AS recebimentos,
         (SELECT SUM(valor) FROM pg) - (SELECT SUM(valor) FROM pgu) AS duplicado,
         (SELECT COALESCE(SUM(valor), 0) FROM pgu WHERE order_ref NOT IN (SELECT order_ref FROM orders)) AS sem_pedido,
         (SELECT SUM(amount) FROM validos) AS faturamento
)
SELECT recebimentos, duplicado, sem_pedido,
       recebimentos - duplicado - sem_pedido AS conciliado,
       faturamento,
       recebimentos - duplicado - sem_pedido - faturamento AS residual
FROM tot

O resíduo zero é a prova: 15 734,70 - 81,90 - 214,50 = 15 438,30 = faturamento. Se sobrasse resíduo, haveria uma terceira causa. Este formato (parte, causas, resultado, resíduo) é o que se leva a quem decide.$q$),
  ($q$sql-investigation-m6-e3$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC),
validos AS (
  SELECT order_ref, order_date, amount
  FROM ult
  WHERE LOWER(TRIM(status)) = 'pago'
    AND quantity BETWEEN 1 AND 100
    AND amount IS NOT NULL
    AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'
),
pg AS (
  SELECT payment_id, order_ref, REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric AS valor, CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY') ELSE paid_on::date END AS pago_em
  FROM payments
),
pgu AS (
  SELECT DISTINCT ON (order_ref) payment_id, order_ref, valor, pago_em
  FROM pg
  ORDER BY order_ref, payment_id
)
SELECT SUM(p.valor) AS conciliado
FROM pgu p
JOIN validos v ON v.order_ref = p.order_ref

Juntar tabelas que têm mais de uma linha por order_ref multiplica o valor. Deduplicando cada lado antes do JOIN, a relação passa a ser 1:1 e a soma bate com o faturamento. A regra vale sempre: antes de juntar, cada lado precisa ter a granularidade da chave.$q$),
  ($q$sql-investigation-m6-e4$q$, $q$Esconder o resíduo em outra coluna é o contrário de investigar: faz o relatório fechar sem entender. O resíduo é o que falta explicar, e o valor exato é uma pista valiosa para encontrar a causa.$q$),
  ($q$sql-investigation-m6-e5$q$, $q$296,40 - 81,90 = 214,50: exatamente o valor dos pagamentos sem pedido. A ponte permite medir o efeito de cada correção isoladamente, o que ajuda a priorizar e a dizer o quanto falta resolver.$q$),
  ($q$sql-investigation-m6-e6$q$, $q$WITH pg AS (
  SELECT payment_id, order_ref, REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric AS valor, CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY') ELSE paid_on::date END AS pago_em
  FROM payments
),
pgu AS (
  SELECT DISTINCT ON (order_ref) payment_id, order_ref, valor, pago_em
  FROM pg
  ORDER BY order_ref, payment_id
)
SELECT 'pagamento sem pedido' AS causa, SUM(p.valor) AS valor
FROM pgu p
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref)
UNION ALL
SELECT 'pagamento repetido', SUM(valor)
FROM pg
WHERE payment_id NOT IN (SELECT payment_id FROM pgu)
ORDER BY valor DESC

O quadro mostra 214,50 e 81,90, que somam a diferença de 296,40. Calcular cada causa com sua própria consulta (em vez de digitar os valores) mantém o quadro verificável: se os dados mudarem, ele muda junto.$q$),
  ($q$sql-investigation-m7-e1$q$, $q$Tratar o sintoma em cada relatório deixa a porta aberta para a repetição. A correção estrutural (restrição na origem) mais uma verificação contínua combina prevenção e detecção. Ignorar ou dividir valores pode esconder pagamentos legítimos repetidos.$q$),
  ($q$sql-investigation-m7-e2$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC),
validos AS (
  SELECT order_ref, order_date, amount
  FROM ult
  WHERE LOWER(TRIM(status)) = 'pago'
    AND quantity BETWEEN 1 AND 100
    AND amount IS NOT NULL
    AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'
),
checks AS (
  SELECT 'pagamento repetido' AS verificacao,
         (SELECT COUNT(*) FROM (SELECT order_ref FROM payments GROUP BY order_ref HAVING COUNT(*) > 1) t) AS ocorrencias
  UNION ALL
  SELECT 'pagamento sem pedido',
         (SELECT COUNT(*) FROM payments p WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref))
  UNION ALL
  SELECT 'pedido válido sem pagamento',
         (SELECT COUNT(*) FROM validos v WHERE NOT EXISTS (SELECT 1 FROM payments p WHERE p.order_ref = v.order_ref))
)
SELECT verificacao, ocorrencias,
       CASE WHEN ocorrencias = 0 THEN 'ok' ELSE 'falha' END AS status
FROM checks
ORDER BY verificacao

Verificações como estas transformam a investigação em monitoramento: da próxima vez, ninguém precisa descobrir de novo. Hoje as duas primeiras acusam falha (1 pedido repetido e 2 pagamentos sem pedido), e a terceira passa.$q$),
  ($q$sql-investigation-m7-e3$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC),
validos AS (
  SELECT order_ref, order_date, amount
  FROM ult
  WHERE LOWER(TRIM(status)) = 'pago'
    AND quantity BETWEEN 1 AND 100
    AND amount IS NOT NULL
    AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'
),
pg AS (
  SELECT payment_id, order_ref, REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric AS valor, CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY') ELSE paid_on::date END AS pago_em
  FROM payments
),
pgu AS (
  SELECT DISTINCT ON (order_ref) payment_id, order_ref, valor, pago_em
  FROM pg
  ORDER BY order_ref, payment_id
)
SELECT to_char(v.order_date, 'YYYY-MM') AS mes,
       SUM(v.amount) AS faturado,
       SUM(p.valor) AS recebido,
       SUM(v.amount) - SUM(p.valor) AS diferenca
FROM validos v
JOIN pgu p ON p.order_ref = v.order_ref
GROUP BY 1
ORDER BY 1

Com as duplicidades removidas, os pagamentos sem pedido fora e os dois lados atribuídos ao mesmo mês, todas as diferenças são zero. Esse é o relatório que a Tesouraria pode assinar, com a definição explícita de cada critério.$q$),
  ($q$sql-investigation-m7-e4$q$, $q$O parecer honesto separa os fatos (valores, causas provadas) das hipóteses (por que os pagamentos não têm pedido). Afirmar fraude sem prova ou dizer que está tudo resolvido sem verificar são os dois erros opostos de uma investigação mal comunicada.$q$),
  ($q$sql-investigation-m7-e5$q$, $q$Alterar ou apagar dados sem evidência destrói informação e pode esconder um problema real. A conduta honesta é manter os dados originais, deixar os pagamentos fora da conciliação, registrá-los como pendência com valor e pedir confirmação a quem tem a resposta.$q$),
  ($q$sql-investigation-m7-e6$q$, $q$WITH ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC),
validos AS (
  SELECT order_ref, order_date, amount
  FROM ult
  WHERE LOWER(TRIM(status)) = 'pago'
    AND quantity BETWEEN 1 AND 100
    AND amount IS NOT NULL
    AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'
),
pg AS (
  SELECT payment_id, order_ref, REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric AS valor, CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY') ELSE paid_on::date END AS pago_em
  FROM payments
),
pgu AS (
  SELECT DISTINCT ON (order_ref) payment_id, order_ref, valor, pago_em
  FROM pg
  ORDER BY order_ref, payment_id
),
t AS (
  SELECT (SELECT SUM(valor) FROM pg) AS recebimentos,
         (SELECT SUM(amount) FROM validos) AS faturamento,
         (SELECT SUM(valor) FROM pg) - (SELECT SUM(valor) FROM pgu) AS repetido,
         (SELECT COALESCE(SUM(valor), 0) FROM pgu p WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref)) AS sem_pedido
)
SELECT recebimentos,
       faturamento,
       recebimentos - faturamento AS diferenca,
       repetido AS explicado_repetido,
       sem_pedido AS explicado_sem_pedido,
       recebimentos - faturamento - repetido - sem_pedido AS nao_explicado
FROM t

O resumo termina em nao_explicado = 0, a prova de que as duas causas explicam a diferença inteira. É o número que justifica entregar o caso: cada causa tem valor, evidência (as consultas anteriores) e dono a ser acionado.$q$),
  ($q$sql-business-m1-e1$q$, $q$WITH f AS (SELECT store_id, seller_id, SUM(total) AS fat FROM sales GROUP BY store_id, seller_id),
     r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY fat DESC) AS rn FROM f)
SELECT store_id, seller_id
FROM r
WHERE rn = 1

O PARTITION BY store_id faz cada loja ter o seu próprio número 1. Comparar com o MAX geral devolveria só o maior vendedor do reino.$q$),
  ($q$sql-business-m1-e2$q$, $q$WITH f AS (SELECT p.category, s.product_id, SUM(s.total) AS fat
           FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY 1, 2),
     r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY fat DESC) AS rn FROM f)
SELECT category, product_id
FROM r
WHERE rn = 1

É o mesmo padrão de top 1 por grupo, com a categoria como partição. O critério é faturamento: o produto que vende mais vezes nem sempre é o que mais fatura.$q$),
  ($q$sql-business-m1-e3$q$, $q$WITH f AS (SELECT st.region, s.store_id, SUM(s.total) AS fat
           FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region, s.store_id),
     r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY region ORDER BY fat DESC) AS rn FROM f)
SELECT region, store_id
FROM r
WHERE rn = 1

Cada região vira uma partição e o rn = 1 escolhe a loja de maior faturamento dela. Regiões com uma única loja também aparecem, com essa loja como campeã.$q$),
  ($q$sql-business-m1-e4$q$, $q$WITH f AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, seller_id, SUM(total) AS fat FROM sales GROUP BY 1, 2),
     r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY mes ORDER BY fat DESC) AS rn FROM f)
SELECT mes, seller_id
FROM r
WHERE rn = 1

A partição define a disputa: particionar por mes compara vendedores dentro do mesmo mês. Particionar por seller_id daria o melhor mês de cada vendedor, outra pergunta.$q$),
  ($q$sql-business-m1-e5$q$, $q$WITH f AS (SELECT store_id, seller_id, SUM(total) AS fat FROM sales GROUP BY store_id, seller_id),
     r AS (SELECT *,
                  ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY fat DESC) AS rn,
                  fat - LEAD(fat) OVER (PARTITION BY store_id ORDER BY fat DESC) AS vantagem
           FROM f)
SELECT r.store_id, se.name, r.vantagem
FROM r
JOIN sellers se ON se.seller_id = r.seller_id
WHERE r.rn = 1

Na ordem decrescente, a linha seguinte ao campeão é o vice, por isso LEAD. A vantagem precisa ser calculada antes do filtro rn = 1: depois dele, o vice já não estaria mais na janela.$q$),
  ($q$sql-business-m1-e6$q$, $q$SELECT tier, customer_id
FROM (
  SELECT c.tier, c.customer_id,
         ROW_NUMBER() OVER (PARTITION BY c.tier ORDER BY SUM(s.total) DESC) AS rn
  FROM customers c
  JOIN sales s ON s.customer_id = c.customer_id
  GROUP BY c.tier, c.customer_id
) t
WHERE rn = 1

O ranking por nível transforma "o melhor de cada grupo" em um filtro simples. A definição de melhor (maior gasto total, e não a maior compra única ou o maior número de compras) é uma decisão de negócio que deve ser explícita.$q$),
  ($q$sql-business-m2-e1$q$, $q$SELECT c.tier, AVG(s.total) AS ticket_medio
FROM sales s
JOIN customers c ON c.customer_id = s.customer_id
GROUP BY c.tier

Ticket médio é o valor médio de uma compra: a média de total sobre as vendas de cada nível. Dividir o faturamento pelo número de clientes daria o gasto por cliente, outra métrica.$q$),
  ($q$sql-business-m2-e2$q$, $q$SELECT c.tier,
       COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)) AS compraram,
       COUNT(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)) AS nunca_compraram
FROM customers c
GROUP BY c.tier

Como a consulta parte de customers e não junta sales, cada cliente é contado uma vez só. Um JOIN com sales multiplicaria as linhas pelo número de compras.$q$),
  ($q$sql-business-m2-e3$q$, $q$SELECT c.tier, COUNT(DISTINCT s.customer_id) AS clientes, SUM(s.total) AS faturamento,
       ROUND(SUM(s.total) / COUNT(DISTINCT s.customer_id), 2) AS gasto_por_cliente
FROM sales s
JOIN customers c ON c.customer_id = s.customer_id
GROUP BY c.tier

COUNT(DISTINCT) conta cada comprador uma vez, mesmo com várias vendas. Com COUNT(*), clientes viraria número de vendas e o gasto por cliente viraria ticket médio.$q$),
  ($q$sql-business-m2-e4$q$, $q$SELECT c.tier, ROUND(COUNT(*)::numeric / COUNT(DISTINCT s.customer_id), 2) AS compras_por_cliente
FROM sales s
JOIN customers c ON c.customer_id = s.customer_id
GROUP BY c.tier

O ::numeric evita a divisão inteira, que descartaria as casas decimais antes do ROUND. Sem o cast, uma média como 6,33 viraria 6.$q$),
  ($q$sql-business-m2-e5$q$, $q$SELECT c.tier, ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 2) AS pct_devolvidas
FROM sales s
JOIN customers c ON c.customer_id = s.customer_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY c.tier

O LEFT JOIN mantém todas as vendas no denominador (COUNT(*)), e COUNT(r.return_id) conta só as que têm devolução. Com INNER JOIN, só sobrariam vendas devolvidas e a taxa daria 100%.$q$),
  ($q$sql-business-m2-e6$q$, $q$SELECT ROUND(AVG(s.total) FILTER (WHERE c.tier = 'ouro'), 2) AS ticket_ouro,
       ROUND(AVG(s.total) FILTER (WHERE c.tier <> 'ouro'), 2) AS ticket_demais
FROM sales s
JOIN customers c ON c.customer_id = s.customer_id

A agregação condicional calcula as duas médias lado a lado sem duas consultas. O FILTER (ou um CASE sem ELSE) descarta as vendas fora do grupo em vez de contá-las como zero, e é isso que mantém a média honesta.$q$),
  ($q$sql-business-m3-e1$q$, $q$WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS fat FROM sales GROUP BY 1, 2),
     r AS (SELECT *, RANK() OVER (PARTITION BY store_id ORDER BY fat DESC) AS rk FROM m)
SELECT store_id, mes
FROM r
WHERE rk = 1

O RANK particionado por loja ordena os meses de cada uma. Com RANK, se dois meses empatassem no topo, ambos apareceriam.$q$),
  ($q$sql-business-m3-e2$q$, $q$SELECT s.store_id, 100.0 * COUNT(r.return_id) / COUNT(*) AS pct_devolvidas
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY s.store_id

O LEFT JOIN mantém todas as vendas no denominador. As contagens são inteiras, e começar com 100.0 converte a conta para numeric, evitando a divisão inteira.$q$),
  ($q$sql-business-m3-e3$q$, $q$WITH m AS (SELECT p.category, to_char(s.sale_date, 'YYYY-MM') AS mes, SUM(s.total) AS fat
           FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY 1, 2),
     r AS (SELECT *, RANK() OVER (PARTITION BY category ORDER BY fat DESC) AS rk FROM m)
SELECT category, mes
FROM r
WHERE rk = 1

Cada categoria é uma partição, e o rk = 1 marca o melhor mês dela. Sem o PARTITION BY, sobraria só o melhor par categoria e mês do reino.$q$),
  ($q$sql-business-m3-e4$q$, $q$SELECT s.store_id, SUM(s.total) AS faturamento,
       COALESCE(SUM(r.refund), 0) AS reembolsado,
       SUM(s.total) - COALESCE(SUM(r.refund), 0) AS liquido
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY s.store_id

Cada venda tem no máximo uma devolução, então o LEFT JOIN não duplica o faturamento. O INNER JOIN somaria só as vendas devolvidas, e o COALESCE garante 0 para uma loja sem devolução.$q$),
  ($q$sql-business-m3-e5$q$, $q$WITH m AS (SELECT store_id,
                  COALESCE(SUM(CASE WHEN sale_date >= '2026-01-01' AND sale_date < '2026-02-01' THEN total END), 0) AS janeiro,
                  COALESCE(SUM(CASE WHEN sale_date >= '2026-06-01' AND sale_date < '2026-07-01' THEN total END), 0) AS junho
           FROM sales GROUP BY store_id)
SELECT store_id, janeiro, junho
FROM m
WHERE junho > janeiro

O CASE dentro do SUM separa os meses sem precisar de dois JOINs. O COALESCE transforma em 0 o mês sem vendas, como pede o enunciado, e o filtro fica fora da CTE porque compara colunas agregadas.$q$),
  ($q$sql-business-m3-e6$q$, $q$SELECT st.region,
       ROUND(100.0 * (
         SUM(s.total) FILTER (WHERE s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01')
         - SUM(s.total) FILTER (WHERE s.sale_date >= '2026-01-01' AND s.sale_date < '2026-02-01')
       ) / SUM(s.total) FILTER (WHERE s.sale_date >= '2026-01-01' AND s.sale_date < '2026-02-01'), 2) AS crescimento_pct
FROM sales s
JOIN stores st ON st.store_id = s.store_id
GROUP BY st.region

Crescimento percentual é (novo - antigo) / antigo, e o denominador é sempre o período de partida. As duas somas condicionais colocam janeiro e junho lado a lado e permitem o cálculo numa só passada.$q$),
  ($q$sql-business-m4-e1$q$, $q$SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) AS vendas, SUM(total) AS faturamento,
       ROUND(AVG(total), 2) AS ticket_medio, ROUND(AVG(quantity), 2) AS itens_por_venda
FROM sales
WHERE sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-06-01'
GROUP BY 1

O intervalo semiaberto (>= início e < início do mês seguinte) pega os dois meses completos. Lado a lado, as métricas mostram que maio teve mais vendas, mas vendas menores.$q$),
  ($q$sql-business-m4-e2$q$, $q$SELECT p.category,
       SUM(CASE WHEN s.sale_date < DATE '2026-05-01' THEN s.total ELSE 0 END) AS abril,
       SUM(CASE WHEN s.sale_date >= DATE '2026-05-01' THEN s.total ELSE 0 END) AS maio,
       SUM(CASE WHEN s.sale_date >= DATE '2026-05-01' THEN s.total ELSE -s.total END) AS variacao
FROM sales s
JOIN products p ON p.product_id = s.product_id
WHERE s.sale_date >= DATE '2026-04-01' AND s.sale_date < DATE '2026-06-01'
GROUP BY p.category

Como o WHERE já restringe a abril e maio, basta separar antes e depois de 1º de maio. A variação soma maio positivo e abril negativo, ou seja, maio - abril: valores negativos mostram onde o dinheiro sumiu.$q$),
  ($q$sql-business-m4-e3$q$, $q$WITH c AS (SELECT p.category,
                  COUNT(*) FILTER (WHERE s.sale_date < DATE '2026-05-01') AS abril,
                  COUNT(*) FILTER (WHERE s.sale_date >= DATE '2026-05-01') AS maio
           FROM sales s JOIN products p ON p.product_id = s.product_id
           WHERE s.sale_date >= DATE '2026-04-01' AND s.sale_date < DATE '2026-06-01'
           GROUP BY p.category)
SELECT category,
       ROUND(100.0 * abril / SUM(abril) OVER (), 2) AS pct_vendas_abril,
       ROUND(100.0 * maio / SUM(maio) OVER (), 2) AS pct_vendas_maio
FROM c

O SUM(...) OVER () soma a coluna de todas as categorias sem agrupar, dando o total de vendas de cada mês. Cada mês tem seu denominador, então as duas colunas somam 100 separadamente.$q$),
  ($q$sql-business-m4-e4$q$, $q$WITH f AS (SELECT seller_id,
                  SUM(CASE WHEN sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-05-01' THEN total ELSE 0 END) AS abril,
                  SUM(CASE WHEN sale_date >= DATE '2026-05-01' AND sale_date < DATE '2026-06-01' THEN total ELSE 0 END) AS maio
           FROM sales GROUP BY seller_id)
SELECT se.name, f.abril, f.maio
FROM f
JOIN sellers se ON se.seller_id = f.seller_id
WHERE f.maio < f.abril

O ELSE 0 faz um mês sem venda valer 0, então um vendedor que vendeu em abril e nada em maio também aparece. O filtro compara as colunas já agregadas, por isso fica fora da CTE.$q$),
  ($q$sql-business-m4-e5$q$, $q$WITH a AS (SELECT DISTINCT customer_id FROM sales
           WHERE sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-05-01')
SELECT COUNT(*) AS compraram_abril,
       COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = a.customer_id
                                       AND s.sale_date >= DATE '2026-05-01' AND s.sale_date < DATE '2026-06-01')) AS voltaram_maio
FROM a

A coorte de abril é fixada primeiro, e o EXISTS verifica a volta de cada membro. Contar os clientes de maio incluiria quem chegou só em maio, sem ter comprado em abril.$q$),
  ($q$sql-business-m4-e6$q$, $q$WITH t AS (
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
ORDER BY queda DESC

Sem vendas, a média é NULL, e isso é diferente de uma média zero. Filtrar as categorias que não aparecem nos dois meses evita fingir que a comparação existe. A categoria Artefatos, que não vendeu em abril, fica de fora.$q$),
  ($q$sql-business-m5-e1$q$, $q$SELECT ROUND(100.0 * (SELECT SUM(refund) FROM returns) / SUM(total), 2) AS pct_reembolsado
FROM sales

A métrica é o dinheiro devolvido, então o numerador é refund. Usar o total das vendas devolvidas trataria todo reembolso como integral e superestimaria o percentual.$q$),
  ($q$sql-business-m5-e2$q$, $q$WITH c AS (SELECT c.tier, c.customer_id,
                  EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id) AS comprou
           FROM customers c)
SELECT tier, COUNT(*) AS cadastrados,
       COUNT(*) FILTER (WHERE comprou) AS compradores,
       ROUND(100.0 * COUNT(*) FILTER (WHERE comprou) / COUNT(*), 2) AS pct_conversao
FROM c
GROUP BY tier

A CTE tem exatamente uma linha por cliente cadastrado, então COUNT(*) é o denominador certo. Juntar com sales multiplicaria os clientes pelo número de compras e inflaria os cadastrados.$q$),
  ($q$sql-business-m5-e3$q$, $q$SELECT p.category, ROUND(SUM(s.total) / SUM(s.quantity), 2) AS preco_medio
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY p.category

Razão de somas é uma média ponderada: cada item vendido pesa igual. AVG(unit_price) é uma média por venda, que ignora quantas unidades cada venda teve.$q$),
  ($q$sql-business-m5-e4$q$, $q$WITH v AS (SELECT product_id, COUNT(*) AS vendas FROM sales GROUP BY product_id),
     r AS (SELECT product_id, vendas, RANK() OVER (ORDER BY vendas DESC) AS posicao FROM v)
SELECT product_id, vendas
FROM r
WHERE posicao <= 5

Com RANK, todos os produtos empatados na 5ª posição recebem posição 5 e entram no filtro. ORDER BY com LIMIT 5 deixaria um empatado de fora de forma arbitrária.$q$),
  ($q$sql-business-m5-e5$q$, $q$SELECT COUNT(DISTINCT customer_id) AS clientes
FROM sales
WHERE sale_date >= DATE '2026-01-01' AND sale_date < DATE '2026-04-01'

COUNT(DISTINCT) conta cada cliente uma vez no trimestre todo. Somar os clientes distintos de cada mês contaria duas ou três vezes quem comprou em mais de um mês.$q$),
  ($q$sql-business-m5-e6$q$, $q$SELECT p.category,
       ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 2) AS pct_devolvidas
FROM sales s
JOIN products p ON p.product_id = s.product_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY p.category
ORDER BY pct_devolvidas DESC
LIMIT 1

Contagem absoluta favorece categorias com muitas vendas. A taxa normaliza pelo volume: Artefatos vende pouco, mas devolve uma fatia maior do que vende, e por isso lidera a taxa mesmo sem ter o maior número de devoluções.$q$),
  ($q$sql-business-m6-e1$q$, $q$SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes,
       COUNT(DISTINCT customer_id) AS clientes_ativos,
       ROUND(SUM(total) / COUNT(DISTINCT customer_id), 2) AS receita_por_cliente
FROM sales
GROUP BY TO_CHAR(sale_date, 'YYYY-MM')

Receita por cliente ativo e ticket médio são métricas diferentes: uma divide pelas pessoas, a outra pelas vendas. COUNT(DISTINCT customer_id) garante que o cliente que compra várias vezes no mês seja contado uma vez.$q$),
  ($q$sql-business-m6-e2$q$, $q$WITH compras AS (
  SELECT customer_id, COUNT(*) AS n
  FROM sales
  GROUP BY customer_id
)
SELECT COUNT(*) AS compradores,
       COUNT(*) FILTER (WHERE n >= 2) AS recorrentes,
       ROUND(100.0 * COUNT(*) FILTER (WHERE n >= 2) / COUNT(*), 2) AS pct_recompra
FROM compras

Recompra só faz sentido entre quem já comprou. Usar a base de cadastrados (inclui quem nunca comprou) deprimiria a taxa por um motivo alheio ao comportamento de recompra. A CTE reduz o dado a uma linha por cliente, a granularidade da pergunta.$q$),
  ($q$sql-business-m6-e3$q$, $q$WITH gasto AS (
  SELECT customer_id, SUM(total) AS gasto
  FROM sales
  GROUP BY customer_id
)
SELECT ROUND(100.0 * (SELECT SUM(gasto) FROM (SELECT gasto FROM gasto ORDER BY gasto DESC LIMIT 3) top3)
             / (SELECT SUM(gasto) FROM gasto), 2) AS pct_top3

A concentração de receita é um indicador de risco: se os três maiores clientes representam uma fatia grande, perder um deles dói. Numerador (top 3) e denominador (todos) saem da mesma CTE, o que evita divergência de definição.$q$),
  ($q$sql-business-m6-e4$q$, $q$SELECT store_id,
       COUNT(DISTINCT sale_date) AS dias_ativos,
       ROUND(SUM(total) / COUNT(DISTINCT sale_date), 2) AS fat_por_dia_ativo
FROM sales
GROUP BY store_id

Faturamento por dia ativo mede a intensidade da loja nos dias em que ela funciona. Dividir pelo número de vendas daria o ticket, e dividir pelos dias do calendário misturaria intensidade com a frequência de dias vendendo.$q$),
  ($q$sql-business-m6-e5$q$, $q$SELECT ROUND(SUM(s.total) / COUNT(*), 2) AS ticket_bruto,
       ROUND((SUM(s.total) - COALESCE(SUM(r.refund), 0)) / COUNT(*), 2) AS ticket_liquido
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id

O LEFT JOIN preserva o universo de vendas, e como cada venda tem no máximo uma devolução, não há duplicação. Os dois tickets compartilham o mesmo denominador, de modo que a diferença entre eles mede apenas o que foi devolvido.$q$),
  ($q$sql-business-m6-e6$q$, $q$WITH rc AS (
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
WHERE pos = 1

As duas janelas usam a mesma partição por região, então o líder e o denominador saem na mesma passada. Filtrar o líder antes de calcular a soma da região perderia o denominador.$q$),
  ($q$sql-business-m6-e7$q$, $q$11 / 120 = 9,17%. O outro analista dividiu o valor reembolsado pelo faturamento (3117 / 36151,70 = 8,62%), que é uma taxa em dinheiro. As duas são legítimas, mas respondem a perguntas diferentes, e o painel precisa dizer qual está mostrando.$q$),
  ($q$sql-business-m7-e1$q$, $q$WITH loja AS (
  SELECT s.store_id, SUM(s.total) AS fat, COUNT(*) AS vendas, COUNT(r.return_id) AS devolucoes
  FROM sales s
  LEFT JOIN returns r ON r.sale_id = s.sale_id
  GROUP BY s.store_id
)
SELECT store_id, fat AS faturamento, ROUND(100.0 * devolucoes / vendas, 2) AS pct_devolvidas
FROM loja
WHERE fat > (SELECT AVG(fat) FROM loja)
  AND 1.0 * devolucoes / vendas > (SELECT 1.0 * SUM(devolucoes) / SUM(vendas) FROM loja)

AND exige que a loja seja boa em faturamento E ruim em qualidade, que é o perfil a investigar. A taxa de referência é a taxa da rede inteira, calculada pelas somas, para que lojas grandes pesem mais que lojas pequenas.$q$),
  ($q$sql-business-m7-e2$q$, $q$WITH g AS (
  SELECT customer_id,
         SUM(total) FILTER (WHERE sale_date < '2026-04-01') AS gasto_t1,
         COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-04-01'), 0) AS gasto_t2
  FROM sales
  GROUP BY customer_id
)
SELECT customer_id, gasto_t1, gasto_t2
FROM g
WHERE gasto_t1 IS NOT NULL AND gasto_t2 <= 0.5 * gasto_t1

A soma condicional produz NULL quando não há linha no período. No T2, o NULL vira 0 (o cliente parou de comprar, que é a queda máxima); no T1, o NULL significa "sem base de comparação" e o cliente fica fora.$q$),
  ($q$sql-business-m7-e3$q$, $q$SELECT p.product_id, p.name,
       COUNT(DISTINCT DATE_TRUNC('month', s.sale_date)) AS meses_com_venda
FROM products p
JOIN sales s ON s.product_id = p.product_id
GROUP BY p.product_id, p.name
HAVING COUNT(DISTINCT DATE_TRUNC('month', s.sale_date)) <= 4

DATE_TRUNC reduz cada data ao mês, e COUNT(DISTINCT ...) conta quantos meses diferentes aparecem. A condição sobre essa contagem pertence ao HAVING, e a fronteira "no máximo 4" pede <=.$q$),
  ($q$sql-business-m7-e4$q$, $q$WITH vendedores AS (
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
WHERE f.fat / v.qtd > 3000

Pré-agregar cada lado por loja antes do JOIN mantém a relação 1:1 entre os resumos. Juntar sellers com sales diretamente repetiria cada venda uma vez por vendedor e dobraria o faturamento da loja.$q$),
  ($q$sql-business-m7-e5$q$, $q$Contar vendas ignora o valor (Artefatos tem poucas vendas e muito faturamento). A taxa de devolução sozinha ignora o tamanho do negócio. O faturamento líquido, a tendência e o alcance de clientes combinam valor, risco e direção, que é o que uma decisão de corte pede.$q$),
  ($q$sql-business-m7-e6$q$, $q$WITH m AS (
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
LIMIT 3

Transformar métricas em posições coloca critérios de escalas muito diferentes (reais, pessoas, reais por venda) na mesma régua. A soma das posições é simples de explicar, e a ordem crescente reflete que 1 é a melhor colocação.$q$),
  ($q$sql-final-m1-e1$q$, $q$SELECT st.store_id, st.name, SUM(s.total) AS faturamento, COUNT(*) AS numero_vendas, AVG(s.total) AS ticket_medio
FROM stores st
JOIN sales s ON s.store_id = st.store_id
GROUP BY st.store_id, st.name

Cada linha de sales é uma venda, então COUNT(*) conta vendas e AVG(total) é o ticket médio. O name entra no GROUP BY porque aparece no SELECT sem agregação.$q$),
  ($q$sql-final-m1-e2$q$, $q$WITH r AS (SELECT st.region, SUM(s.total) AS faturamento
           FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region)
SELECT region, faturamento, RANK() OVER (ORDER BY faturamento DESC) AS posicao
FROM r
ORDER BY faturamento DESC

O ORDER BY dentro do OVER só define a posição; ele não ordena o resultado. Como o exercício é ordenado, o ORDER BY final é obrigatório.$q$),
  ($q$sql-final-m1-e3$q$, $q$SELECT se.seller_id, se.name, st.name AS loja, SUM(s.total) AS faturamento, COUNT(*) AS numero_vendas,
       ROUND(AVG(s.total), 2) AS ticket_medio
FROM sellers se
JOIN stores st ON st.store_id = se.store_id
JOIN sales s ON s.seller_id = se.seller_id
GROUP BY se.seller_id, se.name, st.name

Os aliases de tabela resolvem a ambiguidade entre sellers.name e stores.name, e o AS loja dá nome à coluna da loja. O ticket médio é a média de total, o valor da venda inteira, arredondada a 2 casas.$q$),
  ($q$sql-final-m1-e4$q$, $q$WITH c AS (SELECT p.category, SUM(s.total) AS faturamento
           FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category)
SELECT category, faturamento,
       ROUND(100.0 * faturamento / SUM(faturamento) OVER (), 2) AS pct_total,
       RANK() OVER (ORDER BY faturamento DESC) AS posicao
FROM c
ORDER BY faturamento DESC

O denominador precisa de OVER () vazio: com ORDER BY dentro do OVER, o SUM vira um acumulado e cada categoria seria dividida por um total parcial.$q$),
  ($q$sql-final-m1-e5$q$, $q$WITH v AS (SELECT store_id, seller_id, SUM(total) AS fat FROM sales GROUP BY store_id, seller_id),
     r AS (SELECT *,
                  ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY fat DESC) AS rn,
                  SUM(fat) OVER (PARTITION BY store_id) AS fat_loja
           FROM v)
SELECT st.store_id, st.name, r.fat_loja AS faturamento, se.name AS melhor_vendedor
FROM r
JOIN stores st ON st.store_id = r.store_id
JOIN sellers se ON se.seller_id = r.seller_id
WHERE r.rn = 1

O total da loja é calculado antes do filtro rn = 1, enquanto todos os vendedores ainda estão na janela. Mostrar o fat da linha do campeão daria só o faturamento dele, não o da loja.$q$),
  ($q$sql-final-m1-e6$q$, $q$SELECT st.region,
       COUNT(DISTINCT s.store_id) AS lojas,
       COUNT(DISTINCT s.seller_id) AS vendedores,
       COUNT(DISTINCT s.customer_id) AS clientes,
       SUM(s.total) AS faturamento,
       ROUND(AVG(s.total), 2) AS ticket_medio
FROM sales s
JOIN stores st ON st.store_id = s.store_id
GROUP BY st.region

Quando todas as entidades já estão nas linhas de venda como chaves, COUNT(DISTINCT chave) conta cada uma sem precisar de novos JOINs. Juntar as tabelas de vendedores ou clientes só traria a possibilidade de multiplicar linhas.$q$),
  ($q$sql-final-m2-e1$q$, $q$SELECT customer_id, to_char(MIN(sale_date), 'YYYY-MM') AS coorte, COUNT(*) AS compras
FROM sales
GROUP BY customer_id

A coorte é o mês da primeira compra, por isso MIN(sale_date). A data de cadastro (joined_on) mede outra coisa: quando o cliente entrou no programa, não quando começou a comprar.$q$),
  ($q$sql-final-m2-e2$q$, $q$WITH p AS (SELECT customer_id, date_trunc('month', MIN(sale_date)) AS m FROM sales GROUP BY 1),
     v AS (SELECT p.customer_id, p.m,
                  EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = p.customer_id
                          AND date_trunc('month', s.sale_date) > p.m) AS volta
           FROM p)
SELECT to_char(m, 'YYYY-MM') AS coorte, COUNT(*) AS clientes, COUNT(*) FILTER (WHERE volta) AS voltaram
FROM v
GROUP BY m

Comparar meses truncados, e não datas, faz uma segunda compra no mesmo mês não contar como retorno. O EXISTS marca cada cliente uma vez, sem multiplicar linhas.$q$),
  ($q$sql-final-m2-e3$q$, $q$WITH p AS (SELECT customer_id, to_char(MIN(sale_date), 'YYYY-MM') AS coorte FROM sales GROUP BY customer_id)
SELECT p.coorte, SUM(s.total) AS faturamento
FROM sales s
JOIN p ON p.customer_id = s.customer_id
GROUP BY p.coorte

O JOIN carimba cada venda com a coorte do seu cliente, então todas as compras de um cliente contam para a coorte de estreia dele. Agrupar pelo mês da venda mediria o faturamento mensal, não o valor da coorte.$q$),
  ($q$sql-final-m2-e4$q$, $q$WITH c AS (SELECT customer_id, to_char(MIN(sale_date), 'YYYY-MM') AS coorte, COUNT(*) AS compras
           FROM sales GROUP BY customer_id)
SELECT coorte, COUNT(*) AS clientes, ROUND(AVG(compras), 2) AS compras_por_cliente
FROM c
GROUP BY coorte

A CTE fixa a granularidade em um cliente por linha, e a média de compras é tirada sobre esses clientes. Agrupar direto por mês de venda misturaria clientes de coortes diferentes.$q$),
  ($q$sql-final-m2-e5$q$, $q$WITH o AS (SELECT customer_id, sale_date,
                  ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS n
           FROM sales)
SELECT a.customer_id, b.sale_date - a.sale_date AS dias_ate_segunda
FROM o a
JOIN o b ON b.customer_id = a.customer_id AND b.n = 2
WHERE a.n = 1

O self-join coloca a compra 1 e a compra 2 na mesma linha, e o INNER JOIN elimina quem só comprou uma vez. A diferença entre a última e a primeira compra seria outra medida.$q$),
  ($q$sql-final-m2-e6$q$, $q$WITH numerada AS (
  SELECT customer_id, total,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS rn,
         MIN(sale_date) OVER (PARTITION BY customer_id) AS primeira_data
  FROM sales
)
SELECT TO_CHAR(primeira_data, 'YYYY-MM') AS coorte,
       SUM(total) FILTER (WHERE rn = 1) AS receita_primeira,
       COALESCE(SUM(total) FILTER (WHERE rn > 1), 0) AS receita_recompras
FROM numerada
GROUP BY TO_CHAR(primeira_data, 'YYYY-MM')

A coorte é uma propriedade do cliente, replicada em todas as suas linhas por uma window function. Assim, as compras posteriores continuam atribuídas ao mês de entrada do cliente, e não ao mês em que ocorreram.$q$),
  ($q$sql-final-m3-e1$q$, $q$WITH f AS (SELECT product_id, SUM(total) AS faturamento FROM sales GROUP BY 1)
SELECT product_id, faturamento,
       100.0 * SUM(faturamento) OVER (ORDER BY faturamento DESC) / SUM(faturamento) OVER () AS pct_acumulado
FROM f
ORDER BY faturamento DESC

O numerador acumula do maior para o menor e o denominador é o total do reino, por isso a última linha chega a 100. Essa é a base da curva de Pareto.$q$),
  ($q$sql-final-m3-e2$q$, $q$WITH f AS (SELECT product_id, SUM(total) AS fat FROM sales GROUP BY 1)
SELECT 100.0 * (SELECT SUM(fat) FROM (SELECT fat FROM f ORDER BY fat DESC LIMIT 3) t) / SUM(fat) AS pct_top3
FROM f

O LIMIT precisa ficar numa subquery, para cortar os produtos antes da soma. O DESC é essencial: sem ele, os 3 escolhidos seriam os que menos faturaram.$q$),
  ($q$sql-final-m3-e3$q$, $q$WITH f AS (SELECT product_id, SUM(total) AS fat FROM sales GROUP BY 1),
     a AS (SELECT product_id, 100.0 * SUM(fat) OVER (ORDER BY fat DESC) / SUM(fat) OVER () AS pct FROM f)
SELECT product_id,
       CASE WHEN pct <= 80 THEN 'A' WHEN pct <= 95 THEN 'B' ELSE 'C' END AS classe
FROM a

A curva ABC usa o acumulado do maior para o menor faturamento. Como o CASE para no primeiro WHEN verdadeiro, o segundo teste já significa acima de 80 e até 95.$q$),
  ($q$sql-final-m3-e4$q$, $q$WITH f AS (SELECT product_id, SUM(total) AS fat FROM sales GROUP BY 1),
     a AS (SELECT 100.0 * SUM(fat) OVER (ORDER BY fat DESC) / SUM(fat) OVER () AS pct FROM f)
SELECT COUNT(*) FILTER (WHERE pct < 50) + 1 AS qtd_produtos
FROM a

Os produtos com acumulado abaixo de 50 ainda não chegam lá, e o seguinte é o primeiro a atingir pelo menos 50%. Contar só os que estão abaixo esquece justamente esse produto.$q$),
  ($q$sql-final-m3-e5$q$, $q$WITH f AS (SELECT product_id, SUM(total) AS fat FROM sales GROUP BY 1),
     a AS (SELECT product_id, fat, 100.0 * SUM(fat) OVER (ORDER BY fat DESC) / SUM(fat) OVER () AS pct FROM f),
     c AS (SELECT fat, CASE WHEN pct <= 80 THEN 'A' WHEN pct <= 95 THEN 'B' ELSE 'C' END AS classe FROM a)
SELECT classe, COUNT(*) AS produtos, ROUND(100.0 * SUM(fat) / (SELECT SUM(fat) FROM c), 2) AS pct_faturamento
FROM c
GROUP BY classe

O acumulado serve só para classificar. O pct_faturamento de cada classe é a soma do faturamento dos seus produtos sobre o total, e a curva mostra poucos produtos A concentrando a maior parte do dinheiro.$q$),
  ($q$sql-final-m3-e6$q$, $q$WITH gasto AS (
  SELECT customer_id, SUM(total) AS g
  FROM sales
  GROUP BY customer_id
),
acum AS (
  SELECT g,
         SUM(g) OVER (ORDER BY g DESC, customer_id) AS acumulado,
         SUM(g) OVER () AS total_geral
  FROM gasto
)
SELECT COUNT(*) AS qtd_clientes
FROM acum
WHERE acumulado - g < 0.5 * total_geral

Filtrar acumulado <= 50% deixaria de fora o cliente que cruza a linha, e ele é justamente o que completa a metade. Testar o acumulado anterior (acumulado - g) conta todos os clientes necessários, inclusive o que ultrapassa.$q$),
  ($q$sql-final-m4-e1$q$, $q$WITH f AS (SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id),
     d AS (SELECT s.seller_id, SUM(r.refund) AS reembolsos
           FROM returns r JOIN sales s ON s.sale_id = r.sale_id GROUP BY s.seller_id)
SELECT se.name, st.name AS loja, f.faturamento, COALESCE(d.reembolsos, 0) AS reembolsos,
       f.faturamento - COALESCE(d.reembolsos, 0) AS liquido
FROM sellers se
JOIN stores st ON st.store_id = se.store_id
JOIN f ON f.seller_id = se.seller_id
LEFT JOIN d ON d.seller_id = se.seller_id

Agregar faturamento e reembolsos separadamente evita qualquer duplicação. O LEFT JOIN com COALESCE mantém os vendedores sem devolução, com reembolso 0 e líquido igual ao faturamento.$q$),
  ($q$sql-final-m4-e2$q$, $q$WITH c AS (SELECT seller_id, customer_id, COUNT(*) AS compras FROM sales GROUP BY seller_id, customer_id)
SELECT se.name, COUNT(*) AS clientes, COUNT(*) FILTER (WHERE c.compras >= 2) AS clientes_recorrentes
FROM c
JOIN sellers se ON se.seller_id = c.seller_id
GROUP BY se.seller_id, se.name

A CTE muda a granularidade para um par vendedor e cliente por linha, o que torna COUNT(*) uma contagem de clientes distintos. Pelo menos 2 vezes é >= 2, então quem comprou exatamente duas vezes já é recorrente.$q$),
  ($q$sql-final-m4-e3$q$, $q$WITH m AS (SELECT seller_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2),
     r AS (SELECT *, RANK() OVER (PARTITION BY seller_id ORDER BY faturamento DESC) AS rk FROM m)
SELECT se.name, r.mes, r.faturamento
FROM r
JOIN sellers se ON se.seller_id = r.seller_id
WHERE r.rk = 1

A partição por seller_id faz cada vendedor ter o seu próprio 1º lugar. Sem ela, o ranking seria entre todos os pares vendedor e mês, e só o melhor do reino apareceria.$q$),
  ($q$sql-final-m4-e4$q$, $q$WITH f AS (SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id),
     d AS (SELECT s.seller_id, SUM(r.refund) AS reembolsos FROM returns r JOIN sales s ON s.sale_id = r.sale_id GROUP BY s.seller_id),
     l AS (SELECT se.name, st.region, f.faturamento - COALESCE(d.reembolsos, 0) AS liquido
           FROM sellers se
           JOIN stores st ON st.store_id = se.store_id
           JOIN f ON f.seller_id = se.seller_id
           LEFT JOIN d ON d.seller_id = se.seller_id),
     m AS (SELECT *, AVG(liquido) OVER (PARTITION BY region) AS media_regiao FROM l)
SELECT name, region, ROUND(0.05 * liquido, 2) AS bonus
FROM m
WHERE liquido > media_regiao

A média em janela por região coloca a régua certa ao lado de cada vendedor, e o filtro fica numa etapa externa porque window functions não podem ir no WHERE. O bônus é sobre o líquido, não sobre o faturamento bruto.$q$),
  ($q$sql-final-m4-e5$q$, $q$WITH f AS (SELECT st.region, SUM(s.total) AS faturamento FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region),
     d AS (SELECT st.region, SUM(r.refund) AS reembolsos
           FROM returns r JOIN sales s ON s.sale_id = r.sale_id JOIN stores st ON st.store_id = s.store_id GROUP BY st.region),
     l AS (SELECT f.region, f.faturamento - COALESCE(d.reembolsos, 0) AS liquido FROM f LEFT JOIN d ON d.region = f.region)
SELECT region, liquido,
       ROUND(100.0 * liquido / SUM(liquido) OVER (), 2) AS pct_liquido,
       RANK() OVER (ORDER BY liquido DESC) AS posicao
FROM l
ORDER BY liquido DESC

Faturamento e reembolsos são agregados por região separadamente e só então subtraídos. O percentual usa o líquido do reino como denominador, e o exercício é ordenado.$q$),
  ($q$sql-final-m4-e6$q$, $q$WITH v AS (
  SELECT st.region, se.name,
         SUM(s.total) - COALESCE(SUM(r.refund), 0) AS liquido
  FROM sales s
  JOIN sellers se ON se.seller_id = s.seller_id
  JOIN stores st ON st.store_id = s.store_id
  LEFT JOIN returns r ON r.sale_id = s.sale_id
  GROUP BY st.region, se.seller_id, se.name
),
k AS (
  SELECT region, name, liquido,
         ROW_NUMBER() OVER (PARTITION BY region ORDER BY liquido DESC) AS pos
  FROM v
)
SELECT region, name, liquido
FROM k
WHERE pos = 1

O líquido precisa ser calculado antes do ranking, e o ranking reinicia em cada região. Usar o faturamento bruto poderia coroar um vendedor cujas vendas foram devolvidas depois.$q$),
  ($q$sql-final-m5-e1$q$, $q$WITH c AS (SELECT category, COUNT(*) AS produtos FROM products GROUP BY category),
     f AS (SELECT p.category, SUM(s.total) AS faturamento
           FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category)
SELECT c.category, c.produtos, COALESCE(f.faturamento, 0) AS faturamento
FROM c
LEFT JOIN f ON f.category = c.category

Contar produtos depois de juntar com sales contaria vendas, não produtos (fan-out). Agregando cada lado antes, as duas CTEs têm uma linha por categoria e o JOIN não duplica nada.$q$),
  ($q$sql-final-m5-e2$q$, $q$WITH o AS (SELECT customer_id, sale_date,
                  ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS n
           FROM sales)
SELECT COUNT(*) AS clientes
FROM o a
JOIN o b ON b.customer_id = a.customer_id AND a.n = 1 AND b.n = 2
WHERE b.sale_date - a.sale_date <= 30

Cada par (compra 1, compra 2) aparece uma vez por cliente, então COUNT(*) conta clientes. O <= inclui quem voltou exatamente no 30º dia, e esse caso existe nos dados.$q$),
  ($q$sql-final-m5-e3$q$, $q$WITH m AS (SELECT store_id,
                  SUM(CASE WHEN sale_date >= DATE '2026-03-01' AND sale_date < DATE '2026-04-01' THEN total ELSE 0 END) AS marco,
                  SUM(CASE WHEN sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-05-01' THEN total ELSE 0 END) AS abril
           FROM sales GROUP BY store_id)
SELECT store_id, marco, abril, ROUND(100.0 * (abril - marco) / NULLIF(marco, 0), 2) AS variacao_pct
FROM m

O ELSE 0 dá 0 ao mês sem vendas, e o NULLIF(marco, 0) evita o erro de divisão por zero devolvendo NULL. Trocar esse NULL por 0 seria afirmar que não houve variação, o que é falso.$q$),
  ($q$sql-final-m5-e4$q$, $q$WITH f AS (SELECT p.category, SUM(s.total) AS fat FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category),
     t AS (SELECT category, 100.0 * fat / SUM(fat) OVER () AS pct FROM f)
SELECT category, ROUND(pct, 2) AS pct
FROM t
WHERE pct > 20

A window function é calculada depois do WHERE da mesma consulta. Calculando o percentual numa CTE e filtrando por fora, o denominador continua sendo o reino inteiro.$q$),
  ($q$sql-final-m5-e5$q$, $q$SELECT c.tier, COUNT(DISTINCT s.customer_id) AS clientes, SUM(r.refund) AS reembolsado
FROM returns r
JOIN sales s ON s.sale_id = r.sale_id
JOIN customers c ON c.customer_id = s.customer_id
GROUP BY c.tier

Cada linha é uma devolução, então um cliente com duas devoluções aparece duas vezes. COUNT(DISTINCT) conta clientes, enquanto o SUM do refund precisa mesmo somar todas as devoluções.$q$),
  ($q$sql-final-m5-e6$q$, $q$Com 2 vendedores por loja, cada venda aparece uma vez para cada vendedor depois dos dois JOINs, e a soma dobra. Um erro que é um múltiplo exato do valor correto é a assinatura de um JOIN que multiplica linhas, e a validação mais barata é comparar o total com SUM(total) direto na tabela de vendas.$q$),
  ($q$sql-final-m6-e1$q$, $q$SELECT SUM(s.total) AS faturamento,
       COUNT(*) AS vendas,
       COUNT(DISTINCT s.customer_id) AS clientes,
       ROUND(AVG(s.total), 2) AS ticket_medio,
       ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 2) AS pct_devolvidas
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id

Um único LEFT JOIN serve às cinco métricas, porque as vendas continuam uma por linha. A taxa usa COUNT(r.return_id) no numerador, que ignora os NULLs deixados pelas vendas sem devolução.$q$),
  ($q$sql-final-m6-e2$q$, $q$WITH rc AS (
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
SELECT region, fat_regiao AS faturamento, category AS categoria_lider,
       ROUND(100.0 * fat / fat_regiao, 2) AS pct_lider
FROM r
WHERE pos = 1

As duas janelas (ROW_NUMBER e SUM) usam a mesma partição por região, de modo que a categoria líder e o total da região saem na mesma linha. Assim, o relatório mostra o líder sem perder a referência do total.$q$),
  ($q$sql-final-m6-e3$q$, $q$WITH mensal AS (
  SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento
  FROM sales
  GROUP BY TO_CHAR(sale_date, 'YYYY-MM')
)
SELECT mes, faturamento,
       ROUND(100.0 * (faturamento - LAG(faturamento) OVER (ORDER BY mes)) / LAG(faturamento) OVER (ORDER BY mes), 2) AS variacao_pct,
       SUM(faturamento) OVER (ORDER BY mes) AS acumulado
FROM mensal

Primeiro se muda a granularidade (de venda para mês) e só depois se aplicam as janelas. O LAG devolve NULL no primeiro mês, que é o comportamento desejado para a variação de janeiro.$q$),
  ($q$sql-final-m6-e4$q$, $q$SELECT c.tier,
       COUNT(DISTINCT c.customer_id) AS compradores,
       ROUND(SUM(s.total) / COUNT(DISTINCT c.customer_id), 2) AS gasto_medio,
       ROUND(100.0 * SUM(s.total) / SUM(SUM(s.total)) OVER (), 2) AS pct_faturamento
FROM customers c
JOIN sales s ON s.customer_id = c.customer_id
GROUP BY c.tier

A janela é avaliada depois do GROUP BY, então SUM(SUM(...)) OVER () soma os grupos já agregados e entrega o total do reino em cada linha. O JOIN com customers só descarta quem nunca comprou, que não entra em nenhuma das métricas.$q$),
  ($q$sql-final-m6-e5$q$, $q$WITH loja AS (SELECT store_id, SUM(total) AS t FROM sales GROUP BY store_id),
     cat AS (
       SELECT p.category, SUM(s.total) AS t
       FROM sales s JOIN products p ON p.product_id = s.product_id
       GROUP BY p.category
     ),
     vend AS (SELECT seller_id, SUM(total) AS t FROM sales GROUP BY seller_id),
     tot AS (
       SELECT (SELECT SUM(t) FROM loja) AS total_lojas,
              (SELECT SUM(t) FROM cat) AS total_categorias,
              (SELECT SUM(t) FROM vend) AS total_vendedores
     )
SELECT total_lojas, total_categorias, total_vendedores,
       CASE WHEN total_lojas = total_categorias AND total_categorias = total_vendedores THEN 'sim' ELSE 'nao' END AS confere
FROM tot

Somar o mesmo dado por agrupamentos diferentes e comparar os totais é uma soma de controle: se uma agregação perdeu linhas (INNER JOIN) ou duplicou (fan-out), seu total diverge dos demais.$q$),
  ($q$sql-final-m6-e6$q$, $q$JOINs que perdem ou multiplicam linhas não produzem erro. Só uma soma de controle contra a fonte revela a diferença. DISTINCT esconderia duplicatas legítimas e inventadas sem corrigir a causa, e olhar as primeiras linhas não percebe um problema que está espalhado pelas demais.$q$),
  ($q$sql-final-m7-e1$q$, $q$WITH primeira AS (
  SELECT customer_id, DATE_TRUNC('month', MIN(sale_date))::date AS coorte
  FROM sales
  GROUP BY customer_id
),
flag AS (
  SELECT p.customer_id, p.coorte,
         EXISTS (
           SELECT 1 FROM sales s
           WHERE s.customer_id = p.customer_id
             AND DATE_TRUNC('month', s.sale_date)::date = (p.coorte + INTERVAL '1 month')::date
         ) AS voltou
  FROM primeira p
)
SELECT TO_CHAR(coorte, 'YYYY-MM') AS coorte,
       COUNT(*) AS clientes,
       COUNT(*) FILTER (WHERE voltou) AS voltaram,
       ROUND(100.0 * COUNT(*) FILTER (WHERE voltou) / COUNT(*), 2) AS pct_voltaram
FROM flag
GROUP BY coorte

EXISTS transforma a pergunta "voltou no mês seguinte?" em um indicador por cliente, e a igualdade entre meses truncados garante o mês imediatamente seguinte. Retenção de curto prazo é mais exigente do que "voltou alguma vez".$q$),
  ($q$sql-final-m7-e2$q$, $q$WITH g AS (
  SELECT customer_id,
         COALESCE(SUM(total) FILTER (WHERE sale_date < '2026-04-01'), 0) AS gasto_t1,
         COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-04-01'), 0) AS gasto_t2
  FROM sales
  GROUP BY customer_id
)
SELECT customer_id, gasto_t1, gasto_t2
FROM g
WHERE gasto_t1 >= 1500 AND gasto_t2 < 1500

A regra de segmento é aplicada nos dois trimestres e a lista é a diferença entre os dois: quem estava acima do corte e caiu abaixo dele. Comparar apenas t2 < t1 listaria também quem teve uma pequena queda sem mudar de segmento.$q$),
  ($q$sql-final-m7-e3$q$, $q$WITH f AS (
  SELECT st.region, s.product_id, SUM(s.total) AS fat
  FROM sales s
  JOIN stores st ON st.store_id = s.store_id
  GROUP BY st.region, s.product_id
),
r AS (
  SELECT region, product_id, fat,
         ROW_NUMBER() OVER (PARTITION BY region ORDER BY fat DESC, product_id) AS pos,
         LEAD(fat) OVER (PARTITION BY region ORDER BY fat DESC, product_id) AS fat_segundo
  FROM f
)
SELECT region, product_id, fat - fat_segundo AS vantagem
FROM r
WHERE pos = 1

Se o filtro pos = 1 fosse aplicado antes do LEAD, o segundo colocado já teria sumido. Por isso as duas janelas são calculadas na mesma etapa, e o filtro vem depois, na consulta de fora.$q$),
  ($q$sql-final-m7-e4$q$, $q$SELECT sale_id, category, total, ROUND(total / media, 2) AS razao
FROM (
  SELECT s.sale_id, p.category, s.total,
         AVG(s.total) OVER (PARTITION BY p.category) AS media
  FROM sales s
  JOIN products p ON p.product_id = s.product_id
) t
WHERE total >= 2.5 * media

A janela anexa a média da categoria a cada venda, e a comparação com 2,5 vezes essa média expõe as vendas atípicas para a sua própria categoria. Compará-las com a média do reino marcaria como suspeita toda venda de uma categoria cara.$q$),
  ($q$sql-final-m7-e5$q$, $q$SELECT store_id,
       ROUND(100.0 * SUM(total) FILTER (WHERE EXTRACT(DOW FROM sale_date) IN (0, 6)) / SUM(total), 2) AS pct_fim_de_semana
FROM sales
GROUP BY store_id

Uma soma condicional e uma soma total no mesmo GROUP BY entregam numerador e denominador na mesma passada. A medida em dinheiro e a medida em quantidade de vendas podem contar histórias diferentes.$q$),
  ($q$sql-final-m7-e6$q$, $q$WITH meses AS (
  SELECT DISTINCT customer_id,
         (EXTRACT(YEAR FROM sale_date) * 12 + EXTRACT(MONTH FROM sale_date))::int AS idx
  FROM sales
),
com_lag AS (
  SELECT customer_id, idx,
         LAG(idx, 2) OVER (PARTITION BY customer_id ORDER BY idx) AS idx_2_atras
  FROM meses
)
SELECT DISTINCT customer_id
FROM com_lag
WHERE idx - idx_2_atras = 2

O índice de mês corrido transforma "consecutivos" em aritmética simples. Com um registro por cliente e mês, a linha dois passos atrás só está a distância 2 se os três meses forem seguidos, e uma lacuna daria uma distância maior.$q$),
  ($q$py-basics-m1-e1$q$, $q$total_kg = harvests['kg'].sum()
n = len(harvests)
resultado = total_kg / n

A média é a soma dividida pela quantidade. O operador / faz divisão real; com // você perderia as casas decimais.$q$),
  ($q$py-basics-m1-e2$q$, $q$resultado = [nome.upper() for nome in species['name']]

A list comprehension percorre cada nome e aplica .upper(), que devolve uma nova string em maiúsculas. O resultado é uma lista com um item por espécie.$q$),
  ($q$py-basics-m1-e3$q$, $q$maior_kg = harvests['kg'].max()
menor_kg = harvests['kg'].min()
resultado = round(maior_kg - menor_kg, 2)

Amplitude é maior menos menor. Guardar cada extremo numa variável deixa o cálculo legível, e o round(..., 2) fixa as casas decimais.$q$),
  ($q$py-basics-m1-e4$q$, $q$resultado = [nome for nome, preco in zip(species['name'], species['price_kg']) if preco > 50]

O zip entrega nome e preço lado a lado, e o if no fim da comprehension só deixa passar as espécies que satisfazem a condição. Maior que 50 é estrito: 50 exatos não entra.$q$),
  ($q$py-basics-m1-e5$q$, $q$resultado = [round(v / k, 2) for z, k, v in zip(harvests['zone'], harvests['kg'], harvests['value']) if z == 'Vale Sombrio']

O zip percorre as três colunas em paralelo, o if mantém só a zona Vale Sombrio e round(v / k, 2) calcula o valor por quilo de cada colheita. A ordem da divisão importa: valor sobre peso.$q$),
  ($q$py-basics-m2-e1$q$, $q$resultado = {n: p for n, c, p in zip(species['name'], species['category'], species['price_kg']) if c in ('Fungo', 'Resina')}

A dict comprehension monta os pares nome: preço e o if com in aceita as duas categorias de uma vez, sem encadear or.$q$),
  ($q$py-basics-m2-e2$q$, $q$contagem = {}
for zona in harvests['zone']:
    contagem[zona] = contagem.get(zona, 0) + 1
resultado = contagem

O get devolve 0 quando a zona ainda não apareceu, e a cada colheita o contador daquela zona cresce 1. É o padrão de contagem com dicionário.$q$),
  ($q$py-basics-m2-e3$q$, $q$contagem = {}
for categoria in species['category']:
    contagem[categoria] = contagem.get(categoria, 0) + 1
resultado = contagem

Cada espécie soma 1 ao contador da sua categoria. O valor padrão 0 no get garante que a primeira ocorrência vire 1.$q$),
  ($q$py-basics-m2-e4$q$, $q$kg_zona = {}
for zona, kg in zip(harvests['zone'], harvests['kg']):
    kg_zona[zona] = kg_zona.get(zona, 0) + kg
resultado = {z: round(t, 2) for z, t in kg_zona.items()}

O dicionário acumula o peso por zona e só no fim cada total é arredondado. Arredondar no fim evita somar erros de arredondamento.$q$),
  ($q$py-basics-m2-e5$q$, $q$nomes = dict(zip(collectors['collector_id'], collectors['name']))
contagem = {}
for cid in harvests['collector_id']:
    nome = nomes[cid]
    contagem[nome] = contagem.get(nome, 0) + 1
resultado = contagem

O dicionário nomes traduz cada id em nome, e a contagem usa o nome como chave. É um join feito à mão com dicionário.$q$),
  ($q$py-basics-m3-e1$q$, $q$def porte(kg):
    if kg < 5:
        return 'pequena'
    if kg < 10:
        return 'média'
    return 'grande'

harvests['porte'] = harvests['kg'].apply(porte)
resultado = harvests[['harvest_id', 'porte']]

Cada return encerra a função, então depois de passar por kg < 5 só sobra testar kg < 10. O .apply chama porte para cada valor da coluna kg.$q$),
  ($q$py-basics-m3-e2$q$, $q$def preco_final(preco, categoria):
    return preco * (0.8 if categoria == 'Armas' else 0.9)

products['preco_final'] = [preco_final(p, c) for p, c in zip(products['unit_price'], products['category'])]
resultado = products[['product_id', 'preco_final']]

Aplicar um desconto é multiplicar pelo que sobra (1 menos o desconto). A função recebe preço e categoria, e a list comprehension com zip a chama para cada produto.$q$),
  ($q$py-basics-m3-e3$q$, $q$def faixa(preco):
    if preco < 30:
        return 'barata'
    if preco < 100:
        return 'média'
    return 'cara'

species['faixa'] = species['price_kg'].apply(faixa)
resultado = species[['name', 'faixa']]

Como cada return sai da função, testar os limites em ordem crescente garante que cada preço caia numa só faixa.$q$),
  ($q$py-basics-m3-e4$q$, $q$def com_imposto(valor, taxa=0.1):
    return round(valor * (1 + taxa), 2)

sales['total_com_imposto'] = sales['total'].apply(com_imposto)
resultado = sales[['sale_id', 'total_com_imposto']]

Somar 10% é multiplicar por 1.1. Como o apply passa só um argumento, a taxa usa o padrão definido na assinatura.$q$),
  ($q$py-basics-m3-e5$q$, $q$def valor_por_kg(zona):
    kg = 0
    valor = 0
    for z, k, v in zip(harvests['zone'], harvests['kg'], harvests['value']):
        if z == zona:
            kg += k
            valor += v
    return round(valor / kg, 2)

zonas = ['Bosque Norte', 'Pântano Antigo', 'Vale Sombrio', 'Clareira Dourada']
resultado = {z: valor_por_kg(z) for z in zonas}

O valor por kg da zona é soma de value dividida por soma de kg. Fazer a média dos value / kg de cada colheita daria peso igual a colheitas pequenas e grandes, e o número muda.$q$),
  ($q$py-basics-m4-e1$q$, $q$valores = [v for z, v in zip(harvests['zone'], harvests['value']) if z == 'Clareira Dourada']
resultado = round(sum(valores), 2)

A comprehension separa os valores da zona pedida e sum soma a lista. O round no fim deixa duas casas.$q$),
  ($q$py-basics-m4-e2$q$, $q$guilda = dict(zip(collectors['collector_id'], collectors['guild']))
totais = {}
for cid, valor in zip(harvests['collector_id'], harvests['value']):
    g = guilda[cid]
    totais[g] = totais.get(g, 0) + valor
resultado = {g: round(t, 2) for g, t in totais.items()}

O dicionário traduz cada coletor na sua guild e o acumulador soma o value por guild. O arredondamento acontece só no final.$q$),
  ($q$py-basics-m4-e3$q$, $q$def bonus(valor):
    if valor < 300:
        return 0
    if valor < 600:
        return valor * 0.05
    return valor * 0.08

nomes = dict(zip(collectors['collector_id'], collectors['name']))
pagar = {}
for cid, valor in zip(harvests['collector_id'], harvests['value']):
    nome = nomes[cid]
    pagar[nome] = pagar.get(nome, 0) + bonus(valor)
resultado = {n: round(b, 2) for n, b in pagar.items()}

A faixa do bônus vale para cada colheita isolada, então a função é aplicada em cada value antes de somar. Aplicar sobre o total do coletor mudaria as faixas.$q$),
  ($q$py-basics-m4-e4$q$, $q$especies = {cid: set() for cid in collectors['collector_id']}
for cid, sid in zip(harvests['collector_id'], harvests['species_id']):
    especies[cid].add(sid)
nomes = dict(zip(collectors['collector_id'], collectors['name']))
resultado = {nomes[cid]: len(s) for cid, s in especies.items()}

Pré-criar um set vazio por coletor garante que quem nunca colheu apareça com 0, e o set descarta espécies repetidas, então len conta só as distintas.$q$),
  ($q$py-basics-m4-e5$q$, $q$totais = {}
for cid, valor in zip(harvests['collector_id'], harvests['value']):
    totais[cid] = totais.get(cid, 0) + valor
media = sum(totais.values()) / len(totais)
nomes = dict(zip(collectors['collector_id'], collectors['name']))
resultado = [nomes[cid] for cid, t in totais.items() if t > media]

A média considera só quem colheu (len(totais)). A comprehension percorre os pares do dicionário e troca o id pelo nome dos que superam a média.$q$),
  ($q$py-basics-m5-e1$q$, $q$coletores = set(harvests['collector_id'])
resultado = round(len(harvests) / len(coletores), 2)

// corta as casas decimais, e dividir por len(collectors) conta quem nunca colheu. O set de collector_id de harvests dá exatamente os coletores ativos.$q$),
  ($q$py-basics-m5-e2$q$, $q$maior = {}
for cid, kg in zip(harvests['collector_id'], harvests['kg']):
    if kg > maior.get(cid, 0):
        maior[cid] = kg
resultado = maior

Uma chave de dicionário guarda um valor só, então atribuir direto mantém o último. O if compara com o valor atual e só troca quando encontra um kg maior.$q$),
  ($q$py-basics-m5-e3$q$, $q$nomes = dict(zip(species['species_id'], species['name']))
contagem = {}
for sid in harvests['species_id']:
    nome = nomes.get(sid, 'desconhecida')
    contagem[nome] = contagem.get(nome, 0) + 1
resultado = contagem

O get com padrão transforma a chave ausente em desconhecida, e essas colheitas entram na contagem como um grupo próprio em vez de derrubar o código.$q$),
  ($q$py-basics-m5-e4$q$, $q$pesos = [float(k.replace(',', '.')) for k in field_log['kg'] if isinstance(k, str) and k != 'n/d']
resultado = max(pesos)

max sobre textos compara letra a letra, e 'n' vem depois dos dígitos. Convertendo para float, a comparação passa a ser numérica.$q$),
  ($q$py-basics-m5-e5$q$, $q$resultado = sum(1 for nome in field_log['collector'] if nome.strip().lower() == 'ayla musgo')

Normalizar o texto (strip e lower) faz todas as variações virarem a mesma string, então a comparação encontra todas as linhas da coletora.$q$),
  ($q$py-loops-m1-e1$q$, $q$n = 0
total = 0
for kg in harvests['kg']:
    if kg >= 10:
        n += 1
        total += kg
resultado = {'colheitas': n, 'kg': round(total, 2)}

O laço visita cada peso uma vez e o if filtra as colheitas pesadas. A armadilha é a indentação: se total += kg ficar fora do if, você soma o peso de todas as colheitas.$q$),
  ($q$py-loops-m1-e2$q$, $q$metas = []
for mes in range(1, 7):
    metas.append((mes, 50 + 8 * (mes - 1)))
resultado = metas

range(1, 7) gera 1, 2, 3, 4, 5 e 6: o fim nunca entra. A meta cresce 8 kg por mês decorrido, por isso o fator é mes - 1 (no mês 1 ainda não houve aumento).$q$),
  ($q$py-loops-m1-e3$q$, $q$valores = list(harvests['value'])
acum = 0
i = 0
while acum <= 5000:
    acum += valores[i]
    i += 1
resultado = i

O while repete enquanto a condição for verdadeira e i avança uma posição por volta. Como i é incrementado logo depois da soma, ao sair ele já conta a colheita que cruzou o limite.$q$),
  ($q$py-loops-m1-e4$q$, $q$range(inicio, fim, passo) começa em 2 e soma 3 a cada volta: 2, 5, 8. O próximo seria 11, mas o fim nunca é incluído, então o laço para no 8.$q$),
  ($q$py-loops-m1-e5$q$, $q$nomes = list(species['name'])
rotulos = []
for pos, nome in enumerate(nomes[:5], start=1):
    rotulos.append(f'{pos}. {nome}')
resultado = rotulos

O fatiamento nomes[:5] corta a lista antes do laço e o enumerate entrega a posição junto do nome. Sem start=1 a numeração começaria em 0, o padrão do Python.$q$),
  ($q$py-loops-m2-e1$q$, $q$atual = set(harvests['species_id'])
anterior = set(harvests_2025['species_id'])
novas = atual - anterior
resultado = sorted(novas)

O set elimina repetições e a diferença atual - anterior mantém só o que é novo. A interseção (&) responderia outra pergunta: o que aparece nos dois períodos.$q$),
  ($q$py-loops-m2-e2$q$, $q$achou = None
for hid, sid, kg in zip(harvests['harvest_id'], harvests['species_id'], harvests['kg']):
    if sid == 3 and kg > 5:
        achou = hid
        break
resultado = achou

O break interrompe o for no primeiro acerto, então achou guarda a primeira colheita que satisfaz a regra. Sem o break, o laço continua e termina com a ÚLTIMA colheita que satisfaz a regra.$q$),
  ($q$py-loops-m2-e3$q$, $q$total = 0
for sid, kg, v in zip(harvests['species_id'], harvests['kg'], harvests['value']):
    if sid == 13 or kg < 1:
        continue
    total += v
resultado = round(total, 2)

O continue descarta a colheita atual e segue para a próxima, então total += v só roda para os registros válidos. A armadilha é o and: nenhuma colheita é ao mesmo tempo da espécie 13 e menor que 1 kg, então nada seria pulado.$q$),
  ($q$py-loops-m2-e4$q$, $q$pares = list(zip(harvests['kg'], harvests['harvest_id']))
ordenados = sorted(pares, reverse=True)
resultado = [(hid, kg) for kg, hid in ordenados[:3]]

Tuplas são comparadas elemento a elemento, por isso colocar kg na frente faz o sorted ordenar pelo peso. O reverse=True deixa o mais pesado no início e o fatiamento [:3] fica só com o pódio.$q$),
  ($q$py-loops-m2-e5$q$, $q$O estoque passa por 85, 70, 55, 40 e 25. Antes de cada volta o while testa estoque > 30: com 40 ainda entra mais uma vez e chega a 25, que interrompe o laço. Foram 5 voltas.$q$),
  ($q$py-loops-m3-e1$q$, $q$kgs = list(harvests['kg'])
zonas = list(harvests['zone'])
total = 0
for i in range(len(kgs)):
    if zonas[i] == 'Bosque Norte':
        total += kgs[i]
resultado = round(total, 2)

range(len(kgs)) gera 0, 1, ..., len - 1, exatamente as posições válidas. Começar em 1 é o erro clássico de quem conta a partir de 1: a colheita da posição 0 nunca entra na soma.$q$),
  ($q$py-loops-m3-e2$q$, $q$caras = []
for hid, v in zip(harvests['harvest_id'], harvests['value']):
    if v > 1500:
        caras.append(hid)
resultado = caras

Com caras = [] dentro do laço, cada volta jogava fora o que tinha sido guardado e só sobrava a última colheita. O acumulador nasce uma vez, antes do for, e só recebe append dentro dele.$q$),
  ($q$py-loops-m3-e3$q$, $q$O break encerra o laço inteiro no primeiro peso inválido (0.0), então A só somou 4.2. O continue pula apenas o item inválido e segue: B soma 4.2 + 7.5 + 3.3 = 15.0. Para descartar registros ruins e continuar, use continue.$q$),
  ($q$py-loops-m3-e4$q$, $q$nomes = list(collectors['name'])
guildas = list(collectors['guild'])
duplas = []
for i in range(len(nomes)):
    for j in range(i + 1, len(nomes)):
        if guildas[i] == guildas[j]:
            duplas.append((nomes[i], nomes[j]))
resultado = duplas

O laço interno começa em i + 1, então cada par de posições é visitado uma vez e sempre com i < j. Com range(len(nomes)) nos dois laços, cada dupla apareceria duas vezes e ainda surgiriam pares de uma pessoa com ela mesma.$q$),
  ($q$py-loops-m3-e5$q$, $q$for especie, tipo, kg in movimentos:
    if tipo == 'entrada':
        estoque[especie] = estoque.get(especie, 0) + kg
    elif estoque.get(especie, 0) >= kg:
        estoque[especie] -= kg
resultado = estoque

A entrada usa get com padrão 0, o que cria a Trufa-sombria. A saída de 6 kg de Resina-âmbar é recusada porque só há 4.5 kg; sem essa checagem o estoque ficaria negativo, algo impossível no armazém.$q$),
  ($q$py-functions-m1-e1$q$, $q$def resumo(valores):
    media = round(sum(valores) / len(valores), 2)
    return min(valores), max(valores), media

minimo, maximo, media = resumo(list(harvests['kg']))
resultado = [minimo, maximo, media]

O return com vírgulas devolve uma tupla e a chamada desempacota os três valores na ordem em que foram devolvidos. Trocar a ordem no return troca o significado das variáveis de quem chama.$q$),
  ($q$py-functions-m1-e2$q$, $q$def preco_lote(kg, preco_kg, taxa=0.05):
    return round(kg * preco_kg * (1 + taxa), 2)

resultado = [preco_lote(3, 42.5), preco_lote(2, 215, taxa=0), preco_lote(5.5, 64.2, taxa=0.12)]

O valor padrão só é usado quando a chamada não informa a taxa. Um pedido isento precisa dizer isso de forma explícita com taxa=0; se você omitir, ele paga os 5% padrão.$q$),
  ($q$py-functions-m1-e3$q$, $q$print só mostra o valor na tela; ele não devolve nada para quem chamou. Sem return, toda função devolve None, então x fica None mesmo que 5.0 apareça no console.$q$),
  ($q$py-functions-m1-e4$q$, $q$def variacao(antes, depois):
    if antes == 0:
        return None
    return round((depois - antes) / antes * 100, 1)

totais = [('jan', 0.0, 320.0), ('fev', 320.0, 410.0), ('mar', 410.0, 369.0), ('abr', 369.0, 369.0)]
resultado = [(mes, variacao(a, d)) for mes, a, d in totais]

O retorno antecipado protege a divisão: em janeiro a função sai com None antes de dividir por zero. A base da variação é o valor ANTES; dividir pelo depois mede outra coisa.$q$),
  ($q$py-functions-m1-e5$q$, $q$def media(valores):
    return sum(valores) / len(valores)

def classifica(preco, referencia):
    if preco > referencia:
        return 'acima'
    return 'abaixo'

ref = media(list(species['price_kg']))
resultado = {nome: classifica(p, ref) for nome, p in zip(species['name'], species['price_kg'])}

Cada função tem uma responsabilidade e uma alimenta a outra. A referência vem dos dados (cerca de 61.22), e não de um número escolhido a olho, então a regra continua certa se o catálogo mudar.$q$),
  ($q$py-functions-m2-e1$q$, $q$def soma_se(rotulos, valores, alvo):
    total = 0
    for r, v in zip(rotulos, valores):
        if r == alvo:
            total += v
    return round(total, 2)

for z in zonas:
    resultado.append((z, soma_se(harvests['zone'], harvests['kg'], z), soma_se(harvests['zone'], harvests['value'], z)))

Como a função recebe as listas por parâmetro, a mesma lógica serve para kg e para value. Isso evita copiar e colar o laço, que é onde um ajuste feito em uma cópia costuma ser esquecido na outra.$q$),
  ($q$py-functions-m2-e2$q$, $q$def sobrenome(nome):
    return nome.split()[-1]

resultado = sorted(collectors['name'], key=sobrenome)

Funções também são valores: o sorted recebe sobrenome e a chama para cada nome. Escrever key=sobrenome() daria erro, porque você estaria passando o resultado de uma chamada, e não a função.$q$),
  ($q$py-functions-m2-e3$q$, $q$def resumo_coletor(cid):
    n = 0
    kg = 0
    valor = 0
    for c, k, v in zip(harvests['collector_id'], harvests['kg'], harvests['value']):
        if c == cid:
            n += 1
            kg += k
            valor += v
    return {'colheitas': n, 'kg': round(kg, 2), 'valor': round(valor, 2)}

Uma função pode devolver um dicionário para entregar vários resultados com nome. Com o parâmetro, resumo_coletor(7) ou resumo_coletor(2) funcionam sem mudar uma linha.$q$),
  ($q$py-functions-m2-e4$q$, $q$Em aplica(200) a função usa o próprio parâmetro taxa, que vale o padrão 0.05: x = 210. Em aplica(200, taxa) a variável global taxa (0.1) é passada como argumento: y = 220. Dentro da função, o parâmetro taxa esconde a variável global de mesmo nome. Total: 430.$q$),
  ($q$py-functions-m2-e5$q$, $q$def eh_destaque(kg, valor, kg_min=8, valor_min=800):
    return kg >= kg_min and valor >= valor_min

resultado = [hid for hid, kg, v in zip(harvests['harvest_id'], harvests['kg'], harvests['value']) if eh_destaque(kg, v, kg_min=12, valor_min=1500)]

A função devolve um booleano, que serve direto como filtro. Nomear os argumentos evita o erro de passar 1500 e 12 na ordem trocada, o que exigiria 1500 kg e não acharia nada.$q$),
  ($q$py-functions-m3-e1$q$, $q$def soma_kg(pesos):
    total = 0
    for p in pesos:
        total += p
    return total

O return encerra a função no momento em que é executado. Indentado dentro do for, ele saía na primeira volta; alinhado com o for, ele só roda depois de todas as somas.$q$),
  ($q$py-functions-m3-e2$q$, $q$def registra(item, lista=None):
    if lista is None:
        lista = []
    lista.append(item)
    return lista

O Python avalia o valor padrão uma única vez, na definição da função. Com lista=[], todas as chamadas sem lista dividem o mesmo objeto, e as resinas herdaram os fungos. Com None, cada chamada cria uma lista nova.$q$),
  ($q$py-functions-m3-e3$q$, $q$Argumentos posicionais são ligados aos parâmetros pela ordem: valor = 0.1 e taxa = 500, o que dá 0.1 x (1 - 500) = -49.9, sem nenhum erro. Passar os argumentos pelo nome deixa a chamada imune à ordem.$q$),
  ($q$py-functions-m3-e4$q$, $q$def total_por(chaves, valores):
    totais = {}
    for c, v in zip(chaves, valores):
        totais[c] = totais.get(c, 0) + v
    return totais

resultado = {'zona_lider': max(por_zona, key=por_zona.get), 'coletor_lider': max(por_coletor, key=por_coletor.get)}

max(dicionario) sozinho compara as chaves (o maior texto ou o maior id), não os totais. Com key=por_zona.get, cada chave é comparada pelo total que guarda.$q$),
  ($q$py-functions-m3-e5$q$, $q$def limpa_nome(texto):
    return texto.strip().title()

def conta(itens):
    contagem = {}
    for item in itens:
        contagem[item] = contagem.get(item, 0) + 1
    return contagem

resultado = conta([limpa_nome(n) for n in field_log['collector']])

Cada função faz uma coisa e elas se encaixam: a saída de limpa_nome é a entrada de conta. Sem o strip, " ayla musgo" e "Ayla Musgo" virariam chaves diferentes mesmo com o title.$q$),
  ($q$py-dataframes-m1-e1$q$, $q$resultado = sales.shape

shape é um atributo, não um método, e devolve a tupla (linhas, colunas). len(sales) daria só as linhas.$q$),
  ($q$py-dataframes-m1-e2$q$, $q$resultado = customers['city'].isna().sum()

isna() cria uma máscara booleana e .sum() conta os True, porque True vale 1. Isso dá a quantidade de cidades nulas.$q$),
  ($q$py-dataframes-m1-e3$q$, $q$resultado = customers['tier'].value_counts()

value_counts agrupa os valores iguais e conta cada um, já devolvendo tier e count. nunique daria só quantos tiers existem.$q$),
  ($q$py-dataframes-m1-e4$q$, $q$resultado = returns.isna().sum().to_dict()

isna().sum() no DataFrame soma coluna a coluna, incluindo as que têm zero nulos, e to_dict transforma a Series no dicionário pedido.$q$),
  ($q$py-dataframes-m1-e5$q$, $q$numericas = sales.select_dtypes('number')
resultado = numericas.shape[1]

select_dtypes('number') filtra as colunas pelo tipo, e shape[1] conta as colunas do recorte. len(sales.columns) contaria também a data.$q$),
  ($q$py-dataframes-m2-e1$q$, $q$resultado = products[['name', 'category', 'unit_price']]

Os colchetes externos selecionam e a lista interna diz quais colunas, na ordem em que aparecem no resultado.$q$),
  ($q$py-dataframes-m2-e2$q$, $q$resultado = sales.iloc[10:20][['sale_id', 'total']]

iloc usa posições começando em 0 e exclui o fim da fatia, então iloc[10:20] pega as posições 10 a 19, que são da 11ª à 20ª linha.$q$),
  ($q$py-dataframes-m2-e3$q$, $q$resultado = products.loc[5:9, ['name', 'unit_price']]

Ao contrário do iloc, o loc inclui o limite final da fatia, então 5:9 traz os rótulos 5, 6, 7, 8 e 9.$q$),
  ($q$py-dataframes-m2-e4$q$, $q$resultado = sales.iloc[-5:][['sale_id', 'sale_date', 'total']]

iloc[-5:] começa cinco posições antes do fim e, sem limite final, vai até a última linha. Colocar -1 como fim deixaria a última de fora.$q$),
  ($q$py-dataframes-m2-e5$q$, $q$clientes = customers.set_index('customer_id')
resultado = clientes.loc[[3, 8, 15], ['name', 'tier']]

Sem o set_index, o índice é 0, 1, 2... e loc[[3, 8, 15]] pegaria outros clientes. Com customer_id no índice, o loc busca pelo id certo e o índice volta como coluna no resultado.$q$),
  ($q$py-dataframes-m3-e1$q$, $q$sales['comissao'] = sales['total'] * 0.08
resultado = sales[['sale_id', 'total', 'comissao']]

Multiplicar a coluna por 0.08 calcula a comissão de todas as vendas de uma vez. 8% em decimal é 0.08, não 0.8.$q$),
  ($q$py-dataframes-m3-e2$q$, $q$sales['tipo'] = np.where(sales['quantity'] >= 4, 'atacado', 'varejo')
resultado = sales[['sale_id', 'quantity', 'tipo']]

np.where avalia a condição em todas as linhas e escolhe entre os dois textos. O limite é inclusivo: quantity igual a 4 é atacado.$q$),
  ($q$py-dataframes-m3-e3$q$, $q$products['preco_promo'] = (products['unit_price'] * 0.85).round(2)
resultado = products[['product_id', 'unit_price', 'preco_promo']]

Pagar com 15% de desconto é multiplicar por 0.85. Os parênteses garantem que o round seja aplicado ao resultado da multiplicação.$q$),
  ($q$py-dataframes-m3-e4$q$, $q$sales['mes'] = sales['sale_date'].dt.month
sales['trimestre'] = (sales['mes'] - 1) // 3 + 1
resultado = sales[['sale_id', 'mes', 'trimestre']]

Subtrair 1 deixa os meses de 0 a 11, a divisão inteira por 3 agrupa de três em três e o + 1 numera os trimestres a partir de 1.$q$),
  ($q$py-dataframes-m3-e5$q$, $q$condicoes = [sales['total'] < 200, sales['total'] < 600]
escolhas = ['pequena', 'média']
sales['faixa'] = np.select(condicoes, escolhas, default='grande')
resultado = sales[['sale_id', 'total', 'faixa']]

Como np.select escolhe a primeira condição verdadeira, basta testar os limites em ordem crescente; quem não cai em nenhuma recebe o default grande.$q$),
  ($q$py-dataframes-m4-e1$q$, $q$resultado = round(orders['delivered_on'].isna().mean() * 100, 2)

isna() vira True/False e a média disso é a fração de nulos. Vezes 100 transforma a fração em percentual.$q$),
  ($q$py-dataframes-m4-e2$q$, $q$ficha = harvests.rename(columns={'harvest_id': 'colheita', 'value': 'valor'})
ficha['valor_kg'] = (ficha['valor'] / ficha['kg']).round(2)
resultado = ficha[['colheita', 'valor', 'valor_kg']]

O rename devolve uma cópia com os nomes em português, então as contas seguintes usam valor. valor_kg é valor dividido por kg, arredondado.$q$),
  ($q$py-dataframes-m4-e3$q$, $q$condicoes = [orders['amount'] < 200, orders['amount'] < 500]
escolhas = ['pequeno', 'médio']
orders['faixa'] = np.select(condicoes, escolhas, default='grande')
resultado = orders['faixa'].value_counts()

Testando o menor limite primeiro, cada pedido cai na primeira faixa que serve e o default cobre os grandes. value_counts então conta cada faixa.$q$),
  ($q$py-dataframes-m4-e4$q$, $q$categoria = dict(zip(species['species_id'], species['category']))
harvests['categoria'] = harvests['species_id'].map(categoria)
resultado = harvests['categoria'].value_counts()

map consulta o dicionário para cada linha e devolve NaN quando o id não existe. value_counts ignora esses NaN por padrão, como pede o enunciado.$q$),
  ($q$py-dataframes-m4-e5$q$, $q$ultimos = orders.iloc[-10:]
resultado = (ultimos['status'].value_counts(normalize=True) * 100).rename('pct')

iloc[-10:] pega as 10 últimas linhas, normalize=True transforma contagens em proporções e o * 100 vira percentual.$q$),
  ($q$py-dataframes-m5-e1$q$, $q$resultado = len(returns)

size conta células (linhas vezes colunas). len(returns) e returns.shape[0] contam só as linhas.$q$),
  ($q$py-dataframes-m5-e2$q$, $q$resultado = customers['city'].nunique()

nunique conta valores distintos descartando NaN, enquanto unique devolve o NaN junto e o len o conta como cidade.$q$),
  ($q$py-dataframes-m5-e3$q$, $q$resultado = customers['city'].value_counts(dropna=False)

Por padrão value_counts descarta NaN. Com dropna=False, os clientes sem cidade aparecem numa linha própria.$q$),
  ($q$py-dataframes-m5-e4$q$, $q$condicoes = [harvests['kg'] >= 8, harvests['kg'] >= 3]
escolhas = ['pesada', 'média']
harvests['faixa'] = np.select(condicoes, escolhas, default='leve')
resultado = harvests[['harvest_id', 'kg', 'faixa']]

Uma colheita de 9 kg satisfaz as duas condições, e np.select usa a primeira. Testando kg >= 8 antes, as pesadas aparecem.$q$),
  ($q$py-dataframes-m5-e5$q$, $q$calculado = (sales['quantity'] * sales['unit_price']).round(2)
sales['confere'] = np.where(sales['total'] == calculado, 'ok', 'diverge')
resultado = sales['confere'].value_counts()

Números de ponto flutuante carregam pequenos erros de representação. Arredondar a 2 casas (ou usar np.isclose) compara o que importa: os centavos.$q$),
  ($q$py-filters-m1-e1$q$, $q$resultado = products[(products['category'] == 'Poções') & (products['unit_price'] < 50)][['name', 'unit_price']]

Cada comparação gera uma máscara, e o & exige as duas verdadeiras. Os parênteses são obrigatórios porque & tem precedência maior que ==.$q$),
  ($q$py-filters-m1-e2$q$, $q$resultado = sales[(sales['total'] > 700) | (sales['quantity'] == 5)][['sale_id', 'total', 'quantity']]

O | aceita a linha quando qualquer uma das máscaras é True. Comparar igualdade usa ==, não =.$q$),
  ($q$py-filters-m1-e3$q$, $q$f = (customers['tier'] == 'ouro') & ~(customers['city'] == 'Myrr')
resultado = customers[f][['customer_id', 'name', 'city']]

~ nega a máscara da cidade, e o & mantém só os clientes ouro fora de Myrr.$q$),
  ($q$py-filters-m1-e4$q$, $q$f = ((products['category'] == 'Armas') | (products['category'] == 'Armaduras')) & (products['unit_price'] >= 100)
resultado = products[f][['product_id', 'name', 'unit_price']]

Sem os parênteses externos, o & se liga só a Armaduras e as Armas baratas entram. Agrupar o OU garante que o preço vale para as duas categorias.$q$),
  ($q$py-filters-m1-e5$q$, $q$media = sales['total'].mean()
resultado = sales[(sales['total'] > media) & (sales['quantity'] <= 2)][['sale_id', 'quantity', 'total']]

A média é calculada uma vez sobre todas as vendas e vira o limite. "No máximo 2" é <= 2, então vendas de 2 unidades entram.$q$),
  ($q$py-filters-m2-e1$q$, $q$f = sales['store_id'].isin([1, 3, 5]) & sales['sale_date'].between('2026-03-01', '2026-03-31')
resultado = sales[f][['sale_id', 'store_id']]

isin substitui uma cadeia de OR, e between inclui as duas pontas, então 1º e 31 de março entram.$q$),
  ($q$py-filters-m2-e2$q$, $q$resultado = harvests[(harvests['zone'] == 'Pântano Antigo') & harvests['kg'].between(5, 10)][['harvest_id', 'kg']]

between cobre a faixa inclusiva de kg e o & restringe à zona pedida.$q$),
  ($q$py-filters-m2-e3$q$, $q$resultado = products[products['category'].isin(['Poções', 'Artefatos'])][['name', 'category']]

isin aceita uma lista de valores e evita encadear (cat == a) | (cat == b).$q$),
  ($q$py-filters-m2-e4$q$, $q$fev = harvests['harvest_date'].between('2026-02-01', '2026-02-28')
esp = harvests['species_id'].isin([3, 8])
resultado = harvests[fev & esp][['harvest_id', 'harvest_date', 'species_id']]

between pega o intervalo de fevereiro com as pontas inclusas, e isin pega exatamente as espécies 3 e 8, sem as que estão entre elas.$q$)
on conflict (exercise_id) do update set body = excluded.body;
commit;
