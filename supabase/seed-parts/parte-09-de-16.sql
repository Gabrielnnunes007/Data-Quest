-- DATA QUEST seed, parte 9 de 16. GERADO por scripts/build-content.mts.
-- Rode TODAS as partes, em ordem (01, 02, ...). Para repetir, repita a sequência inteira a partir da 01:
-- uma parte sozinha pode depender da anterior. Repetir a sequência não duplica nada.
begin;
insert into private.exercise_explanations (exercise_id, body) values
  ($q$sql-cte-m1-e1$q$, $q$WITH f AS (SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id)
SELECT seller_id, faturamento
FROM f
WHERE faturamento > (SELECT AVG(faturamento) FROM f)

A CTE f tem uma linha por vendedor, então AVG(faturamento) sobre ela é a média entre vendedores. A armadilha é comparar com AVG(total) de sales, que é o ticket médio de uma venda, uma régua muito mais baixa.$q$),
  ($q$sql-cte-m1-e2$q$, $q$WITH g AS (SELECT customer_id, SUM(total) AS gasto FROM sales GROUP BY customer_id)
SELECT customer_id, gasto
FROM g
WHERE gasto > (SELECT AVG(gasto) FROM g)

Como a CTE parte de sales, só entram clientes que compraram, exatamente o grupo pedido. A média é calculada sobre os gastos por cliente, não sobre as vendas individuais.$q$),
  ($q$sql-cte-m1-e3$q$, $q$WITH v AS (SELECT product_id, COUNT(*) AS vendas FROM sales GROUP BY product_id)
SELECT product_id, vendas
FROM v
WHERE vendas > (SELECT AVG(vendas) FROM v)

A CTE produz uma contagem por produto vendido, e a subquery escalar tira a média dessas contagens. "Acima da média" é estritamente maior: produtos exatamente na média ficam de fora.$q$),
  ($q$sql-cte-m1-e4$q$, $q$WITH f AS (SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id),
     m AS (SELECT AVG(faturamento) AS media FROM f)
SELECT se.name, f.faturamento, ROUND(f.faturamento - m.media, 2) AS diferenca
FROM f
JOIN sellers se ON se.seller_id = f.seller_id
CROSS JOIN m
WHERE f.faturamento > m.media

A CTE m tem uma única linha, então o CROSS JOIN apenas cola a média em cada vendedor sem multiplicar linhas. Assim a média pode ser usada tanto no filtro quanto no cálculo da diferença.$q$),
  ($q$sql-cte-m1-e5$q$, $q$WITH g AS (SELECT customer_id, SUM(total) AS gasto FROM sales GROUP BY customer_id),
     acima AS (SELECT customer_id FROM g WHERE gasto > (SELECT AVG(gasto) FROM g))
SELECT c.tier, COUNT(*) AS clientes
FROM acima a
JOIN customers c ON c.customer_id = a.customer_id
GROUP BY c.tier

Cada etapa resolve um pedaço: gasto por cliente, filtro pela média e só então a contagem por tier. O INNER JOIN a partir de acima garante que níveis sem cliente acima da média não apareçam.$q$),
  ($q$sql-cte-m2-e1$q$, $q$SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento
FROM sales
GROUP BY 1
ORDER BY 1

O formato 'YYYY-MM' agrupa todas as vendas do mesmo mês e, por começar pelo ano, ordena cronologicamente. O exercício é ordenado, então o ORDER BY faz parte da resposta.$q$),
  ($q$sql-cte-m2-e2$q$, $q$WITH primeira AS (SELECT customer_id, MIN(sale_date) AS d FROM sales GROUP BY customer_id)
SELECT to_char(d, 'YYYY-MM') AS mes, COUNT(*) AS novos_clientes
FROM primeira
GROUP BY 1

A CTE reduz cada cliente a uma linha com a data da estreia, então cada cliente é contado uma única vez, no mês em que chegou. Contar clientes distintos por mês de venda contaria também quem já tinha comprado antes.$q$),
  ($q$sql-cte-m2-e3$q$, $q$SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) AS numero_vendas, ROUND(AVG(total), 2) AS ticket_medio
FROM sales
GROUP BY 1

Ticket médio é o valor médio de uma venda, ou seja, a média de total. Usar unit_price daria o preço médio de um item, ignorando a quantidade comprada.$q$),
  ($q$sql-cte-m2-e4$q$, $q$WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1)
SELECT mes, faturamento
FROM m
WHERE faturamento = (SELECT MAX(faturamento) FROM m)

Comparar com o MAX da própria CTE devolve o mês de pico e, se houvesse empate, todos os meses empatados.$q$),
  ($q$sql-cte-m2-e5$q$, $q$WITH f AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1),
     d AS (SELECT to_char(s.sale_date, 'YYYY-MM') AS mes, SUM(r.refund) AS reembolsos
           FROM returns r JOIN sales s ON s.sale_id = r.sale_id GROUP BY 1)
SELECT f.mes, f.faturamento, COALESCE(d.reembolsos, 0) AS reembolsos,
       f.faturamento - COALESCE(d.reembolsos, 0) AS liquido
FROM f
LEFT JOIN d ON d.mes = f.mes

Agregar cada lado em sua própria CTE antes de juntar evita que as devoluções multipliquem o faturamento. O LEFT JOIN com COALESCE mantém meses sem devolução com reembolso 0, e o mês considerado é o da venda.$q$),
  ($q$sql-cte-m3-e1$q$, $q$WITH r AS (SELECT st.region, SUM(s.total) AS fat FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region)
SELECT region, 100.0 * fat / (SELECT SUM(fat) FROM r) AS percentual
FROM r

O denominador é a soma de todas as regiões, ou seja, o faturamento total do reino. Multiplicar por 100 coloca o resultado na escala de 0 a 100 pedida.$q$),
  ($q$sql-cte-m3-e2$q$, $q$WITH c AS (SELECT p.category, SUM(s.total) AS fat FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category)
SELECT category, 100.0 * fat / (SELECT SUM(fat) FROM c) AS percentual
FROM c

A participação no faturamento compara somas de total. Contar vendas mediria a participação em quantidade de pedidos, que é outra métrica.$q$),
  ($q$sql-cte-m3-e3$q$, $q$WITH l AS (SELECT store_id, SUM(total) AS fat FROM sales GROUP BY store_id)
SELECT store_id, ROUND(100.0 * fat / (SELECT SUM(fat) FROM l), 2) AS percentual
FROM l

O ROUND precisa envolver a conta inteira, já na escala de 0 a 100. Arredondar a fração antes de multiplicar por 100 perde precisão: sobram só valores múltiplos de 1, como 17.00.$q$),
  ($q$sql-cte-m3-e4$q$, $q$WITH c AS (SELECT p.category, SUM(s.quantity) AS itens FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category)
SELECT category, ROUND(100.0 * itens / (SELECT SUM(itens) FROM c), 2) AS percentual_itens
FROM c

A medida é a soma de quantity, não de total: uma categoria pode ter muitos itens baratos e pouco faturamento. O 100.0 garante a conta em numeric, sem divisão inteira.$q$),
  ($q$sql-cte-m3-e5$q$, $q$WITH v AS (SELECT seller_id, store_id, SUM(total) AS fat FROM sales GROUP BY seller_id, store_id),
     l AS (SELECT store_id, SUM(fat) AS fat_loja FROM v GROUP BY store_id)
SELECT v.seller_id, v.store_id, ROUND(100.0 * v.fat / l.fat_loja, 2) AS pct_na_loja
FROM v
JOIN l ON l.store_id = v.store_id

Cada vendedor é comparado com o total da própria loja, que vem da segunda CTE. Dividir pelo total do reino responderia outra pergunta: o peso do vendedor no reino inteiro.$q$),
  ($q$sql-cte-m4-e1$q$, $q$SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto,
       DATE '2026-06-30' - MAX(sale_date) AS dias_sem_comprar
FROM sales
GROUP BY customer_id

A recência conta a partir da última compra, por isso MAX(sale_date). Subtrair duas datas em PostgreSQL devolve um inteiro de dias.$q$),
  ($q$sql-cte-m4-e2$q$, $q$WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto FROM sales GROUP BY customer_id)
SELECT customer_id,
       CASE WHEN gasto >= 2500 THEN 'Campeão'
            WHEN compras >= 6 THEN 'Fiel'
            ELSE 'Ocasional' END AS segmento
FROM base

Como o CASE devolve o primeiro WHEN verdadeiro, testar Campeão antes de Fiel já garante que Fiel seja só quem não é Campeão. Inverter a ordem rotularia Campeões com 6 ou mais compras como Fiéis.$q$),
  ($q$sql-cte-m4-e3$q$, $q$WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto FROM sales GROUP BY customer_id),
     seg AS (SELECT customer_id, gasto,
                    CASE WHEN gasto >= 2500 THEN 'Campeão' WHEN compras >= 6 THEN 'Fiel' ELSE 'Ocasional' END AS segmento
             FROM base)
SELECT segmento, COUNT(*) AS clientes, ROUND(AVG(gasto), 2) AS gasto_medio
FROM seg
GROUP BY segmento

Como seg tem uma linha por cliente, AVG(gasto) é a média por cliente. A ordem do CASE continua decisiva: Campeão precisa ser testado antes de Fiel.$q$),
  ($q$sql-cte-m4-e4$q$, $q$WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto,
                     DATE '2026-06-30' - MAX(sale_date) AS dias_sem_comprar
              FROM sales GROUP BY customer_id),
     fieis AS (SELECT * FROM base WHERE gasto < 2500 AND compras >= 6)
SELECT c.name, f.dias_sem_comprar
FROM fieis f
JOIN customers c ON c.customer_id = f.customer_id
WHERE f.dias_sem_comprar > 20

Fiel não é só quem tem 6 ou mais compras: é quem tem isso sem ser Campeão, daí o gasto < 2500. O filtro de recência é estrito, mais de 20 dias.$q$),
  ($q$sql-cte-m4-e5$q$, $q$WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto FROM sales GROUP BY customer_id),
     seg AS (SELECT gasto, CASE WHEN gasto >= 2500 THEN 'Campeão' WHEN compras >= 6 THEN 'Fiel' ELSE 'Ocasional' END AS segmento FROM base),
     tot AS (SELECT segmento, SUM(gasto) AS fat FROM seg GROUP BY segmento)
SELECT segmento, ROUND(100.0 * fat / (SELECT SUM(fat) FROM tot), 2) AS pct_faturamento
FROM tot

Cada etapa sobe um nível de agregação: venda, cliente, segmento. A soma de tot é o faturamento do reino, e o percentual é sobre dinheiro, não sobre número de clientes.$q$),
  ($q$sql-cte-m5-e1$q$, $q$WITH v AS (SELECT COUNT(*) AS vendas FROM sales),
     d AS (SELECT COUNT(*) AS devolvidas FROM returns)
SELECT 100.0 * d.devolvidas / v.vendas AS pct_devolvidas
FROM v, d

COUNT devolve inteiros, e a divisão inteira jogaria fora as casas decimais (ou zeraria o resultado). O 100.0 no início converte a conta para numeric.$q$),
  ($q$sql-cte-m5-e2$q$, $q$WITH v AS (SELECT store_id, COUNT(*) AS vendedores FROM sellers GROUP BY store_id),
     f AS (SELECT store_id, SUM(total) AS faturamento FROM sales GROUP BY store_id)
SELECT v.store_id, v.vendedores, f.faturamento
FROM v
JOIN f ON f.store_id = v.store_id

Se você juntar sellers e sales pela loja antes de agregar, cada venda se repete uma vez por vendedor da loja e o SUM(total) fica multiplicado. Agregando antes, cada CTE tem uma linha por loja e o JOIN não duplica nada.$q$),
  ($q$sql-cte-m5-e3$q$, $q$WITH g AS (SELECT customer_id, SUM(total) AS gasto FROM sales GROUP BY customer_id)
SELECT ROUND(AVG(COALESCE(g.gasto, 0)), 2) AS gasto_medio
FROM customers c
LEFT JOIN g ON g.customer_id = c.customer_id

O LEFT JOIN mantém os clientes sem compra, que chegam com gasto NULL. Como AVG ignora NULL, o COALESCE transforma esse NULL em 0 para que eles entrem no denominador.$q$),
  ($q$sql-cte-m5-e4$q$, $q$WITH a AS (SELECT s.store_id, COUNT(*) AS n FROM sales s JOIN products p ON p.product_id = s.product_id
           WHERE p.category = 'Artefatos' GROUP BY s.store_id)
SELECT st.name, COALESCE(a.n, 0) AS vendas_artefatos
FROM stores st
LEFT JOIN a ON a.store_id = st.store_id

Filtrar a categoria dentro da CTE, antes do LEFT JOIN, impede que o WHERE elimine as lojas sem Artefatos. O COALESCE converte o NULL dessas lojas em 0.$q$),
  ($q$sql-cte-m5-e5$q$, $q$WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) AS vendas FROM sales GROUP BY 1)
SELECT mes, vendas
FROM m
WHERE vendas = (SELECT MIN(vendas) FROM m)

Comparar com o mínimo devolve todos os meses empatados. ORDER BY vendas LIMIT 1 escolheria um só, de forma arbitrária, e esconderia os demais.$q$),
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

between pega o intervalo de fevereiro com as pontas inclusas, e isin pega exatamente as espécies 3 e 8, sem as que estão entre elas.$q$),
  ($q$py-filters-m2-e5$q$, $q$f = ~sales['store_id'].isin([2, 4]) & sales['total'].between(300, 500)
resultado = sales[f][['sale_id', 'store_id', 'total']]

~isin nega a pertença à lista, e between cobre a faixa inclusiva. O ~ tem precedência maior que &, então se aplica só ao isin.$q$),
  ($q$py-filters-m3-e1$q$, $q$resultado = sales.query('quantity >= 3 and total < 200')[['sale_id', 'quantity', 'total']]

Dentro de query as colunas são referidas pelo nome e and junta as condições. É o mesmo filtro com máscaras, mais legível.$q$),
  ($q$py-filters-m3-e2$q$, $q$f = customers['city'].isna() | customers['name'].str.contains('vent', case=False)
resultado = customers[f][['customer_id', 'name']]

O | junta as duas máscaras. case=False faz "vent" achar Ventoforte, que começa com V maiúsculo.$q$),
  ($q$py-filters-m3-e3$q$, $q$resultado = products[products['name'].str.startswith('E')][['name', 'category']]

startswith testa só o início da string. contains acharia o E em qualquer posição.$q$),
  ($q$py-filters-m3-e4$q$, $q$limite = sales['total'].mean()
resultado = sales.query('total > @limite and store_id == 6')[['sale_id', 'store_id', 'total']]

O @ leva a variável limite para dentro da expressão do query. A média é de todas as vendas, então o limite é o mesmo para qualquer loja.$q$),
  ($q$py-filters-m3-e5$q$, $q$zonas = harvests['zone'].str.contains('Vale|Bosque')
resultado = harvests[zonas & (harvests['kg'] > 13)][['harvest_id', 'zone', 'kg']]

A regex "Vale|Bosque" faz um único contains aceitar as duas palavras, e o & aplica o filtro de peso.$q$),
  ($q$py-filters-m4-e1$q$, $q$f = orders['status'].isin(['cancelado', 'pendente']) & (orders['amount'] > 400)
resultado = orders[f][['order_id', 'client', 'status', 'amount']]

isin aceita os dois status e o & restringe aos pedidos acima de 400, que são os que pesam no caixa.$q$),
  ($q$py-filters-m4-e2$q$, $q$clientes = orders['client'].isin(['Botica do Corvo', 'Ordem da Névoa'])
trimestre = orders['ordered_on'].between('2026-04-01', '2026-06-30')
entregue = orders['status'] == 'entregue'
resultado = orders[clientes & trimestre & entregue][['order_id', 'client', 'ordered_on', 'amount']]

Cada máscara cuida de uma regra, e o & exige todas. between inclui 2026-04-01 e 2026-06-30.$q$),
  ($q$py-filters-m4-e3$q$, $q$bancada = orders['client'].str.contains('Alquimista|Laboratório')
resultado = orders[bancada & orders['amount'].between(100, 300)][['order_id', 'client', 'amount']]

Um único contains com a regex aceita as duas palavras, e between filtra a faixa de amount inclusiva.$q$),
  ($q$py-filters-m4-e4$q$, $q$fungos = species[species['category'] == 'Fungo']['species_id']
media = harvests['value'].mean()
f = harvests['species_id'].isin(fungos) & (harvests['zone'] != 'Pântano Antigo') & (harvests['value'] > media)
resultado = harvests[f][['harvest_id', 'species_id', 'zone', 'value']]

Os ids dos fungos viram uma lista para o isin, e a média geral é o limite de valor. A terceira máscara exclui o pântano.$q$),
  ($q$py-filters-m4-e5$q$, $q$casa = dict(zip(collectors['collector_id'], collectors['home_zone']))
harvests['casa'] = harvests['collector_id'].map(casa)
f = (harvests['zone'] != harvests['casa']) & (harvests['value'] > 1000)
resultado = harvests[f][['harvest_id', 'collector_id', 'zone', 'value']]

O map traz a zona de origem para cada colheita, e comparar coluna com coluna marca as colheitas feitas fora de casa.$q$),
  ($q$py-filters-m5-e1$q$, $q$f = customers['city'].notna() & (customers['city'] != 'Myrr')
resultado = customers[f][['customer_id', 'name', 'city']]

NaN != "Myrr" é True, então os nulos passam. Exigir notna() junto tira os clientes sem cidade.$q$),
  ($q$py-filters-m5-e2$q$, $q$resultado = orders[orders['delivered_on'] > '2026-05-31'][['order_id', 'delivered_on']]

NaT comparado com qualquer data dá False. Com > direto os nulos ficam fora; com ~(<=) eles viram True e entram.$q$),
  ($q$py-filters-m5-e3$q$, $q$f = harvests['harvest_date'].between('2026-03-01', '2026-03-31')
resultado = harvests[f][['harvest_id', 'harvest_date']]

between é inclusivo nas duas pontas, então o primeiro e o último dia do mês voltam ao relatório.$q$),
  ($q$py-filters-m5-e4$q$, $q$escolhidas = ['3', '8', '11']
ids = [int(x) for x in escolhidas]
resultado = harvests[harvests['species_id'].isin(ids)][['harvest_id', 'species_id', 'kg']]

Para o isin, o texto "3" e o número 3 são valores diferentes. Convertendo a lista para inteiros, os tipos batem.$q$),
  ($q$py-filters-m5-e5$q$, $q$resultado = field_log[field_log['zone'].str.contains('norte', case=False)][['log_id', 'zone']]

Procurar o pedaço "norte" sem diferenciar maiúsculas pega todas as variações, inclusive "B. Norte" e as com espaços.$q$),
  ($q$py-sorting-m1-e1$q$, $q$resultado = products.sort_values('unit_price', ascending=False)[['name', 'unit_price']]

ascending=False inverte a ordem padrão, colocando o mais caro primeiro. A seleção de colunas depois mantém a ordem das linhas.$q$),
  ($q$py-sorting-m1-e2$q$, $q$resultado = sellers.sort_values(['store_id', 'hired_on'], ascending=[True, False])[['seller_id', 'store_id', 'hired_on']]

A primeira coluna da lista define a ordem principal e a segunda desempata. Cada coluna tem sua própria direção em ascending.$q$),
  ($q$py-sorting-m1-e3$q$, $q$resultado = customers.sort_values('joined_on', ascending=False)[['customer_id', 'name', 'joined_on']]

Datas são comparáveis como números: a mais recente é a maior. ascending=False põe a maior no topo.$q$),
  ($q$py-sorting-m1-e4$q$, $q$resultado = products.sort_values(['category', 'unit_price'], ascending=[True, False])[['category', 'name', 'unit_price']]

category crescente organiza as categorias de A a Z, e unit_price decrescente coloca o mais caro primeiro dentro de cada uma.$q$),
  ($q$py-sorting-m1-e5$q$, $q$ordenado = harvests.sort_values(['harvest_date', 'kg'], ascending=[True, False])
resultado = ordenado.head(10)[['harvest_id', 'harvest_date', 'kg']]

A data crescente é o critério principal e o kg decrescente desempata colheitas do mesmo dia. head(10) corta depois de ordenar.$q$),
  ($q$py-sorting-m2-e1$q$, $q$abril = sales[(sales['sale_date'] >= '2026-04-01') & (sales['sale_date'] < '2026-05-01')]
resultado = abril.nlargest(3, 'total')[['sale_id', 'total']]

O filtro de datas limita ao mês e nlargest pega as 3 maiores já ordenadas. Sem o filtro, as maiores do ano inteiro apareceriam.$q$),
  ($q$py-sorting-m2-e2$q$, $q$resultado = harvests.nsmallest(5, 'kg')[['harvest_id', 'kg']]

nsmallest equivale a ordenar crescente e pegar as primeiras linhas, em um passo só.$q$),
  ($q$py-sorting-m2-e3$q$, $q$resultado = products.nsmallest(3, 'unit_price')[['name', 'unit_price']]

nsmallest(3, ...) traz os 3 menores preços em ordem crescente, exatamente a ordem pedida.$q$),
  ($q$py-sorting-m2-e4$q$, $q$pantano = harvests[harvests['zone'] == 'Pântano Antigo']
resultado = pantano.nlargest(4, 'value')[['harvest_id', 'value']]

O filtro vem antes do nlargest, então o top 4 é calculado só dentro do Pântano Antigo.$q$),
  ($q$py-sorting-m2-e5$q$, $q$loja2 = sales[sales['store_id'] == 2]
top = loja2.nlargest(5, 'total')
resultado = top.sort_values('sale_date')[['sale_id', 'sale_date', 'total']]

A ordem das operações importa: nlargest decide quais vendas entram e sort_values só reorganiza essas 5 por data.$q$),
  ($q$py-sorting-m3-e1$q$, $q$products['posicao'] = products.groupby('category')['unit_price'].rank(ascending=False)
resultado = products[['product_id', 'posicao']]

rank depois de groupby calcula a posição dentro de cada categoria, mantendo uma linha por produto. ascending=False dá 1 ao mais caro.$q$),
  ($q$py-sorting-m3-e2$q$, $q$t = harvests.groupby('collector_id', as_index=False)['value'].sum().rename(columns={'value': 'total'})
t['posicao'] = t['total'].rank(ascending=False).astype(int)
resultado = t.sort_values('posicao')

O groupby gera um total por coletor, o rank decrescente dá as posições e a ordenação por posição deixa o pódio na ordem pedida.$q$),
  ($q$py-sorting-m3-e3$q$, $q$products['posicao'] = products['unit_price'].rank(ascending=False).astype(int)
resultado = products[['product_id', 'name', 'posicao']]

rank decrescente dá 1 ao mais caro. Como rank devolve float, o astype(int) deixa a posição como inteiro.$q$),
  ($q$py-sorting-m3-e4$q$, $q$sales['posicao'] = sales['total'].rank(method='min', ascending=False).astype(int)
resultado = sales[sales['posicao'] <= 5][['sale_id', 'total', 'posicao']]

Com method='min' as vendas empatadas dividem a mesma posição, e o filtro <= 5 mantém todas que alcançam o top 5.$q$),
  ($q$py-sorting-m3-e5$q$, $q$harvests['posicao'] = harvests.groupby('collector_id')['value'].rank(ascending=False)
melhores = harvests[harvests['posicao'] == 1]
resultado = melhores.sort_values('collector_id')[['collector_id', 'harvest_id', 'value']]

O rank por grupo mantém todas as linhas com sua posição; filtrar a posição 1 deixa a melhor colheita de cada coletor.$q$),
  ($q$py-sorting-m4-e1$q$, $q$entregues = orders[orders['status'] == 'entregue']
resultado = entregues.nlargest(5, 'amount')[['order_id', 'client', 'amount']]

Filtrar antes garante que o top 5 seja só entre os entregues; nlargest já devolve do maior para o menor.$q$),
  ($q$py-sorting-m4-e2$q$, $q$botica = orders[orders['client'] == 'Botica do Corvo']
resultado = botica.sort_values(['ordered_on', 'amount'], ascending=[False, False])[['order_id', 'ordered_on', 'amount']]

A data decrescente põe o pedido mais recente primeiro e o amount decrescente desempata pedidos do mesmo dia.$q$),
  ($q$py-sorting-m4-e3$q$, $q$collectors['antiguidade'] = collectors['joined_on'].rank().astype(int)
resultado = collectors.sort_values('antiguidade')[['collector_id', 'name', 'antiguidade']]

Na ordem crescente, a data mais antiga recebe 1. Ordenar pela antiguidade coloca a placa de cima para baixo, do veterano ao novato.$q$),
  ($q$py-sorting-m4-e4$q$, $q$harvests['posicao'] = harvests.groupby('zone')['value'].rank(ascending=False)
medalhas = harvests[harvests['posicao'] <= 2]
resultado = medalhas.sort_values(['zone', 'value'], ascending=[True, False])[['zone', 'harvest_id', 'value']]

O rank por zona marca as duas mais valiosas de cada uma, o filtro <= 2 mantém só elas e a ordenação final segue zona A-Z e valor decrescente.$q$),
  ($q$py-sorting-m4-e5$q$, $q$tri = harvests[harvests['harvest_date'] >= '2026-04-01']
t = tri.groupby('collector_id', as_index=False)['value'].sum().rename(columns={'value': 'valor'})
resultado = t.sort_values('valor', ascending=False).iloc[1:4]

A posição 0 é o campeão; iloc[1:4] pega as posições 1, 2 e 3, que são o 2º, o 3º e o 4º lugares.$q$)
on conflict (exercise_id) do update set body = excluded.body;

insert into private.exercise_explanations (exercise_id, body) values
  ($q$py-sorting-m5-e1$q$, $q$ordenado = orders.sort_values('amount')
resultado = ordenado.head(5)[['order_id', 'amount']]

Métodos do pandas devolvem um objeto novo. Sem atribuir o retorno, orders continua na ordem original e head(5) pega as primeiras linhas da tabela.$q$),
  ($q$py-sorting-m5-e2$q$, $q$resultado = sales.nlargest(5, 'total', keep='all')[['sale_id', 'total']]

Com keep='all', nlargest mantém todas as linhas empatadas no corte, então o resultado pode ter mais de 5 vendas.$q$),
  ($q$py-sorting-m5-e3$q$, $q$sales['nivel'] = sales['quantity'].rank(method='dense', ascending=False).astype(int)
resultado = sales[['sale_id', 'quantity', 'nivel']]

method='dense' dá o mesmo nível aos empatados e o próximo valor recebe o nível seguinte, sem saltos. method='min' também empata, mas pula números.$q$),
  ($q$py-sorting-m5-e4$q$, $q$fila = orders.sort_values(['shipped_on', 'order_id'], na_position='first')
resultado = fila.head(12)[['order_id', 'ordered_on', 'shipped_on']]

Por padrão os nulos vão para o fim. na_position='first' os coloca no topo, e order_id desempata dentro dos nulos.$q$),
  ($q$py-sorting-m5-e5$q$, $q$nomes = {1: 'janeiro', 2: 'fevereiro', 3: 'março', 4: 'abril', 5: 'maio', 6: 'junho'}
harvests['mes'] = harvests['harvest_date'].dt.month
t = harvests.groupby('mes', as_index=False)['value'].sum().rename(columns={'value': 'valor'})
t['nome'] = t['mes'].map(nomes)
resultado = t.sort_values('mes')[['nome', 'valor']]

Textos se ordenam letra por letra (abril antes de fevereiro). Ordenar pelo número do mês dá a ordem cronológica.$q$),
  ($q$py-groupby-m1-e1$q$, $q$resultado = sales.groupby('store_id', as_index=False)['total'].sum()
resultado.columns = ['store_id', 'faturamento']

O groupby junta as vendas de cada loja e o sum() soma o total dentro de cada grupo. Com as_index=False, store_id volta como coluna comum, pronta para ser renomeada.$q$),
  ($q$py-groupby-m1-e2$q$, $q$resultado = harvests.groupby('zone').size().reset_index(name='qtd')

size() conta as linhas de cada grupo, inclusive as que têm nulos em alguma coluna. O reset_index(name=...) transforma o índice zone em coluna e dá nome à contagem.$q$),
  ($q$py-groupby-m1-e3$q$, $q$resultado = products.groupby('category', as_index=False)['unit_price'].mean().rename(columns={'unit_price': 'preco_medio'}).round(2)

mean() calcula a média de unit_price dentro de cada categoria. O rename ajusta o nome pedido e o round(2) deixa duas casas, sem mexer na coluna de texto category.$q$),
  ($q$py-groupby-m1-e4$q$, $q$resultado = harvests.groupby('species_id', as_index=False)['kg'].max().rename(columns={'kg': 'kg_max'})

max() pega o maior kg de cada espécie. O rename só troca o nome da coluna para kg_max.$q$),
  ($q$py-groupby-m1-e5$q$, $q$sales['mes'] = sales['sale_date'].dt.month
resultado = sales.groupby('mes', as_index=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)

O .dt.month reduz cada data ao número do mês, e assim todas as vendas do mesmo mês caem no mesmo grupo. Agrupar direto por sale_date daria um grupo por dia.$q$),
  ($q$py-groupby-m2-e1$q$, $q$resultado = sales.groupby('product_id').agg(unidades=('quantity', 'sum'), ticket_medio=('total', 'mean'))

Named aggregation cria várias colunas de uma vez, já com o nome final e na ordem dos argumentos. Unidades é soma de quantity, ticket médio é a média de total por venda.$q$),
  ($q$py-groupby-m2-e2$q$, $q$resultado = harvests.groupby('species_id').agg(kg_total=('kg', 'sum'), valor_total=('value', 'sum'), colheitas=('harvest_id', 'count'))

Cada tupla do agg diz qual coluna resumir e como. Contar harvest_id com 'count' dá o número de colheitas, porque o id nunca é nulo.$q$),
  ($q$py-groupby-m2-e3$q$, $q$resultado = sales.groupby('store_id').agg(vendas=('sale_id', 'count'), faturamento=('total', 'sum'), maior_venda=('total', 'max')).round(2)

A mesma coluna total alimenta duas métricas com funções diferentes. Contar sale_id dá o número de vendas de cada loja.$q$),
  ($q$py-groupby-m2-e4$q$, $q$resultado = harvests.groupby('zone').agg(kg_medio=('kg', 'mean'), valor_max=('value', 'max'), coletores=('collector_id', 'nunique')).round(2)

nunique conta cada collector_id uma vez por zona, mesmo que ele tenha colhido várias vezes ali. O round(2) no fim arredonda as colunas numéricas.$q$),
  ($q$py-groupby-m2-e5$q$, $q$resumo = sales.groupby('customer_id').agg(compras=('sale_id', 'count'), gasto_total=('total', 'sum'), ticket_medio=('total', 'mean')).round(2)
resultado = resumo[resumo['compras'] >= 9]

O filtro vem depois do groupby porque compras só existe no resumo. O operador >= inclui os clientes com exatamente 9 compras.$q$),
  ($q$py-groupby-m3-e1$q$, $q$resultado = harvests.groupby(['collector_id', 'zone'], as_index=False)['value'].sum()
resultado.columns = ['collector_id', 'zone', 'valor']

Com duas chaves, o groupby cria um grupo por par (coletor, zona) que aparece nos dados. as_index=False devolve as duas chaves como colunas.$q$),
  ($q$py-groupby-m3-e2$q$, $q$total = harvests.groupby('collector_id')['value'].transform('sum')
harvests['pct_do_coletor'] = 100 * harvests['value'] / total
resultado = harvests[['harvest_id', 'pct_do_coletor']]

Diferente de sum(), que devolve uma linha por grupo, transform devolve uma Series alinhada com harvests. Assim cada colheita é dividida pelo total do seu próprio coletor.$q$),
  ($q$py-groupby-m3-e3$q$, $q$resultado = sales.groupby(['store_id', 'seller_id'], as_index=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)

As duas chaves formam o grupo, e a soma de total é calculada para cada par existente. rename e round só ajustam nome e casas decimais.$q$),
  ($q$py-groupby-m3-e4$q$, $q$media_zona = harvests.groupby('zone')['kg'].transform('mean')
harvests['desvio'] = (harvests['kg'] - media_zona).round(2)
resultado = harvests[['harvest_id', 'desvio']]

O transform mantém uma linha por colheita, cada uma com a média da própria zona ao lado. Subtrair a média geral ignoraria a diferença entre as zonas.$q$),
  ($q$py-groupby-m3-e5$q$, $q$t = sales.groupby(['store_id', 'seller_id'], as_index=False)['total'].sum()
total_loja = t.groupby('store_id')['total'].transform('sum')
t['pct_loja'] = (100 * t['total'] / total_loja).round(2)
resultado = t[['store_id', 'seller_id', 'pct_loja']]

O primeiro groupby resume as vendas por vendedor. O transform sobre t devolve o total da loja alinhado a cada vendedor, então a divisão dá a participação dentro da loja.$q$),
  ($q$py-groupby-m4-e1$q$, $q$entregues = orders[orders['status'] == 'entregue']
resultado = entregues.groupby('client').agg(pedidos=('order_id', 'count'), valor=('amount', 'sum'), ticket_medio=('amount', 'mean')).round(2)

O filtro vem antes do groupby para que pedidos não entregues não entrem em nenhuma das três medidas. As três saem de um único agg.$q$),
  ($q$py-groupby-m4-e2$q$, $q$resumo = harvests.groupby('collector_id').agg(colheitas=('harvest_id', 'count'), especies=('species_id', 'nunique'), zonas=('zone', 'nunique'))
resultado = resumo[resumo['zonas'] == 4]

nunique conta cada zona uma vez só, por isso zonas == 4 significa ter passado pelas quatro. Com 'count', o número seria de colheitas, não de zonas.$q$),
  ($q$py-groupby-m4-e3$q$, $q$categoria = dict(zip(species['species_id'], species['category']))
harvests['categoria'] = harvests['species_id'].map(categoria)
g = harvests.groupby('categoria').agg(kg_total=('kg', 'sum'), valor_total=('value', 'sum'))
g['valor_por_kg'] = g['valor_total'] / g['kg_total']
resultado = g.round(2)

Dividir os totais faz cada quilo pesar igual: colheitas grandes contam mais. A média dos preços de cada colheita daria o mesmo peso a 0,5 kg e a 12 kg. O groupby descarta sozinho as colheitas cujo .map deu nulo.$q$),
  ($q$py-groupby-m4-e4$q$, $q$harvests['media_zona'] = harvests.groupby('zone')['value'].transform('mean')
acima = harvests[harvests['value'] > harvests['media_zona']]
resultado = acima.groupby('zone').size().reset_index(name='acima_da_media')

Com transform, a média da zona fica lado a lado com cada value, e o filtro compara linha a linha. Usar a média geral misturaria zonas ricas e pobres.$q$),
  ($q$py-groupby-m4-e5$q$, $q$t = harvests.groupby('collector_id', as_index=False)['value'].sum().rename(columns={'value': 'valor'})
guilda = dict(zip(collectors['collector_id'], collectors['guild']))
t['guild'] = t['collector_id'].map(guilda)
t['media_guilda'] = t.groupby('guild')['valor'].transform('mean')
resultado = t[t['valor'] > t['media_guilda']][['collector_id', 'guild', 'valor']].round(2)

A média é calculada sobre os totais por coletor, não sobre colheitas, porque o transform roda na tabela t. Comparar com a média geral ignoraria que cada guilda tem um patamar diferente.$q$),
  ($q$py-groupby-m5-e1$q$, $q$resultado = orders.groupby('client').size().reset_index(name='pedidos')

size() conta todas as linhas do grupo, enquanto count() numa coluna só conta os valores não nulos. Pedidos sem data de entrega sumiam da conta.$q$),
  ($q$py-groupby-m5-e2$q$, $q$entregues = orders[orders['status'] == 'entregue']
resultado = round(entregues['amount'].mean(), 2)

A média direta de amount pondera cada pedido igualmente. A média das médias por cliente supervaloriza quem fez poucos pedidos.$q$),
  ($q$py-groupby-m5-e3$q$, $q$cidade = dict(zip(customers['customer_id'], customers['city']))
sales['cidade'] = sales['customer_id'].map(cidade)
resultado = sales.groupby('cidade', as_index=False, dropna=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)

Com dropna=False o groupby cria um grupo para a chave nula, e a soma dos grupos volta a bater com o total de sales.$q$),
  ($q$py-groupby-m5-e4$q$, $q$resultado = orders.groupby('client').head(1)[['client', 'order_id', 'shipped_on']]

head(1) mantém linhas originais, então os três campos vêm do mesmo pedido. first() podia pegar o shipped_on de um pedido posterior quando o primeiro não tinha envio.$q$),
  ($q$py-groupby-m5-e5$q$, $q$harvests['mediana'] = harvests.groupby('collector_id')['kg'].transform('median')
harvests['diferenca'] = (harvests['kg'] - harvests['mediana']).round(2)
resultado = harvests[['harvest_id', 'diferenca']]

transform devolve uma Series do mesmo tamanho e índice de harvests, com a mediana do coletor em cada linha. A versão com median() casava o índice do coletor com o índice da colheita.$q$),
  ($q$py-cleaning-m1-e1$q$, $q$resultado = field_log.isna().sum().rename_axis('coluna').reset_index(name='nulos')

isna().sum() conta os nulos de cada coluna, inclusive as que têm zero. rename_axis e reset_index transformam o índice com os nomes das colunas em uma coluna de verdade.$q$),
  ($q$py-cleaning-m1-e2$q$, $q$fl = field_log.drop_duplicates()
fl['quality'] = fl['quality'].fillna('sem nota')
resultado = fl.groupby('quality').size().reset_index(name='registros')

Sem drop_duplicates, as cópias contariam duas vezes. Sem fillna, os nulos sumiriam do groupby. Com os dois passos, 'sem nota' vira um grupo próprio.$q$),
  ($q$py-cleaning-m1-e3$q$, $q$duplicadas = field_log.duplicated().sum()
log_ids = field_log['log_id'].nunique()
resultado = pd.DataFrame({'duplicadas': [duplicadas], 'log_ids': [log_ids]})

Por padrão duplicated() usa keep="first": a primeira aparição não conta como cópia. Somar os True dá o número de linhas a remover.$q$),
  ($q$py-cleaning-m1-e4$q$, $q$pct = (field_log.isna().mean() * 100).round(1)
pct = pct[pct > 0]
resultado = pct.rename_axis('coluna').reset_index(name='pct_nulos')

isna().mean() vezes 100 dá o percentual direto, sem dividir por len. A máscara pct > 0 tira as colunas completas.$q$),
  ($q$py-cleaning-m1-e5$q$, $q$fl = field_log.drop_duplicates()
fl['faltando'] = fl.isna().sum(axis=1)
resultado = fl[fl['faltando'] > 0][['log_id', 'faltando']]

Com axis=1 a soma percorre as colunas de cada linha, dando o número de campos nulos daquele registro. O filtro > 0 deixa só os incompletos.$q$),
  ($q$py-cleaning-m2-e1$q$, $q$fl = field_log.drop_duplicates()
fl['collector'] = fl['collector'].str.strip().str.title()
resultado = fl.groupby('collector').size().reset_index(name='registros')

Depois do strip e do title, "AYLA MUSGO" e "  ayla musgo " viram o mesmo texto e caem no mesmo grupo.$q$),
  ($q$py-cleaning-m2-e2$q$, $q$fl = field_log.drop_duplicates()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
resultado = fl.groupby('zone').size().reset_index(name='registros')

Cada passo resolve um tipo de sujeira. O último replace atua no valor inteiro, por isso vem depois do title, quando o texto já está como "B. Norte".$q$),
  ($q$py-cleaning-m2-e3$q$, $q$antes = field_log['collector'].nunique()
depois = field_log['collector'].str.strip().str.title().nunique()
resultado = pd.DataFrame({'antes': [antes], 'depois': [depois]})

A diferença entre antes e depois mostra quantos "coletores" eram só variações de escrita da mesma pessoa.$q$),
  ($q$py-cleaning-m2-e4$q$, $q$fl = field_log.drop_duplicates()
fl['padrao'] = fl['species'].str.strip().str.capitalize()
resultado = fl.groupby('padrao')['species'].nunique().rename_axis('species').reset_index(name='grafias')

A chave do groupby é o nome limpo e a coluna contada é o texto bruto. nunique ignora repetições da mesma grafia.$q$),
  ($q$py-cleaning-m2-e5$q$, $q$fl = field_log.drop_duplicates()
fl['collector'] = fl['collector'].str.strip().str.title()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
resultado = fl.groupby('collector')['zone'].nunique().reset_index(name='zonas')

Sem padronizar zone, "Vale  Sombrio" e "Vale Sombrio" contariam como duas zonas. nunique conta cada zona oficial uma vez por coletor.$q$),
  ($q$py-cleaning-m3-e1$q$, $q$fl = field_log.drop_duplicates()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
resultado = fl[['log_id', 'kg']]

O pandas só entende ponto como separador decimal, então "12,5" precisa virar "12.5". O coerce deixa textos como "n/d" como nulos.$q$),
  ($q$py-cleaning-m3-e2$q$, $q$fl = field_log.drop_duplicates()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl = fl.dropna(subset=['kg'])
fl['species'] = fl['species'].str.strip().str.capitalize()
resultado = fl.groupby('species', as_index=False)['kg'].sum()
resultado.columns = ['species', 'kg_total']

capitalize() gera "Erva-de-orvalho", como no catálogo. title() geraria "Erva-De-Orvalho", porque trata o hífen como início de palavra.$q$),
  ($q$py-cleaning-m3-e3$q$, $q$fl = field_log.drop_duplicates()
num = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
mask = fl['kg'].notna() & num.isna()
resultado = fl[mask][['log_id', 'kg']].rename(columns={'kg': 'kg_original'})

num.isna() sozinho pegaria também os campos que já estavam vazios. A condição notna() no original deixa só os textos inválidos, como "n/d".$q$),
  ($q$py-cleaning-m3-e4$q$, $q$fl = field_log.drop_duplicates()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl = fl.dropna(subset=['kg'])
fl['quality'] = fl['quality'].fillna('sem nota')
resultado = fl.groupby('quality', as_index=False)['kg'].mean().rename(columns={'kg': 'kg_medio'}).round(2)

Descartar os kg inválidos evita que eles puxem a média. Preencher quality mantém os registros sem nota como um grupo próprio.$q$),
  ($q$py-cleaning-m3-e5$q$, $q$fl = field_log.drop_duplicates()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl = fl.dropna(subset=['kg'])
fl['collector'] = fl['collector'].str.strip().str.title()
fl = fl[fl['quality'].isin(['A', 'B'])]
resultado = fl.groupby('collector', as_index=False)['kg'].sum().rename(columns={'kg': 'kg_total'}).round(2)

isin devolve False para NaN, então a mesma máscara mantém A e B e descarta os sem nota. A ordem dos filtros não muda a soma.$q$),
  ($q$py-cleaning-m4-e1$q$, $q$fl = field_log.drop_duplicates()
fl['collector'] = fl['collector'].str.strip().str.title()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
resultado = fl.groupby('collector', as_index=False).agg(registros=('log_id', 'count'), kg_validos=('kg', 'count'))

Como pd.to_numeric com coerce deixa os inválidos como NaN, 'count' em kg conta exatamente os pesos válidos.$q$),
  ($q$py-cleaning-m4-e2$q$, $q$fl = field_log.drop_duplicates()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
fl['sem_nota'] = fl['quality'].isna()
resultado = fl.groupby('zone', as_index=False)['sem_nota'].mean()
resultado['sem_nota'] = (resultado['sem_nota'] * 100).round(1)
resultado.columns = ['zone', 'pct_sem_nota']

mean() sobre True/False calcula a proporção direto, sem precisar contar e dividir. Padronizar zone antes junta as grafias da mesma zona.$q$),
  ($q$py-cleaning-m4-e3$q$, $q$fl = field_log.drop_duplicates()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl = fl.dropna(subset=['logged_on', 'kg'])
fl['mes'] = fl['logged_on'].str[:7]
resultado = fl.groupby('mes', as_index=False)['kg'].sum()
resultado['kg'] = resultado['kg'].round(2)
resultado.columns = ['mes', 'kg_total']

.str[:7] corta o texto da data no mês, sem converter para datetime. A conversão de kg com troca de vírgula garante que pesos como "12,5" entrem na soma.$q$),
  ($q$py-cleaning-m4-e4$q$, $q$fl = field_log.drop_duplicates()
fl['collector'] = fl['collector'].str.strip().str.title()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
t = fl.groupby(['zone', 'collector'], as_index=False)['kg'].sum()
resultado = t.sort_values('kg', ascending=False).drop_duplicates('zone')
resultado.columns = ['zone', 'collector', 'kg_total']

drop_duplicates mantém a primeira linha de cada zone, e com a ordenação decrescente essa é a de maior kg. Sem ascending=False, ficaria o menor.$q$),
  ($q$py-cleaning-m4-e5$q$, $q$fl = field_log.drop_duplicates()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl['nota_a'] = fl['quality'] == 'A'
resultado = fl.groupby('zone', as_index=False).agg(registros=('log_id', 'count'), kg_total=('kg', 'sum'), kg_medio=('kg', 'mean'), pct_a=('nota_a', 'mean'))
resultado['pct_a'] = resultado['pct_a'] * 100
resultado = resultado.round(2)

Como fl['quality'] == 'A' dá False para nulos, a média de nota_a usa todos os registros da zona como denominador. Deixar kg como NaN mantém a média só sobre os pesos válidos.$q$),
  ($q$py-cleaning-m5-e1$q$, $q$fl = field_log.drop_duplicates()
nulos_brutos = fl['kg'].isna().sum()
num = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
resultado = pd.DataFrame({'nulos_brutos': [nulos_brutos], 'sem_kg_valido': [num.isna().sum()]})

Um texto como "n/d" não é nulo para o pandas, então isna() na coluna bruta subestima o problema. Só a conversão revela os nulos disfarçados.$q$),
  ($q$py-cleaning-m5-e2$q$, $q$fl = field_log.drop_duplicates()
limpo = fl['kg'].str.strip()
colega = pd.to_numeric(limpo.replace(',', '.'), errors='coerce')
certo = pd.to_numeric(limpo.str.replace(',', '.'), errors='coerce')
perdidos = colega.isna() & certo.notna()
resultado = pd.DataFrame({'log_id': fl['log_id'], 'kg_original': fl['kg'], 'kg': certo})[perdidos]

O replace da Series procura células cujo valor inteiro é ",", então "12,5" passa intacto e vira NaN. A máscara combinada isola só os pesos que a correção salva.$q$),
  ($q$py-cleaning-m5-e3$q$, $q$fl = field_log.drop_duplicates()
s = fl['species'].str.strip()
casam_title = s.str.title().isin(species['name']).sum()
casam_cap = s.str.capitalize().isin(species['name']).sum()
resultado = pd.DataFrame({'metodo': ['title', 'capitalize'], 'casam': [casam_title, casam_cap]})

title() põe maiúscula após cada hífen ("Erva-De-Orvalho") e deixa de casar com o catálogo. capitalize() reproduz o formato oficial.$q$),
  ($q$py-cleaning-m5-e4$q$, $q$fl = field_log.drop_duplicates()
ingenuo = (fl['zone'] == 'Bosque Norte').sum()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title().replace({'B. Norte': 'Bosque Norte'})
resultado = pd.DataFrame({'ingenuo': [ingenuo], 'correto': [(z == 'Bosque Norte').sum()]})

A comparação exata não perdoa espaço, maiúscula ou abreviação. Só depois da padronização todas as grafias de Bosque Norte contam.$q$),
  ($q$py-cleaning-m5-e5$q$, $q$fl = field_log.drop_duplicates()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl['quality'] = fl['quality'].fillna('sem nota')
errada = fl.assign(kg=fl['kg'].fillna(0)).groupby('quality')['kg'].mean()
certa = fl.groupby('quality')['kg'].mean()
resultado = pd.DataFrame({'media_errada': errada, 'media_certa': certa}).round(2).rename_axis('quality').reset_index()

Preencher com 0 transforma "não sei o peso" em "pesou zero" e puxa a média para baixo. Deixar NaN faz mean() usar só os valores conhecidos.$q$),
  ($q$py-merge-m1-e1$q$, $q$m = sales.merge(products[['product_id', 'name', 'category']], on='product_id')
resultado = m[['sale_id', 'name', 'category']]

O merge procura, para cada venda, o produto com o mesmo product_id e traz as colunas dele. Selecionar só as colunas necessárias de products evita conflito com a coluna unit_price, que existe nas duas tabelas.$q$),
  ($q$py-merge-m1-e2$q$, $q$m = harvests.merge(collectors, on='collector_id')
resultado = m[['harvest_id', 'name', 'guild']]

O merge interno casa cada colheita com o coletor de mesmo collector_id. Depois é só escolher as colunas.$q$),
  ($q$py-merge-m1-e3$q$, $q$m = harvests.merge(species, on='species_id')
m = m.rename(columns={'name': 'especie'})
resultado = m[['harvest_id', 'especie', 'category']]

O merge interno descarta as colheitas sem par no catálogo, que é o que o enunciado pede. O rename dá o nome final à coluna name vinda de species.$q$),
  ($q$py-merge-m1-e4$q$, $q$m = sales.merge(customers[['customer_id', 'tier']], on='customer_id')
resultado = m.groupby('tier', as_index=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)

O merge traz o tier para cada linha de sales, e só então o groupby consegue somar por tier. Trazer apenas customer_id e tier deixa a junção enxuta.$q$),
  ($q$py-merge-m1-e5$q$, $q$m = harvests.merge(collectors[['collector_id', 'name']], on='collector_id').merge(species[['species_id', 'name']], on='species_id', suffixes=('_c', '_s'))
m = m.rename(columns={'name_c': 'coletor', 'name_s': 'especie'})
resultado = m.groupby(['coletor', 'especie'], as_index=False)['kg'].sum().rename(columns={'kg': 'kg_total'}).round(2)

Quando as duas tabelas têm name, o pandas acrescenta sufixos para não perder nenhuma. Agrupar pelas duas chaves dá uma linha por par coletor e espécie.$q$),
  ($q$py-merge-m2-e1$q$, $q$qtd = harvests.groupby('collector_id').size().reset_index(name='colheitas')
m = collectors.merge(qtd, on='collector_id', how='left')
m['colheitas'] = m['colheitas'].fillna(0)
resultado = m[['collector_id', 'name', 'colheitas']]

O merge interno apagaria o coletor sem colheitas. Com how="left" ele fica, com NaN em colheitas, e o fillna(0) transforma isso em zero.$q$),
  ($q$py-merge-m2-e2$q$, $q$m = harvests.merge(species, on='species_id', how='left', indicator=True)
resultado = m[m['_merge'] == 'left_only'][['harvest_id', 'species_id']]

'left_only' marca as linhas de harvests que não encontraram espécie no catálogo. Esse é o anti-join do pandas.$q$),
  ($q$py-merge-m2-e3$q$, $q$usadas = harvests_2025[['species_id']].drop_duplicates()
m = species.merge(usadas, on='species_id', how='left', indicator=True)
resultado = m[m['_merge'] == 'left_only'][['species_id', 'name']]

O drop_duplicates em usadas evita repetir espécies no merge. left_only são as espécies do catálogo sem nenhum par em 2025.$q$),
  ($q$py-merge-m2-e4$q$, $q$v = harvests.groupby('collector_id', as_index=False)['value'].sum()
m = collectors.merge(v, on='collector_id', how='left')
m['value'] = m['value'].fillna(0)
resultado = m.groupby('guild', as_index=False)['value'].mean().rename(columns={'value': 'media_valor'}).round(2)

Com o merge left e o fillna(0), o coletor sem colheitas entra no denominador da média da guilda. Um merge interno o ignoraria e inflaria a média.$q$),
  ($q$py-merge-m2-e5$q$, $q$k25 = harvests_2025.groupby('species_id', as_index=False)['kg'].sum().rename(columns={'kg': 'kg_2025'})
k26 = harvests.groupby('species_id', as_index=False)['kg'].sum().rename(columns={'kg': 'kg_2026'})
m = species[['species_id', 'name']].merge(k25, on='species_id', how='left').merge(k26, on='species_id', how='left')
m[['kg_2025', 'kg_2026']] = m[['kg_2025', 'kg_2026']].fillna(0).round(2)
resultado = m

Partir de species com merges left garante uma linha por espécie do catálogo. O fillna(0) transforma "não colhida" em 0 kg.$q$),
  ($q$py-merge-m3-e1$q$, $q$todas = pd.concat([harvests_2025, harvests], ignore_index=True)
resultado = todas.groupby('collector_id', as_index=False)['value'].sum()
resultado.columns = ['collector_id', 'valor_total']

concat empilha linhas de tabelas com as mesmas colunas, sem precisar de chave. Depois o groupby soma os dois períodos juntos.$q$),
  ($q$py-merge-m3-e2$q$, $q$m = sales.merge(stores[['store_id', 'region']], on='store_id').merge(products[['product_id', 'category']], on='product_id')
resultado = m.groupby(['region', 'category'], as_index=False)['total'].sum()
resultado.columns = ['region', 'category', 'faturamento']

Cada merge traz uma dimensão para as vendas, e o groupby com duas chaves cria uma linha por combinação existente de região e categoria.$q$),
  ($q$py-merge-m3-e3$q$, $q$todas = pd.concat([harvests_2025.assign(periodo='2025'), harvests.assign(periodo='2026')], ignore_index=True)
resultado = todas.groupby('periodo', as_index=False).agg(colheitas=('harvest_id', 'count'), valor=('value', 'sum')).round(2)

Marcar cada parte antes de empilhar preserva a origem das linhas. Os textos "2025" e "2026" precisam corresponder às tabelas certas.$q$),
  ($q$py-merge-m3-e4$q$, $q$todas = pd.concat([harvests_2025, harvests], ignore_index=True)
m = todas.merge(species[['species_id', 'category']], on='species_id')
resultado = m.groupby('category', as_index=False)['value'].sum().rename(columns={'value': 'valor'}).round(2)

Empilhar antes do merge evita repetir a junção duas vezes. O merge interno deixa de fora as colheitas sem espécie no catálogo, como pedido.$q$),
  ($q$py-merge-m3-e5$q$, $q$m = sales.merge(customers[['customer_id', 'city']], on='customer_id').merge(stores[['store_id', 'city', 'region']], on='store_id', suffixes=('_cliente', '_loja'))
m['local'] = m['city_cliente'] == m['city_loja']
r = m.groupby('region', as_index=False)['local'].mean()
r['pct_local'] = (r['local'] * 100).round(2)
resultado = r[['region', 'pct_local']]

Comparar NaN com um texto dá False, então clientes sem cidade contam como não locais automaticamente. A média do booleano é a fração de vendas locais.$q$),
  ($q$py-merge-m4-e1$q$, $q$m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id').merge(species[['species_id', 'category']], on='species_id')
resultado = m.groupby(['guild', 'category'], as_index=False)['value'].sum().round(2)
resultado.columns = ['guild', 'category', 'valor']

Cada merge acrescenta uma dimensão às colheitas, e o groupby com duas chaves gera uma linha por par existente de guilda e categoria.$q$),
  ($q$py-merge-m4-e2$q$, $q$m = harvests.merge(collectors[['collector_id', 'name', 'home_zone']], on='collector_id')
m['fora'] = m['zone'] != m['home_zone']
resultado = m.groupby('name', as_index=False)['fora'].mean()
resultado['fora'] = (resultado['fora'] * 100).round(2)
resultado.columns = ['name', 'pct_fora']

Com as duas zonas na mesma linha, a comparação é direta. mean() sobre True/False dá a proporção de colheitas fora de casa.$q$),
  ($q$py-merge-m4-e3$q$, $q$m = sales.merge(sellers[['seller_id', 'name']], on='seller_id').merge(stores[['store_id', 'name']], on='store_id', suffixes=('_vendedor', '_loja'))
resultado = m.groupby(['name_vendedor', 'name_loja'], as_index=False)['total'].sum()
resultado.columns = ['vendedor', 'loja', 'faturamento']

Os sufixos mantêm os dois name lado a lado, e o groupby pelo par vendedor e loja soma o faturamento de cada vendedor com a loja ao lado.$q$),
  ($q$py-merge-m4-e4$q$, $q$st = sales.merge(customers[['customer_id', 'tier']], on='customer_id')
fat = st.groupby('tier', as_index=False)['total'].sum()
dev = returns.merge(st[['sale_id', 'tier']], on='sale_id').groupby('tier', as_index=False).agg(devolucoes=('return_id', 'count'), reembolso=('refund', 'sum'))
m = fat.merge(dev, on='tier', how='left')
m['pct_reembolsado'] = (100 * m['reembolso'] / m['total']).round(2)
resultado = m[['tier', 'devolucoes', 'reembolso', 'pct_reembolsado']]

O faturamento precisa de todas as vendas do tier no denominador. Resumir antes e juntar os resumos evita que o merge com returns filtre as vendas sem devolução.$q$),
  ($q$py-merge-m4-e5$q$, $q$m = sales.merge(customers[['customer_id', 'tier']], on='customer_id').merge(stores[['store_id', 'name']], on='store_id')
m['ouro'] = m['total'].where(m['tier'] == 'ouro', 0)
g = m.groupby('name', as_index=False)[['ouro', 'total']].sum()
g['pct_ouro'] = (100 * g['ouro'] / g['total']).round(2)
resultado = g[['name', 'pct_ouro']]

Somar ouro e total no mesmo groupby dá numerador e denominador da mesma loja. Dividir pelo faturamento do reino inteiro mediria outra coisa.$q$),
  ($q$py-merge-m5-e1$q$, $q$errado = sales.merge(sellers[['store_id', 'name']], on='store_id')
certo = sales.merge(sellers[['seller_id', 'name']], on='seller_id')
resultado = pd.DataFrame({'total_errado': [errado['total'].sum()], 'total_certo': [certo['total'].sum()]})

seller_id é único em sellers, então cada venda casa com uma linha só. store_id se repete em sellers e duplica as vendas. merge(..., validate="many_to_one") teria acusado o problema.$q$),
  ($q$py-merge-m5-e2$q$, $q$m = harvests.merge(species[['species_id', 'category']], on='species_id', how='left')
m['category'] = m['category'].fillna('Sem catálogo')
resultado = m.groupby('category', as_index=False)['value'].sum().round(2)
resultado.columns = ['category', 'valor']

Com o merge left nenhuma colheita se perde, e o fillna dá um rótulo para as órfãs. Assim a soma das categorias bate com o valor total de harvests.$q$),
  ($q$py-merge-m5-e3$q$, $q$fl = field_log.drop_duplicates()
fl['collector'] = fl['collector'].str.strip().str.title()
m = fl.merge(collectors[['name', 'guild']], left_on='collector', right_on='name')
resultado = m.groupby('guild').size().reset_index(name='registros')

O merge compara textos exatamente. Depois da padronização, os nomes do caderno passam a ser iguais aos de collectors e os registros voltam a casar.$q$),
  ($q$py-merge-m5-e4$q$, $q$metas = pd.DataFrame({'store_id': ['1', '2', '3', '4', '5', '6'], 'meta': [5000, 6500, 8000, 6000, 5500, 4500]})
metas['store_id'] = metas['store_id'].astype(int)
fat = sales.groupby('store_id', as_index=False)['total'].sum()
m = fat.merge(metas, on='store_id')
m['pct_meta'] = (100 * m['total'] / m['meta']).round(2)
resultado = m[['store_id', 'total', 'meta', 'pct_meta']]
resultado.columns = ['store_id', 'faturamento', 'meta', 'pct_meta']

O merge só casa chaves do mesmo tipo: "1" e 1 são valores diferentes. Converter a coluna de metas resolve a junção.$q$),
  ($q$py-merge-m5-e5$q$, $q$r = harvests.merge(species[['species_id', 'category']], on='species_id')
r = r[r['category'] == 'Resina']
qtd = r.groupby('collector_id').size().reset_index(name='colheitas_resina')
m = collectors[['collector_id', 'name']].merge(qtd, on='collector_id', how='left')
m['colheitas_resina'] = m['colheitas_resina'].fillna(0)
resultado = m

O merge left só protege as linhas sem par se nenhum filtro vier depois. Filtrando antes, quem não colheu resina continua na tabela com NaN, que vira 0.$q$),
  ($q$py-dates-m1-e1$q$, $q$sales['mes'] = sales['sale_date'].dt.month
resultado = sales.groupby('mes', as_index=False)['total'].sum()
resultado.columns = ['mes', 'faturamento']

O .dt.month tira o mês de cada data e vira a chave do groupby. A soma de total por mês é o faturamento; a última linha só renomeia as colunas para o formato pedido.$q$),
  ($q$py-dates-m1-e2$q$, $q$harvests['dia_semana'] = harvests['harvest_date'].dt.dayofweek
resultado = harvests.groupby('dia_semana').size().reset_index(name='colheitas')

O dayofweek numera a semana de 0 (segunda) a 6 (domingo). O size() conta as linhas de cada grupo e o reset_index(name=...) transforma a Series em DataFrame com o nome de coluna pedido.$q$),
  ($q$py-dates-m1-e3$q$, $q$sales['trimestre'] = sales['sale_date'].dt.quarter
resultado = sales.groupby('trimestre', as_index=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)

O .dt.quarter agrupa os meses de três em três. Com as_index=False o trimestre já vira coluna, e o rename deixa o nome que o enunciado pede.$q$),
  ($q$py-dates-m1-e4$q$, $q$harvests['mes'] = harvests['harvest_date'].dt.month
resultado = harvests.groupby('mes')['collector_id'].nunique().reset_index(name='coletores')

O nunique() conta quantos collector_id diferentes aparecem em cada mês. O count() contaria as colheitas, repetindo quem colheu mais de uma vez.$q$),
  ($q$py-dates-m1-e5$q$, $q$fds = orders['ordered_on'].dt.dayofweek >= 5
orders['tipo'] = np.where(fds, 'fim de semana', 'dia útil')
resultado = orders.groupby('tipo', as_index=False).agg(pedidos=('order_id', 'count'), ticket_medio=('amount', 'mean')).round(2)

A máscara dayofweek >= 5 pega sábado (5) e domingo (6). O np.where transforma a máscara em rótulos, e o agg com nomes calcula a quantidade e a média em uma passada.$q$),
  ($q$py-dates-m2-e1$q$, $q$harvests['mes'] = harvests['harvest_date'].dt.strftime('%Y-%m')
resultado = harvests.groupby('mes', as_index=False)['value'].sum()
resultado.columns = ['mes', 'valor']

O strftime('%Y-%m') transforma cada data no texto do mês com ano, que é a chave do groupby. Diferente de .dt.month, ele não mistura o mesmo mês de anos diferentes.$q$),
  ($q$py-dates-m2-e2$q$, $q$resultado = orders.resample('W', on='ordered_on')['amount'].sum().reset_index()
resultado.columns = ['semana', 'total']

O resample('W') monta a grade completa de semanas terminando no domingo, então uma semana sem pedido aparece com soma 0. Um groupby comum só criaria as semanas que têm linhas.$q$),
  ($q$py-dates-m2-e3$q$, $q$o = orders[orders['status'] != 'cancelado'].copy()
o['mes'] = o['ordered_on'].dt.strftime('%Y-%m')
resultado = o.groupby('mes', as_index=False).agg(pedidos=('order_id', 'count'), valor=('amount', 'sum')).round(2)

O filtro vem antes do groupby para que os cancelados não entrem nem na contagem nem na soma. O .copy() evita o aviso de alterar uma fatia de orders.$q$),
  ($q$py-dates-m2-e4$q$, $q$resultado = harvests.resample('W', on='harvest_date').size().rename_axis('semana').reset_index(name='colheitas')

O resample rotula cada semana pelo domingo que a fecha e inclui as semanas sem linhas. O size() conta as colheitas, e rename_axis/reset_index dão os nomes pedidos.$q$),
  ($q$py-dates-m2-e5$q$, $q$s = harvests.resample('W', on='harvest_date')['kg'].sum()
fortes = s[s > s.mean()].round(2)
resultado = fortes.rename_axis('semana').reset_index(name='kg')

A média certa é a dos totais semanais (incluindo semanas vazias, que o resample cria com 0), e não a média de kg por colheita. A máscara compara cada semana com essa média.$q$),
  ($q$py-dates-m3-e1$q$, $q$e = orders[orders['status'] == 'entregue'].copy()
e['dias'] = (e['delivered_on'] - e['ordered_on']).dt.days
resultado = e[['order_id', 'dias']]

A subtração de datas devolve uma duração (Timedelta), e o .dt.days a converte em dias inteiros. Sem o filtro, pedidos sem delivered_on apareceriam com dias vazio.$q$),
  ($q$py-dates-m3-e2$q$, $q$e = orders[orders['status'] == 'entregue'].copy()
e['dias'] = (e['delivered_on'] - e['ordered_on']).dt.days
resultado = e.groupby('client', as_index=False)['dias'].mean().sort_values('dias')
resultado.columns = ['client', 'media_dias']

A média por cliente sai de um groupby comum; o sort_values padrão é crescente, então o cliente com menor média (o mais rápido) fica no topo.$q$),
  ($q$py-dates-m3-e3$q$, $q$ref = pd.Timestamp('2026-06-30')
a = orders[orders['status'].isin(['pendente', 'em trânsito'])].copy()
a['dias_aberto'] = (ref - a['ordered_on']).dt.days
resultado = a[['order_id', 'dias_aberto']]

O isin aceita a lista de status em aberto. Subtrair a coluna de um Timestamp fixo dá a idade de cada pedido, e o .dt.days a deixa em dias inteiros.$q$),
  ($q$py-dates-m3-e4$q$, $q$e = orders[orders['status'] == 'entregue'].copy()
despacho = (e['shipped_on'] - e['ordered_on']).dt.days
transporte = (e['delivered_on'] - e['shipped_on']).dt.days
resultado = pd.DataFrame({'despacho_medio': [round(despacho.mean(), 2)], 'transporte_medio': [round(transporte.mean(), 2)]})

Cada trecho usa a data de início e a de fim dele: despacho termina no envio e transporte começa no envio. Os valores vão entre colchetes para formar uma linha no DataFrame.$q$),
  ($q$py-dates-m3-e5$q$, $q$e = orders[orders['status'] == 'entregue'].copy()
e['prazo'] = e['ordered_on'] + pd.Timedelta(days=9)
e['dias_atraso'] = (e['delivered_on'] - e['prazo']).dt.days
resultado = e[e['dias_atraso'] > 0][['order_id', 'client', 'dias_atraso']]

O Timedelta move a data do pedido para a data limite. Atrasado é só quem passou do limite: entregar exatamente no 9º dia dá atraso 0 e está dentro do contrato.$q$),
  ($q$py-dates-m4-e1$q$, $q$e = orders[orders['status'] == 'entregue'].copy()
e['dia_semana'] = e['ordered_on'].dt.dayofweek
e['dias'] = (e['delivered_on'] - e['ordered_on']).dt.days
resultado = e.groupby('dia_semana', as_index=False)['dias'].mean().round(2)
resultado.columns = ['dia_semana', 'prazo_medio']

Uma coluna categoriza (dia da semana do pedido) e a outra mede (prazo). O groupby cruza as duas, e a média por dia mostra se algum dia da semana atrasa mais.$q$),
  ($q$py-dates-m4-e2$q$, $q$g = harvests.groupby('collector_id', as_index=False).agg(primeira=('harvest_date', 'min'), ultima=('harvest_date', 'max'))
g['dias_ativo'] = (g['ultima'] - g['primeira']).dt.days
m = g.merge(collectors[['collector_id', 'name']], on='collector_id')
resultado = m[['name', 'primeira', 'ultima', 'dias_ativo']]

O min e o max de uma coluna de data dão a primeira e a última colheita. A diferença entre elas é o tempo ativo, e o merge troca o id pelo nome.$q$),
  ($q$py-dates-m4-e3$q$, $q$fl = field_log.drop_duplicates()
fl['collector'] = fl['collector'].str.strip().str.title()
fl['logged_on'] = pd.to_datetime(fl['logged_on'])
u = fl.groupby('collector', as_index=False)['logged_on'].max()
u['dias_sem_registro'] = (pd.Timestamp('2026-05-31') - u['logged_on']).dt.days
resultado = u[['collector', 'dias_sem_registro']]

Sem padronizar o nome, "bento carvalho " e "Bento Carvalho" virariam grupos diferentes. O max() ignora as datas NaT, então o último registro válido de cada coletor é usado.$q$),
  ($q$py-dates-m4-e4$q$, $q$m = returns.merge(sales[['sale_id', 'sale_date', 'product_id']], on='sale_id').merge(products[['product_id', 'category']], on='product_id')
m['dias'] = (m['returned_on'] - m['sale_date']).dt.days
resultado = m.groupby('category', as_index=False)['dias'].mean().round(2)
resultado.columns = ['category', 'dias_medio']

O primeiro merge traz a data da venda e o produto; o segundo traz a categoria. Depois é só a diferença de datas e uma média por grupo.$q$),
  ($q$py-dates-m4-e5$q$, $q$u = sales.groupby('customer_id', as_index=False)['sale_date'].max()
u['recencia'] = (pd.Timestamp('2026-06-30') - u['sale_date']).dt.days
m = u.merge(customers[['customer_id', 'tier']], on='customer_id')
resultado = m.groupby('tier', as_index=False)['recencia'].mean().round(2)
resultado.columns = ['tier', 'recencia_media']

A recência é calculada por cliente (um valor cada) antes de ir para o tier, assim cada cliente pesa igual na média, não importa quantas compras fez.$q$),
  ($q$py-dates-m5-e1$q$, $q$d = harvests['harvest_date'].dt.dayofweek
fds = d.isin([5, 6])
resultado = pd.DataFrame({'colheitas_fds': [fds.sum()], 'pct_fds': [round(fds.mean() * 100, 2)]})

No dayofweek, segunda é 0, então sábado e domingo são 5 e 6; o 7 nunca aparece. A média de uma máscara booleana é a fração de True, que vezes 100 vira percentual.$q$),
  ($q$py-dates-m5-e2$q$, $q$h = harvests[harvests['harvest_date'].between('2026-03-01', '2026-03-31')]
resultado = pd.DataFrame({'colheitas': [len(h)], 'valor': [round(h['value'].sum(), 2)]})

O between é inclusivo nas duas pontas, então os dias 1 e 31 entram. Como harvest_date não tem hora, comparar com '2026-03-31' pega o dia 31 inteiro.$q$),
  ($q$py-dates-m5-e3$q$, $q$todas = pd.concat([harvests_2025, harvests], ignore_index=True)
todas['mes'] = todas['harvest_date'].dt.strftime('%Y-%m')
resultado = todas.groupby('mes', as_index=False)['value'].sum().sort_values('mes')
resultado['value'] = resultado['value'].round(2)
resultado.columns = ['mes', 'valor']

Com o ano na frente, a ordem do texto é a ordem do tempo: 2025-07 vem antes de 2026-01. Com dt.month, o mês 1 viria antes do 7 e o resultado sairia fora da ordem cronológica.$q$),
  ($q$py-dates-m5-e4$q$, $q$h = harvests.copy()
h['mes'] = h['harvest_date'].dt.to_period('M')
g = h.groupby('mes', as_index=False)['kg'].sum()
g['kg_por_dia'] = (g['kg'] / g['mes'].dt.days_in_month).round(2)
g['mes'] = g['mes'].astype(str)
resultado = g[['mes', 'kg_por_dia']]

Com o mês como Period, o days_in_month sabe que fevereiro de 2026 tem 28 dias e janeiro tem 31. Dividir por 30 subestima os meses longos e superestima fevereiro.$q$),
  ($q$py-dates-m5-e5$q$, $q$semanas = orders.resample('W', on='ordered_on').size()
resultado = pd.DataFrame({'media_semanal': [round(semanas.mean(), 2)]})

O groupby só cria grupos para semanas com linhas, então as semanas vazias somem e a média sobe. O resample monta a grade completa e as semanas vazias entram com 0 no denominador.$q$),
  ($q$py-reshape-m1-e1$q$, $q$harvests['mes'] = harvests['harvest_date'].dt.month
resultado = harvests.pivot_table(index='zone', columns='mes', values='value', aggfunc='sum', fill_value=0)

A pivot_table leva a tabela do formato longo para o largo: cada valor distinto de mes vira uma coluna. O aggfunc='sum' é obrigatório aqui, porque o padrão da pivot_table é a média.$q$),
  ($q$py-reshape-m1-e2$q$, $q$m = sales.merge(products[['product_id', 'category']], on='product_id')
resultado = m.pivot_table(index='category', columns='store_id', values='quantity', aggfunc='sum', fill_value=0)

O merge traz a categoria para cada venda; a pivot_table soma as unidades por categoria e loja e o fill_value=0 marca as combinações sem venda.$q$),
  ($q$py-reshape-m1-e3$q$, $q$resultado = orders.pivot_table(index='client', columns='status', values='amount', aggfunc='sum', fill_value=0).round(2)

Os valores distintos de status viram as colunas. Sem fill_value=0, um cliente sem pedido cancelado ficaria com NaN nessa coluna em vez de 0.$q$),
  ($q$py-reshape-m1-e4$q$, $q$sales['mes'] = sales['sale_date'].dt.month
resultado = sales.pivot_table(index='store_id', columns='mes', values='sale_id', aggfunc='count', fill_value=0)

O count conta quantos sale_id existem em cada célula, ou seja, quantas vendas. Um id não é uma medida: somar ou tirar média dele não tem significado.$q$),
  ($q$py-reshape-m1-e5$q$, $q$m = harvests.merge(species[['species_id', 'category']], on='species_id')
resultado = m.pivot_table(index='category', columns='zone', values='kg', aggfunc='sum', margins=True, margins_name='Total').round(2)

O margins aplica a mesma agregação (soma) nas linhas e nas colunas inteiras, criando a coluna Total e a linha Total. O margins_name troca o rótulo padrão "All".$q$),
  ($q$py-reshape-m2-e1$q$, $q$m = orders.melt(id_vars='order_id', value_vars=['ordered_on', 'shipped_on', 'delivered_on'], var_name='evento', value_name='data')
resultado = m.dropna(subset=['data'])

O melt empilha as três colunas de data: o nome da coluna de origem vai para evento e o valor para data. Pedidos não enviados ou não entregues geram linhas com data NaT, que o dropna remove.$q$),
  ($q$py-reshape-m2-e2$q$, $q$largo = harvests.groupby('collector_id', as_index=False).agg(kg_total=('kg', 'sum'), valor_total=('value', 'sum'))
resultado = largo.melt(id_vars='collector_id', var_name='metrica', value_name='valor')

O collector_id fica como identificador e as duas métricas viram linhas, com o nome da coluna em metrica. Sem id_vars, o próprio collector_id seria empilhado como se fosse uma métrica.$q$),
  ($q$py-reshape-m2-e3$q$, $q$largo = orders.groupby('client', as_index=False).agg(pedido_min=('amount', 'min'), pedido_medio=('amount', 'mean'), pedido_max=('amount', 'max')).round(2)
resultado = largo.melt(id_vars='client', var_name='estatistica', value_name='valor')

Cada cliente vira três linhas, uma por estatística. O nome da coluna de origem (pedido_min, pedido_medio, pedido_max) vai para estatistica.$q$),
  ($q$py-reshape-m2-e4$q$, $q$log = orders.melt(id_vars='order_id', value_vars=['ordered_on', 'shipped_on', 'delivered_on'], var_name='evento', value_name='data').dropna(subset=['data'])
log['mes'] = log['data'].dt.strftime('%Y-%m')
resultado = log.groupby(['evento', 'mes']).size().reset_index(name='eventos')

No formato longo, todas as datas estão numa coluna só, então um único strftime e um único groupby contam os três tipos de evento de uma vez.$q$),
  ($q$py-reshape-m2-e5$q$, $q$harvests['mes'] = harvests['harvest_date'].dt.month
largo = harvests.pivot_table(index='zone', columns='mes', values='value', aggfunc='sum').reset_index()
longo = largo.melt(id_vars='zone', var_name='mes', value_name='valor')
longo['valor'] = longo['valor'].round(2)
resultado = longo[longo['valor'] < 1000][['zone', 'mes', 'valor']]

O melt desfaz a pivot_table: cada célula da matriz vira uma linha (zone, mes, valor). No formato longo, filtrar células é uma máscara comum.$q$),
  ($q$py-reshape-m3-e1$q$, $q$resultado = pd.crosstab(orders['client'], orders['status'])

O crosstab conta quantas vezes cada par (client, status) aparece. Combinações sem pedido já saem com 0, sem precisar de fill_value.$q$),
  ($q$py-reshape-m3-e2$q$, $q$m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id')
resultado = pd.crosstab(m['zone'], m['guild'], normalize='index') * 100

Com normalize='index', cada contagem é dividida pelo total da sua linha (a zona), então cada linha soma 1, ou 100 depois da multiplicação.$q$),
  ($q$py-reshape-m3-e3$q$, $q$m = harvests.merge(species[['species_id', 'category']], on='species_id')
resultado = pd.crosstab(m['zone'], m['category'])

O merge traz a categoria para cada colheita e o crosstab conta as colheitas de cada par zona e categoria.$q$),
  ($q$py-reshape-m3-e4$q$, $q$m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id')
resultado = pd.crosstab(m['guild'], m['zone'], margins=True, margins_name='Total')

O margins acrescenta a coluna Total (colheitas de cada guilda) e a linha Total (colheitas de cada zona), com o total geral no canto.$q$),
  ($q$py-reshape-m3-e5$q$, $q$m = harvests.merge(species[['species_id', 'category']], on='species_id')
resultado = (pd.crosstab(m['zone'], m['category'], values=m['value'], aggfunc='sum', normalize='all') * 100).round(2)

Com normalize='all', o denominador é a soma de todas as células, então a tabela inteira soma 100. Com 'index' cada linha somaria 100, o que responde a outra pergunta.$q$),
  ($q$py-reshape-m4-e1$q$, $q$m = sales.merge(customers[['customer_id', 'tier']], on='customer_id').merge(products[['product_id', 'category']], on='product_id')
resultado = m.pivot_table(index='tier', columns='category', values='total', aggfunc='sum', fill_value=0).round(2)

Os dois merges colocam o tier e a categoria em cada venda; a pivot_table soma o faturamento de cada cruzamento.$q$),
  ($q$py-reshape-m4-e2$q$, $q$r = returns.copy()
r['reason'] = r['reason'].fillna('não informado')
m = r.merge(sales[['sale_id', 'store_id']], on='sale_id').merge(stores[['store_id', 'region']], on='store_id')
resultado = pd.crosstab(m['region'], m['reason'])

O crosstab ignora valores nulos, então sem o fillna as devoluções sem motivo sumiriam da matriz. Preenchidas, elas ganham a coluna "não informado".$q$),
  ($q$py-reshape-m4-e3$q$, $q$s = sales.copy()
s['trimestre'] = s['sale_date'].dt.quarter
p = s.pivot_table(index='seller_id', columns='trimestre', values='total', aggfunc='sum', fill_value=0)
p['crescimento_pct'] = ((p[2] / p[1] - 1) * 100).round(2)
resultado = p

No formato largo, comparar períodos é uma conta entre colunas da mesma linha. O trimestre 2 vai no numerador porque o crescimento parte do trimestre 1.$q$),
  ($q$py-reshape-m4-e4$q$, $q$metas = pd.DataFrame({
    'zone': ['Bosque Norte', 'Clareira Dourada', 'Pântano Antigo', 'Vale Sombrio'],
    '2026-01': [4000, 1500, 3000, 2000],
    '2026-02': [3500, 4000, 5000, 1000],
    '2026-03': [4500, 2000, 4000, 2000],
    '2026-04': [2500, 1500, 1500, 1000],
    '2026-05': [3000, 3000, 2000, 2000],
    '2026-06': [2000, 4000, 2000, 3000],
})
longo = metas.melt(id_vars='zone', var_name='mes', value_name='meta')
h = harvests.copy()
h['mes'] = h['harvest_date'].dt.strftime('%Y-%m')
real = h.groupby(['zone', 'mes'], as_index=False)['value'].sum()
m = real.merge(longo, on=['zone', 'mes'])
m['valor'] = m['value'].round(2)
resultado = m[m['valor'] >= m['meta']][['zone', 'mes', 'valor', 'meta']]

Os nomes das colunas de meta já estão no formato "AAAA-MM", então depois do melt eles casam com o mês calculado por strftime. O merge por zone e mes alinha cada meta ao seu valor real.$q$),
  ($q$py-reshape-m4-e5$q$, $q$m = harvests.merge(species[['species_id', 'category']], on='species_id')
p = m.pivot_table(index='zone', columns='category', values=['value', 'kg'], aggfunc='sum')
resultado = (p['value'] / p['kg']).round(2)

As duas matrizes têm o mesmo formato, então a divisão é feita célula a célula. Dividir as somas pondera cada colheita pelo seu peso; a média de value/kg linha a linha daria o mesmo peso a uma colheita de 0,5 kg e a uma de 12 kg.$q$),
  ($q$py-reshape-m5-e1$q$, $q$m = sales.merge(stores[['store_id', 'region']], on='store_id').merge(products[['product_id', 'category']], on='product_id')
resultado = m.pivot_table(index='region', columns='category', values='quantity', aggfunc='sum', fill_value=0)

Sem aggfunc, a pivot_table tira a média, então cada célula mostra a quantidade média por venda. Declarar aggfunc='sum' sempre evita essa armadilha silenciosa.$q$),
  ($q$py-reshape-m5-e2$q$, $q$h = harvests.copy()
h['mes'] = h['harvest_date'].dt.month
p = h.pivot_table(index='species_id', columns='mes', values='kg', aggfunc='sum', fill_value=0)
resultado = p.mean(axis=1).round(2).rename('kg_medio_mensal').reset_index()

O mean ignora NaN, então um mês sem colheita sairia do denominador e a média subiria. Com fill_value=0 o mês vazio conta como zero, que é o que a pergunta pede.$q$),
  ($q$py-reshape-m5-e3$q$, $q$m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id')
resultado = (pd.crosstab(m['zone'], m['guild'], normalize='columns') * 100).round(2)

A direção do normalize é a direção do denominador. "De todas as colheitas de cada guilda" põe a guilda no denominador, e as guildas estão nas colunas.$q$),
  ($q$py-reshape-m5-e4$q$, $q$h = harvests.copy()
h['mes'] = h['harvest_date'].dt.month
resultado = h.pivot_table(index='zone', columns='mes', values='collector_id', aggfunc='nunique', fill_value=0)

O nunique conta pessoas diferentes em cada célula, enquanto o crosstab conta registros. Quando a pergunta é sobre "quantos diferentes", a agregação precisa ser distinta.$q$),
  ($q$py-reshape-m5-e5$q$, $q$c = customers.copy()
c['city'] = c['city'].fillna('sem cidade')
resultado = pd.crosstab(c['city'], c['tier'])

O crosstab, como o groupby, ignora chaves nulas. Com a cidade preenchida, os clientes sem cidade ganham a própria linha e a matriz volta a somar o cadastro inteiro.$q$),
  ($q$py-final-m1-e1$q$, $q$bruto = sales.groupby('store_id')['total'].sum()
dev = returns.merge(sales[['sale_id', 'store_id']], on='sale_id').groupby('store_id')['refund'].sum()
resultado = (bruto - dev.reindex(bruto.index, fill_value=0)).rename('receita_liquida').reset_index()

Agregar cada lado separadamente evita que o merge multiplique ou perca vendas. O reindex com fill_value=0 garante que uma loja sem devolução desconte 0 em vez de virar NaN na subtração.$q$),
  ($q$py-final-m1-e2$q$, $q$resultado = sales.groupby('customer_id').agg(compras=('sale_id', 'count'), total=('total', 'sum'), ultima_compra=('sale_date', 'max'))

Cada par (coluna, função) do agg vira uma coluna com o nome dado. Em datas, o max é a mais recente; o customer_id sai como índice e vira coluna no resultado.$q$),
  ($q$py-final-m1-e3$q$, $q$m = customers.merge(sales[['customer_id']].drop_duplicates(), on='customer_id', how='left', indicator=True)
resultado = m[m['_merge'] == 'left_only'][['customer_id', 'name', 'tier']]

O indicator cria a coluna _merge dizendo de onde veio cada linha; left_only são os clientes sem venda. O drop_duplicates evita que o merge repita clientes que compraram várias vezes.$q$),
  ($q$py-final-m1-e4$q$, $q$v = sales.merge(products[['product_id', 'category']], on='product_id')
bruto = v.groupby('category')['total'].sum()
dev = returns.merge(v[['sale_id', 'category']], on='sale_id').groupby('category')['refund'].sum().reindex(bruto.index, fill_value=0)
resultado = (100 * dev / bruto).round(2).rename('pct_devolvido').reset_index()

As duas Series ficam com o mesmo índice (category), então a divisão se alinha sozinha. O reindex mantém as categorias sem devolução com 0 em vez de sumirem.$q$),
  ($q$py-final-m1-e5$q$, $q$sales['mes'] = sales['sale_date'].dt.strftime('%Y-%m')
bruto = sales.groupby('mes')['total'].sum()
dev = returns.merge(sales[['sale_id', 'mes']], on='sale_id').groupby('mes')['refund'].sum().reindex(bruto.index, fill_value=0)
resultado = (bruto - dev).round(2).rename('receita_liquida').reset_index()

O merge por sale_id carrega o mês da venda para cada devolução, então uma venda de janeiro devolvida em fevereiro desconta de janeiro. O reindex alinha os meses e preenche com 0 os que não tiveram devolução.$q$),
  ($q$py-final-m2-e1$q$, $q$harvests['mes'] = harvests['harvest_date'].dt.strftime('%Y-%m')
m = harvests.groupby('mes', as_index=False)['value'].sum().sort_values('mes')
m['crescimento_pct'] = m['value'].pct_change() * 100
resultado = m
resultado.columns = ['mes', 'valor', 'crescimento_pct']

O pct_change compara cada linha com a de cima, por isso a série precisa estar em ordem de mês. O texto "AAAA-MM" ordena cronologicamente, e o primeiro mês fica nulo por não ter anterior.$q$),
  ($q$py-final-m2-e2$q$, $q$t = harvests.groupby(['zone', 'species_id'], as_index=False)['value'].sum()
resultado = t.loc[t.groupby('zone')['value'].idxmax(), ['zone', 'species_id']]

O idxmax por grupo aponta a linha campeã de cada zona, e o loc as recupera. A agregação vem antes: a espécie líder é a de maior soma, não a da maior colheita isolada.$q$),
  ($q$py-final-m2-e3$q$, $q$z = harvests.groupby('zone', as_index=False)['value'].sum()
z['pct_valor'] = (100 * z['value'] / z['value'].sum()).round(2)
resultado = z.sort_values('pct_valor', ascending=False)[['zone', 'pct_valor']]

O z['value'].sum() é o total geral, o mesmo denominador para todas as zonas, então as participações somam 100. O ascending=False põe a maior primeiro.$q$),
  ($q$py-final-m2-e4$q$, $q$a = harvests_2025.groupby('zone', as_index=False)['value'].sum().rename(columns={'value': 'valor_2025'})
b = harvests.groupby('zone', as_index=False)['value'].sum().rename(columns={'value': 'valor_2026'})
m = a.merge(b, on='zone', how='outer')
m['crescimento_pct'] = (m['valor_2026'] / m['valor_2025'] - 1) * 100
resultado = m.round(2)

Renomear antes do merge evita colunas value_x e value_y. O how='outer' garante que uma zona presente em só um dos períodos não suma.$q$),
  ($q$py-final-m2-e5$q$, $q$m = harvests.merge(species[['species_id', 'category']], on='species_id')
m['mes'] = m['harvest_date'].dt.strftime('%Y-%m')
t = m.groupby(['category', 'mes'], as_index=False)['kg'].sum()
resultado = t.loc[t.groupby('category')['kg'].idxmax(), ['category', 'mes']]

O merge interno descarta as colheitas fora do catálogo. Somar por categoria e mês e depois aplicar o idxmax por categoria é o padrão "campeão de cada grupo".$q$),
  ($q$py-final-m3-e1$q$, $q$f = sales.groupby('product_id', as_index=False)['total'].sum().sort_values('total', ascending=False)
f['acum'] = 100 * f['total'].cumsum() / f['total'].sum()
f['classe'] = np.select([f['acum'] <= 80, f['acum'] <= 95], ['A', 'B'], default='C')
resultado = f[['product_id', 'classe']]

O np.select testa as condições em ordem e usa a primeira verdadeira, então quem tem acumulado até 80 é A antes de chegar no teste do B. Sem ordenar, o acumulado seguiria a ordem dos ids e as classes sairiam erradas.$q$),
  ($q$py-final-m3-e2$q$, $q$e = orders[orders['status'] == 'entregue'].copy()
e['no_prazo'] = (e['delivered_on'] - e['ordered_on']).dt.days <= 10
resultado = e.groupby('client', as_index=False)['no_prazo'].mean().assign(no_prazo=lambda d: d['no_prazo'] * 100)
resultado.columns = ['client', 'pct_no_prazo']

A média de uma coluna True/False é a fração de True, então mean() por cliente já é o nível de serviço. O <= é essencial: entregar no 10º dia ainda está no prazo.$q$),
  ($q$py-final-m3-e3$q$, $q$c = sales.groupby('customer_id', as_index=False)['total'].sum()
c['segmento'] = np.select([c['total'] >= 3000, c['total'] >= 1000], ['VIP', 'Regular'], default='Ocasional')
resultado = c.groupby('segmento').size().reset_index(name='clientes')

São dois níveis de agregação: vendas viram clientes (soma) e clientes viram segmentos (contagem). O np.select usa a primeira condição verdadeira, por isso a faixa de 3000 vem antes da de 1000.$q$),
  ($q$py-final-m3-e4$q$, $q$o = orders.assign(cancelado=orders['status'] == 'cancelado')
r = o.groupby('client', as_index=False)['cancelado'].mean()
r['pct_cancelado'] = (r['cancelado'] * 100).round(2)
resultado = r[['client', 'pct_cancelado']]

A média da coluna booleana divide os cancelados pelo total de pedidos de cada cliente de uma vez. Como todos os pedidos ficam na tabela, os clientes sem cancelamento aparecem com 0.$q$),
  ($q$py-final-m3-e5$q$, $q$c = sales.groupby('customer_id')['total'].sum().sort_values(ascending=False)
acum = 100 * c.cumsum() / c.sum()
n = int((acum < 50).sum()) + 1
resultado = pd.DataFrame({'clientes': [n]})

Os clientes com acumulado abaixo de 50 ainda não chegam lá; o seguinte é o primeiro a atingir 50%, por isso o + 1. Ordenar do maior para o menor garante o MENOR número de clientes.$q$),
  ($q$py-final-m4-e1$q$, $q$s = sales.copy()
s['mes'] = s['sale_date'].dt.month
g = s.groupby('customer_id', as_index=False).agg(meses=('mes', 'nunique'), total=('total', 'sum'))
g = g[g['meses'] >= 5]
resultado = g.merge(customers[['customer_id', 'name', 'tier']], on='customer_id')[['name', 'tier', 'meses', 'total']]

O nunique conta meses distintos, então duas compras no mesmo mês valem um mês só. O filtro é feito depois da agregação, como um HAVING.$q$),
  ($q$py-final-m4-e2$q$, $q$h = harvests.copy()
h['tri'] = h['harvest_date'].dt.quarter
p = h.pivot_table(index='collector_id', columns='tri', values='value', aggfunc='sum', fill_value=0).reset_index()
p.columns = ['collector_id', 'valor_t1', 'valor_t2']
p = p.merge(collectors[['collector_id', 'name']], on='collector_id')
p['variacao_pct'] = (p['valor_t2'] / p['valor_t1'] - 1) * 100
resultado = p[p['valor_t2'] < p['valor_t1']][['name', 'valor_t1', 'valor_t2', 'variacao_pct']].round(2)

A pivot_table põe os dois trimestres na mesma linha, e aí a comparação vira conta entre colunas. O filtro valor_t2 < valor_t1 fica só com quem caiu, e a variação sai negativa.$q$),
  ($q$py-final-m4-e3$q$, $q$o = orders[orders['status'] != 'cancelado']
g = o.groupby('client', as_index=False).agg(pedidos=('order_id', 'count'), valor=('amount', 'sum'), ultimo=('ordered_on', 'max'))
g['valor'] = g['valor'].round(2)
g['dias_sem_pedido'] = (pd.Timestamp('2026-06-30') - g['ultimo']).dt.days
resultado = g[['client', 'pedidos', 'valor', 'dias_sem_pedido']]

O filtro vem antes da agregação, então os cancelados não entram em nenhuma das três medidas. O max de ordered_on é o pedido mais recente, e a diferença até a referência mede há quanto tempo o cliente sumiu.$q$),
  ($q$py-final-m4-e4$q$, $q$fl = field_log.drop_duplicates()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl['species'] = fl['species'].str.strip().str.capitalize()
fl['zone'] = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title().replace({'B. Norte': 'Bosque Norte'})
m = fl.merge(species[['name', 'price_kg']], left_on='species', right_on='name')
m['valor'] = m['kg'] * m['price_kg']
resultado = m.groupby('zone', as_index=False)['valor'].sum().round(2)
resultado.columns = ['zone', 'valor_estimado']

Cada coluna tem o seu defeito: kg precisa virar número (vírgula decimal e "n/d" viram NaN com coerce), species precisa casar com o nome do catálogo e zone precisa dos nomes oficiais. O sum ignora os NaN, então registros sem kg válido não somam.$q$),
  ($q$py-final-m4-e5$q$, $q$s = sales.copy()
s['mes'] = s['sale_date'].dt.strftime('%Y-%m')
t = s.groupby(['store_id', 'mes'], as_index=False)['total'].sum()
t['pct_loja'] = 100 * t['total'] / t.groupby('store_id')['total'].transform('sum')
resultado = t.loc[t.groupby('store_id')['total'].idxmax(), ['store_id', 'mes', 'pct_loja']].round(2)

O transform devolve o total da loja alinhado a cada linha, o que permite dividir sem merge. O idxmax por loja escolhe o mês de maior faturamento.$q$),
  ($q$py-final-m5-e1$q$, $q$m = sales.merge(products[['product_id', 'category']], on='product_id')
g = m.groupby('category', as_index=False).agg(media_simples=('unit_price', 'mean'), total=('total', 'sum'), qtd=('quantity', 'sum'))
g['preco_medio'] = g['total'] / g['qtd']
resultado = g[['category', 'media_simples', 'preco_medio']].round(2)

Soma de total sobre soma de quantity faz cada unidade pesar igual, então vendas grandes pesam mais. A média de unit_price dá o mesmo peso a cada venda, por isso as duas colunas diferem.$q$),
  ($q$py-final-m5-e2$q$, $q$r = returns.merge(sales[['sale_id', 'seller_id']], on='sale_id').groupby('seller_id', as_index=False)['refund'].sum()
m = sellers[['seller_id', 'name']].merge(r, on='seller_id', how='left')
m['refund'] = m['refund'].fillna(0)
resultado = m[['name', 'refund']]
resultado.columns = ['name', 'reembolso']

O merge interno só mantém vendedores com devolução. Com sellers à esquerda e how='left' todos ficam, e o fillna(0) troca a ausência de devolução por zero.$q$),
  ($q$py-final-m5-e3$q$, $q$s = sales.copy()
s['mes'] = s['sale_date'].dt.strftime('%Y-%m')
resultado = s.groupby('mes', as_index=False).agg(vendas=('sale_id', 'count'), clientes=('customer_id', 'nunique'))

O count de customer_id conta as vendas de novo (cada venda tem um cliente). O nunique conta cada cliente uma vez por mês, que é o significado de "clientes ativos".$q$),
  ($q$py-final-m5-e4$q$, $q$todas = pd.concat([harvests_2025, harvests], ignore_index=True)
resultado = todas.loc[todas.groupby('zone')['value'].idxmax(), ['zone', 'harvest_id', 'value']]

O idxmax devolve rótulos de índice, não posições. Com rótulos repetidos, o loc traz uma linha de cada tabela para o mesmo rótulo; com ignore_index=True cada rótulo é único e sai uma linha por zona.$q$),
  ($q$py-final-m5-e5$q$, $q$marco = sales[sales['sale_date'].between('2026-03-01', '2026-03-31')]
resultado = pd.DataFrame({'media_diaria': [round(marco['total'].sum() / 31, 2)]})

Com os dias vazios valendo 0, a soma não muda e só o denominador cresce para 31. O groupby por data (e até um resample sobre o recorte) só enxerga os dias entre a primeira e a última venda, inflando a média.$q$),
  ($q$pbi-model-m1-e1$q$, $q$A fato registra eventos (cada item vendido) com chaves para as dimensões e valores numéricos para agregar. As outras tabelas descrevem produtos, lojas e datas: são dimensões.$q$),
  ($q$pbi-model-m1-e2$q$, $q$Na dimensão cada produto aparece uma única vez. Os IDs distintos da fato são 10, 12, 15 e 18: quatro linhas.$q$),
  ($q$pbi-model-m1-e3$q$, $q$O grão é o nível de detalhe de cada linha. Como cada produto de um pedido vira uma linha, o grão é "item de pedido". Definir o grão é o primeiro passo para saber o que pode ser somado e com quais dimensões a fato se liga.$q$),
  ($q$pbi-model-m1-e4$q$, $q$Ficam na fato: Data, ID_Pedido, ID_Produto, ID_Loja (chaves) e Quantidade, Valor (métricas) = 6. NomeProduto e Categoria vão para dProduto; Cidade vai para dLoja.$q$),
  ($q$pbi-model-m1-e5$q$, $q$O preço efetivamente cobrado varia a cada venda: é uma medida do evento e mora na fato. O preço de tabela descreve o produto e fica na dimensão. Se o preço de tabela antigo for necessário para análise histórica, ele também precisa ser gravado na fato no momento da venda.$q$),
  ($q$pbi-model-m2-e1$q$, $q$Cada cliente aparece uma vez na dimensão e várias vezes na fato. O lado "um" é sempre a tabela onde a chave é única.$q$),
  ($q$pbi-model-m2-e2$q$, $q$O filtro desce da dimensão para a fato, mas não sobe da fato para outras dimensões quando a direção é única. dCliente só seria filtrada com direção "Ambas" (ou CROSSFILTER numa medida).$q$),
  ($q$pbi-model-m2-e3$q$, $q$O filtro desce de dCliente para fVendas, mas não sobe de fVendas para dProduto com direção única. dProduto continua com as 6 linhas.$q$),
  ($q$pbi-model-m2-e4$q$, $q$Chave única dos dois lados gera 1:1. Duas tabelas que descrevem a mesma entidade só complicam o modelo: junte os atributos numa dimensão só.$q$),
  ($q$pbi-model-m2-e5$q$, $q$Os clientes de Recife (C1 e C3) filtram fVendas para os pedidos 1, 3, 4 e 6. Com direção Ambas, o filtro sobe para dProduto: P1 e P3, ou seja, 2 produtos.$q$),
  ($q$pbi-model-m3-e1$q$, $q$O 102 aparece duas vezes (provavelmente um cadastro repetido). Corrija a origem ou remova duplicatas da chave no Power Query para que dCliente fique do lado "um".$q$),
  ($q$pbi-model-m3-e2$q$, $q$Fatos com grãos diferentes se encontram por dimensões compartilhadas no nível comum (categoria e mês). Relacionar fato com fato ou repetir a meta em cada venda duplica valores e gera ambiguidade.$q$),
  ($q$pbi-model-m3-e3$q$, $q$Quando a fato tem chaves sem par na dimensão (falta de integridade referencial), o motor adiciona uma linha em branco na dimensão para não perder essas vendas. A correção é cadastrar os produtos que faltam ou tratar as chaves na origem.$q$),
  ($q$pbi-model-m3-e4$q$, $q$Os IDs 14 (duas vezes) e 99 (uma vez) não existem em dProduto: 3 linhas caem no "(Em branco)".$q$),
  ($q$pbi-model-m3-e5$q$, $q$A meta foi copiada nas 4 linhas: 4 × 1.000 = 4.000. Repetir um valor de grão maior no grão menor multiplica o número. Por isso fatos com grãos diferentes ficam em tabelas separadas, ligadas por dimensões compartilhadas.$q$),
  ($q$pbi-model-m4-e1$q$, $q$A dimensão guarda a chave (CodLoja) e os atributos que descrevem a loja (nome e cidade), uma linha por loja. Qtd e Valor são medidas do evento e ficam na fato; Produto e Categoria descrevem outro assunto (dProduto).$q$),
  ($q$pbi-model-m4-e2$q$, $q$Identificadores do evento sem atributos (nota, pedido, ticket) ficam na fato como dimensão degenerada. Criar uma dimensão de uma coluna só aumenta o modelo; colocar a NF em dLoja quebraria a unicidade da chave da loja.$q$),
  ($q$pbi-model-m4-e3$q$, $q$O filtro em dLoja deixa L1 (Farma Centro) e L3 (Farma Norte), as duas em Recife, e desce para a fato: 3 linhas de L1 + 2 de L3 = 5. Só a linha da Farma Praia (Olinda) fica de fora.$q$),
  ($q$pbi-model-m4-e4$q$, $q$O filtro de Dermo vai de dProduto para fVendas e deixa as linhas do Protetor Solar (L1 e L3). A medida fica em branco para a Farma Praia, e o visual esconde linhas com medida em branco: aparecem 2 lojas. dLoja não é filtrada; quem some é a linha sem valor.$q$),
  ($q$pbi-model-m4-e5$q$, $q$Sobrescrever (SCD tipo 1) reescreve o passado: todas as vendas antigas de L3 passariam a aparecer em Paulista. A dimensão de mudança lenta tipo 2 mantém uma linha por versão da loja, com chave substituta, e cada venda fica ligada à versão válida quando aconteceu.$q$),
  ($q$pbi-model-m5-e1$q$, $q$Com o novo relacionamento, o filtro de dCalendario chegaria a fVendas e fMetas por duas rotas: direto e passando por dLoja. O Power BI não permite caminhos ativos ambíguos até uma tabela. O relacionamento extra fica inativo e só é usado com USERELATIONSHIP numa medida. Na maioria dos casos, o certo é nem criar esse atalho.$q$),
  ($q$pbi-model-m5-e2$q$, $q$Essa é uma diferença clássica entre as camadas: M diferencia maiúsculas, o modelo (VertiPaq/DAX) não. Padronize a chave (Text.Upper e Text.Trim) antes de remover duplicatas, ou descubra na origem se são mesmo clientes diferentes.$q$),
  ($q$pbi-model-m5-e3$q$, $q$O gráfico usa o relacionamento ativo, ou seja, a data do pedido: pedidos 2 e 3 = 80 + 50 = 130. Por envio, março teria 100 + 80 = 180. Para ver envios, é preciso uma medida com USERELATIONSHIP (ou uma dimensão de data de envio).$q$),
  ($q$pbi-model-m5-e4$q$, $q$Um filtro numa coluna da fato fica preso naquela fato. Segmentadores devem usar colunas das dimensões, que propagam o filtro para todas as fatos ligadas a elas.$q$),
  ($q$pbi-model-m5-e5$q$, $q$As linhas mostram Ana 300 (L1), Bia 600 (L1 + L2) e Caio 150, que somam 1050, porque L1 é contada para dois gerentes. O total não soma as linhas: ele avalia a medida sem filtro de gerente e mostra as vendas reais, 750. Com muitos-para-muitos, as linhas se sobrepõem e o total não "fecha".$q$),
  ($q$pbi-power-query-m1-e1$q$, $q$A conversão "usando localidade" interpreta ponto como milhar e vírgula como decimal, sem gambiarras de substituição que podem corromper os valores.$q$),
  ($q$pbi-power-query-m1-e2$q$, $q$Só os pedidos 1 (150) e 4 (220) são "Pago" com Valor estritamente maior que 100. O pedido 6 tem exatamente 100 e fica de fora.$q$),
  ($q$pbi-power-query-m1-e3$q$, $q$Com "or", basta uma condição ser verdadeira: pedido 1 (150), 2 (Pendente), 4 (320) e 6 (Pendente). Os pedidos 3 e 5 não atendem nenhuma.$q$),
  ($q$pbi-power-query-m1-e4$q$, $q$Códigos (CEP, CPF, telefone) são identificadores, não quantidades. Convertê-los para número apaga zeros à esquerda e convida alguém a somá-los.$q$),
  ($q$pbi-power-query-m1-e5$q$, $q$A comparação de texto em M diferencia maiúsculas e minúsculas e considera espaços. Só as linhas 1 e 5 são exatamente "Recife". Antes de filtrar, padronize com Aparar (Text.Trim) e Colocar Cada Palavra em Maiúscula (Text.Proper).$q$),
  ($q$pbi-power-query-m2-e1$q$, $q$Acrescentar empilha linhas de tabelas com a mesma estrutura. Mesclar junta colunas de tabelas diferentes por uma chave.$q$),
  ($q$pbi-power-query-m2-e2$q$, $q$A junção interna mantém só os pedidos com cliente correspondente. O pedido 3 (C9) sai; C4 não tem pedido. Com Externa Esquerda seriam 5 linhas.$q$),
  ($q$pbi-power-query-m2-e3$q$, $q$Acrescentar empilha pelas colunas de mesmo nome. A coluna Canal só existe em 2025, então as 120 linhas de 2024 recebem null nela. O resultado tem 215 linhas.$q$),
  ($q$pbi-power-query-m2-e4$q$, $q$A junção Anti Esquerda devolve só as linhas da primeira tabela que não têm correspondência na segunda: exatamente os pedidos órfãos.$q$),
  ($q$pbi-power-query-m2-e5$q$, $q$Cada pedido de C2 encontra 2 clientes e vira 2 linhas: pedido 1 (1) + pedido 2 (2) + pedido 3 (1) + pedido 4 (2) = 6; o pedido 5 (C5) sai. Chave duplicada na tabela de pesquisa multiplica linhas e infla somas: remova duplicatas antes de mesclar.$q$),
  ($q$pbi-power-query-m3-e1$q$, $q$Seriam 3 lojas × 3 meses = 9 pares, mas o unpivot do Power Query descarta valores null: a célula vazia de Porto/Fev não vira linha.$q$),
  ($q$pbi-power-query-m3-e2$q$, $q$Filtros, seleção de colunas e agrupamentos dobram para SQL. O índice costuma quebrar o folding; por isso etapas assim devem ir para o fim (ou ser evitadas), e você pode conferir em "Exibir Consulta Nativa".$q$),
  ($q$pbi-power-query-m3-e3$q$, $q$"Outras colunas" grava no código só as colunas que ficam fixas (Loja); qualquer mês novo entra automaticamente. Selecionar os meses grava os nomes Jan, Fev, Mar e ignora os que chegarem depois.$q$),
  ($q$pbi-power-query-m3-e4$q$, $q$O unpivot descarta o null de Vale/Abr, então Vale fica com 2 linhas: (90 + 95) / 2 = 92,5. Se a célula vazia virasse 0, a média cairia para 61,67.$q$),
  ($q$pbi-power-query-m3-e5$q$, $q$Filtro, seleção de colunas e agrupamento dobram para SQL. O índice quebra o folding, então tudo o que vem depois dele roda localmente. Deixá-lo por último faz o servidor filtrar e agregar antes de enviar os dados.$q$),
  ($q$pbi-power-query-m4-e1$q$, $q$Antes eram 6 grafias diferentes. Depois de tirar o espaço do fim e padronizar a caixa, sobram Site, App e Loja: 3 valores.$q$),
  ($q$pbi-power-query-m4-e2$q$, $q$Entregues no Site: pedidos 1 (120) e 4 (200) = 320. O pedido 3 também é do Site, mas foi cancelado. Sem a padronização, "site" e "SITE" virariam dois grupos de 120 e 200.$q$),
  ($q$pbi-power-query-m4-e3$q$, $q$A externa esquerda mantém todas as linhas da tabela agrupada. Loja não existe em dCanal, então fica com Responsavel = null: 150. Marketplace não aparece, porque não está na primeira tabela.$q$),
  ($q$pbi-power-query-m4-e4$q$, $q$Table.Group recebe as colunas de agrupamento e uma lista de agregações {nome, função, tipo}. O "each" cria a função que roda em cada grupo, onde [Valor] é a lista de valores do grupo. Sem "each", [Valor] não tem a quem se referir; AddColumn age linha a linha, sem agrupar.$q$),
  ($q$pbi-power-query-m4-e5$q$, $q$Agregar no Power Query fixa o grão da fato no nível mais alto. As medidas DAX agregam na hora, então a fato deve ficar no menor grão útil (aqui, o pedido); agregações prévias só se justificam por volume muito grande.$q$)
on conflict (exercise_id) do update set body = excluded.body;

insert into private.exercise_explanations (exercise_id, body) values
  ($q$pbi-power-query-m5-e1$q$, $q$Texto vazio não é null. O filtro tira Bruno e Fábio, mas Carla e Eva continuam, com e-mail vazio: 5 linhas, só 3 com e-mail de verdade. O filtro certo é each [Email] <> null and Text.Trim([Email]) <> "".$q$),
  ($q$pbi-power-query-m5-e2$q$, $q$Em M, qualquer conta com null dá null: B e C ficam com Total = null. List.Sum ignora os nulls e soma 20 + 40 = 60, sem erro nem aviso. Dois produtos sumiram do total em silêncio; trate os nulls (com a regra do negócio) antes de calcular.$q$),
  ($q$pbi-power-query-m5-e3$q$, $q$Em inglês dos EUA a ordem é mês/dia: 03/04 vira 4 de março, 01/04 vira 4 de janeiro, 12/03 vira 3 de dezembro e 15/04 vira erro (não existe mês 15). Nenhuma fica em abril, embora três sejam de abril. Use Alterar Tipo > Usando Localidade com Português (Brasil).$q$),
  ($q$pbi-power-query-m5-e4$q$, $q$"N/D" e "-" não viram número e geram erro. Remover Erros apaga a linha inteira: os pedidos 3 e 5 somem de qualquer contagem. Se o pedido existe e só o valor é desconhecido, use Substituir Erros (por null) e mantenha a linha.$q$),
  ($q$pbi-power-query-m5-e5$q$, $q$Sem a opção de célula inteira, a substituição é de trecho de texto (Replacer.ReplaceText): cada "G" dentro do valor é trocado, e GG vira GrandeGrande. Para códigos curtos, marque a correspondência da célula inteira ou use uma tabela de-para mesclada.$q$),
  ($q$pbi-dax-basics-m1-e1$q$, $q$Medidas são calculadas no contexto do visual, ideais para agregações que mudam com os filtros (ticket, margem %). Valores fixos por linha, usados para filtrar ou agrupar, são colunas (de preferência criadas no Power Query).$q$),
  ($q$pbi-dax-basics-m1-e2$q$, $q$A coluna calcula 100, 120, 60, 50, 200 e 240 linha a linha; a medida soma tudo: 770.$q$),
  ($q$pbi-dax-basics-m1-e3$q$, $q$Linha a linha, os totais são 100, 120, 60, 50, 200 e 240. Só 60 e 50 ficam abaixo de 100: 110. A coluna serve para agrupar; a medida soma dentro de cada grupo.$q$),
  ($q$pbi-dax-basics-m1-e4$q$, $q$Uma coluna calculada tem contexto de linha, mas contexto de linha não filtra. SUM agrega a coluna inteira (sem filtros, na atualização), então toda linha recebe 13.$q$),
  ($q$pbi-dax-basics-m1-e5$q$, $q$770 / 13 = 59,23. AVERAGE dá o mesmo peso a cada pedido; a média ponderada pesa pela quantidade vendida, e os produtos baratos venderam mais unidades.$q$),
  ($q$pbi-dax-basics-m2-e1$q$, $q$Os pedidos do produto A são de Ana, Carla e Bruno: 3 clientes distintos (cada um conta uma vez).$q$),
  ($q$pbi-dax-basics-m2-e2$q$, $q$Produto A: 100 + 50 + 200 = 350 em 3 pedidos. 350 / 3 = 116,67.$q$),
  ($q$pbi-dax-basics-m2-e3$q$, $q$6 pedidos para 4 clientes distintos (Ana, Bruno, Carla, Davi): 6 / 4 = 1,5.$q$),
  ($q$pbi-dax-basics-m2-e4$q$, $q$Pedidos do produto A: quantidades 2, 1 e 4. (2 + 1 + 4) / 3 = 2,33.$q$),
  ($q$pbi-dax-basics-m2-e5$q$, $q$O total recalcula a medida sem o filtro de Produto: 770 / 4 clientes distintos = 192,5. Ele não é a soma nem a média das linhas (A 116,67, B 180, C 60).$q$),
  ($q$pbi-dax-basics-m3-e1$q$, $q$SUM(Qtd) = 13 e AVERAGE(PrecoUnit) = 410 / 6 = 68,33; 13 × 68,33 = 888,33. Agregar antes de multiplicar distorce o resultado; o certo é SUMX, que multiplica linha a linha.$q$),
  ($q$pbi-dax-basics-m3-e2$q$, $q$Uma medida avalia uma tabela inteira (no contexto de filtro), então referenciar uma coluna "solta" é ambíguo. Iteradores criam o contexto de linha necessário.$q$),
  ($q$pbi-dax-basics-m3-e3$q$, $q$SUM(Qtd) = 13 e SUM(PrecoUnit) = 410: 13 × 410 = 5.330, muito longe dos 770 reais. Somar preços unitários não tem significado; a multiplicação precisa acontecer linha a linha (SUMX).$q$),
  ($q$pbi-dax-basics-m3-e4$q$, $q$No contexto de linha de fVendas, RELATED segue o relacionamento até o lado "um" e busca o preço do produto daquela linha. Referenciar dProduto[Preco] direto é ambíguo, e SUM somaria todos os preços.$q$),
  ($q$pbi-dax-basics-m3-e5$q$, $q$Ana: SUM(Qtd) = 5 e AVERAGE(PrecoUnit) = (50 + 20) / 2 = 35, logo 175. O correto é 2×50 + 3×20 = 160. Diferença: 15. Para Produto = "A" a diferença seria 0, porque o preço é o mesmo em todas as linhas: o atalho só "funciona" por coincidência.$q$),
  ($q$pbi-dax-basics-m4-e1$q$, $q$SUMX calcula cada linha: 270, 60, 144, 300, 54, 80 e 36. Somando: 944 (bruto de 1000 menos 56 de desconto).$q$),
  ($q$pbi-dax-basics-m4-e2$q$, $q$A fato tem 7 linhas, mas só 5 pedidos distintos (101 a 105). 944 / 5 = 188,80. Com COUNTROWS no denominador, o "ticket" seria por item de pedido, não por pedido.$q$),
  ($q$pbi-dax-basics-m4-e3$q$, $q$Quantidades: 1 + 3 + 2 + 1 + 1 + 1 + 2 = 11 itens em 5 pedidos. 11 / 5 = 2,2.$q$),
  ($q$pbi-dax-basics-m4-e4$q$, $q$Lia tem 3 linhas: bruto 300 + 60 + 300 = 660 e desconto 30 + 0 + 0 = 30. 30 / 660 = 4,55%. O denominador precisa ser o bruto (antes do desconto), calculado linha a linha.$q$),
  ($q$pbi-dax-basics-m4-e5$q$, $q$AVERAGEX faz a média por linha da tabela iterada, e a linha de fItens é o item, não o pedido: 944 / 7 = 134,86. O ticket verdadeiro (por pedido) é 188,80. O grão da tabela que você itera define o que a média significa.$q$),
  ($q$pbi-dax-basics-m5-e1$q$, $q$COUNTROWS conta as 6 linhas; COUNT conta só os valores não vazios da coluna (4 datas de fechamento). 6 − 4 = 2 chamados abertos. COUNT e COUNTROWS só coincidem quando a coluna não tem vazios.$q$),
  ($q$pbi-dax-basics-m5-e2$q$, $q$AVERAGE ignora vazios, mas o zero é um valor e entra na conta: (10 + 8 + 0 + 6) / 4 = 6. Se os vazios tivessem virado 0 no Power Query, a média cairia para 4.$q$),
  ($q$pbi-dax-basics-m5-e3$q$, $q$Margens por linha: 10%, 30% e 5%; a média simples dá 15%. Mas a empresa lucrou 200 sobre 2000 vendidos: a margem real é 10%. Média de percentuais dá o mesmo peso à loja pequena B; use DIVIDE(SUM(Lucro), SUM(Valor)).$q$),
  ($q$pbi-dax-basics-m5-e4$q$, $q$No operador /, BLANK no denominador é tratado como zero, e número / 0 dá infinito. DIVIDE trata esse caso e devolve BLANK (ou um valor alternativo no 3º argumento).$q$),
  ($q$pbi-dax-basics-m5-e5$q$, $q$O mecanismo do modelo não diferencia maiúsculas: "Ana" e "ana" viram o mesmo valor (exibido com a primeira grafia carregada). São 3 clientes para o DAX, embora o Power Query enxergue 5 textos diferentes. Padronize a caixa na origem para não depender disso.$q$),
  ($q$pbi-calculate-m1-e1$q$, $q$CALCULATE aplica o filtro Categoria = Bebidas: 300 + 500 + 250 = 1050.$q$),
  ($q$pbi-calculate-m1-e2$q$, $q$O filtro booleano substitui o filtro de Categoria vindo da coluna (Snacks), mas mantém o filtro de Regiao (Norte). Resultado: Norte × Bebidas = 300.$q$),
  ($q$pbi-calculate-m1-e3$q$, $q$IN aceita uma lista de valores: Norte (300 + 200) + Sul (500 + 100) = 1.100.$q$),
  ($q$pbi-calculate-m1-e4$q$, $q$Vários argumentos de filtro no CALCULATE são combinados com E: Snacks no Norte (200) e no Leste (150) = 350.$q$),
  ($q$pbi-calculate-m1-e5$q$, $q$O filtro de CALCULATE substitui o filtro de Regiao da linha (Norte vira Sul), mas o filtro de Categoria do segmentador continua valendo: Sul × Bebidas = 500.$q$),
  ($q$pbi-calculate-m2-e1$q$, $q$Sul = 500 + 100 = 600. O denominador remove o filtro de Regiao: 1500. 600 / 1500 = 40%.$q$),
  ($q$pbi-calculate-m2-e2$q$, $q$ALL remove só o filtro de Regiao; o de Categoria (Bebidas) continua. Denominador = todas as regiões em Bebidas = 1050. 500 / 1050 = 47,62%.$q$),
  ($q$pbi-calculate-m2-e3$q$, $q$Snacks = 200 + 100 + 150 = 450. O denominador remove o filtro de Categoria: 1.500. 450 / 1.500 = 30%.$q$),
  ($q$pbi-calculate-m2-e4$q$, $q$ALL tira só o filtro de Categoria; o de Regiao (Norte) fica. Denominador = Norte inteiro = 500. 200 / 500 = 40%: é a participação de Snacks dentro do Norte.$q$),
  ($q$pbi-calculate-m2-e5$q$, $q$ALL ignora também o segmentador: o denominador é o total de todas as regiões, 1.500. Norte = 500, então 33,33%, e as duas barras não somam 100%. Com ALLSELECTED(dLoja[Regiao]) o denominador seria 1.100 e o Norte teria 45,45%.$q$),
  ($q$pbi-calculate-m3-e1$q$, $q$ALLEXCEPT remove todos os filtros de dLoja menos Regiao. O denominador é o total do Sul (600). 250 / 600 = 41,67%.$q$),
  ($q$pbi-calculate-m3-e2$q$, $q$KEEPFILTERS faz a interseção com o filtro existente em vez de substituí-lo. Na linha Vermelho, Cor = Vermelho e Cor = Azul ao mesmo tempo não tem linhas: BLANK.$q$),
  ($q$pbi-calculate-m3-e3$q$, $q$ALL(dLoja) remove todos os filtros da tabela dLoja: o denominador é 900. 180 / 900 = 20%.$q$),
  ($q$pbi-calculate-m3-e4$q$, $q$FILTER percorre dLoja linha a linha; a medida [Vendas] sofre transição de contexto e calcula as vendas de cada cidade. Só Porto Alegre (350) e Curitiba (250) passam do corte: 600.$q$),
  ($q$pbi-calculate-m3-e5$q$, $q$ALLEXCEPT só preserva filtros aplicados DIRETAMENTE em Regiao. Aqui o único filtro é em Cidade, que é removido, e não há filtro em Regiao: o denominador vira o total geral (900). 120 / 900 = 13,33%. Numa tabela com Regiao e Cidade, a Regiao estaria filtrada e o resultado seria 40%.$q$),
  ($q$pbi-calculate-m4-e1$q$, $q$Site (400 + 100 + 500 = 1000) + App (300 + 150 = 450) = 1450. O IN funciona como um OU dentro da mesma coluna.$q$),
  ($q$pbi-calculate-m4-e2$q$, $q$ALL(dCanal) remove só o filtro de canal; o de Acessórios continua. Denominador: Acessórios em todos os canais = 100 + 150 + 50 = 300. 150 / 300 = 50%.$q$),
  ($q$pbi-calculate-m4-e3$q$, $q$O numerador respeita o segmentador: Notebooks no Site e no App = 500 (o App não vende notebooks). O denominador remove TODOS os filtros, inclusive o do segmentador: 2000. 500 / 2000 = 25%. Se a ideia fosse o % dentro da seleção, o denominador seria outro.$q$),
  ($q$pbi-calculate-m4-e4$q$, $q$FILTER percorre as categorias, e [Vendas] é avaliada para cada uma no contexto da linha (Site): Celulares 400 (não é > 400), Acessórios 100, Notebooks 500. Só Notebooks passa: 500. No total geral, passariam Celulares (900) e Notebooks (800).$q$),
  ($q$pbi-calculate-m4-e5$q$, $q$REMOVEFILTERS(dProduto) apaga o filtro de categoria e mantém o de canal: o denominador é o total da Loja, 200 + 50 + 300 = 550. 200 / 550 = 36,36%.$q$),
  ($q$pbi-calculate-m5-e1$q$, $q$ALL remove o filtro de Regiao, mas o filtro que o visual aplica é em Cidade, e ele continua: o denominador também é Salvador (600). Todas as linhas mostram 100%. Remova o filtro da coluna que está no visual, ou a tabela inteira: ALL(dLoja).$q$),
  ($q$pbi-calculate-m5-e2$q$, $q$Coluna calculada tem contexto de linha, mas não de filtro: SUM vê a fato inteira e todas as linhas mostram 250. Com CALCULATE ( SUM ( fVendas[Valor] ) ), a transição de contexto transforma a linha de Bia em filtro e o resultado seria 50.$q$),
  ($q$pbi-calculate-m5-e3$q$, $q$Filtros booleanos no CALCULATE só aceitam condições sobre colunas, não sobre medidas. Para filtrar por uma medida, itere uma tabela com FILTER: para cada cliente, [Vendas] é avaliada (transição de contexto) e só os acima de 1000 ficam. O IF testaria o total do contexto, não cada cliente.$q$),
  ($q$pbi-calculate-m5-e4$q$, $q$ALL(fVendas) como filtro remove os filtros da fato e de todas as tabelas que ela "enxerga" pelos relacionamentos (a tabela expandida), incluindo dLoja. O filtro de Norte some e toda linha mostra 120 + 200 + 150 = 470. O certo é o filtro de coluna: CALCULATE([Vendas], fVendas[Valor] > 100), que dá 120 no Norte.$q$),
  ($q$pbi-calculate-m5-e5$q$, $q$O visual esconde só as linhas em que TODAS as medidas estão em branco. A nova medida ignora o filtro de produto e mostra o total de 2025 em cada linha, inclusive nos 6 produtos sem venda: as 10 aparecem. Medidas que nunca ficam em branco "explodem" tabelas e matrizes.$q$),
  ($q$pbi-time-m1-e1$q$, $q$As funções de tempo deslocam e acumulam datas; se faltar algum dia (ou o ano estiver incompleto), os resultados ficam errados.$q$),
  ($q$pbi-time-m1-e2$q$, $q$CALENDAR gera um dia por linha, com os limites incluídos. 2024 é bissexto: 366 dias.$q$),
  ($q$pbi-time-m1-e3$q$, $q$CALENDARAUTO cobre os anos completos entre a menor e a maior data do modelo: 01/01/2025 a 31/12/2026. 365 + 365 = 730.$q$),
  ($q$pbi-time-m1-e4$q$, $q$Texto é ordenado em ordem alfabética. "Classificar por coluna" diz ao Power BI para ordenar NomeMes pelos valores de NumMes (1 a 12).$q$),
  ($q$pbi-time-m1-e5$q$, $q$São dois anos fiscais completos: jul/2023 a jun/2024 inclui 29/02/2024 (366 dias) e jul/2024 a jun/2025 tem 365. Total: 731.$q$),
  ($q$pbi-time-m2-e1$q$, $q$Acumulado de 2025 até março: 110 + 150 + 135 = 395.$q$),
  ($q$pbi-time-m2-e2$q$, $q$SAMEPERIODLASTYEAR desloca o período um ano para trás: abril de 2024 = 130.$q$),
  ($q$pbi-time-m2-e3$q$, $q$Acumulado de 2025 até abril: 110 + 150 + 135 + 160 = 555.$q$),
  ($q$pbi-time-m2-e4$q$, $q$O contexto é deslocado para março de 2024 e o YTD é calculado lá: 100 + 120 + 150 = 370.$q$),
  ($q$pbi-time-m2-e5$q$, $q$YTD 2025 até abril = 555; YTD 2024 até abril = 100 + 120 + 150 + 130 = 500. (555 − 500) / 500 = 11%. No acumulado, a queda de março é compensada pelos outros meses.$q$),
  ($q$pbi-time-m3-e1$q$, $q$(150 − 120) / 120 = 0,25, ou seja, 25%.$q$),
  ($q$pbi-time-m3-e2$q$, $q$DATEADD(-1, MONTH) em março de 2025 traz fevereiro de 2025 (150). (135 − 150) / 150 = −10%.$q$),
  ($q$pbi-time-m3-e3$q$, $q$Quando há base, as duas fórmulas são equivalentes. Sem base, o "− 1" fora do DIVIDE transforma o BLANK em −1. Mantenha toda a conta dentro do DIVIDE.$q$),
  ($q$pbi-time-m3-e4$q$, $q$(160 − 130) / 130 = 0,2308, ou seja, 23,08%.$q$),
  ($q$pbi-time-m3-e5$q$, $q$T1 2025 = 110 + 150 + 135 = 395; T1 2024 = 100 + 120 + 150 = 370. (395 − 370) / 370 = 6,76%. Não é a média dos YoY mensais (10%, 25% e −10%).$q$),
  ($q$pbi-time-m4-e1$q$, $q$Acumulado de janeiro a maio de 2025: 220 + 210 + 230 + 260 + 270 = 1190.$q$),
  ($q$pbi-time-m4-e2$q$, $q$YTD 2025 até maio = 1190. YTD 2024 até maio = 200 + 180 + 240 + 210 + 250 = 1080. (1190 − 1080) / 1080 = 10,19%.$q$),
  ($q$pbi-time-m4-e3$q$, $q$Maio fica no 2º trimestre, que começa em abril: 260 + 270 = 530.$q$),
  ($q$pbi-time-m4-e4$q$, $q$A janela parte do último dia de junho e volta 3 meses: abril, maio e junho de 2025 = 260 + 270 + 240 = 770.$q$),
  ($q$pbi-time-m4-e5$q$, $q$YoY por mês: Jan 10,00%, Fev 16,67%, Mar −4,17%, Abr 23,81%, Mai 8,00%, Jun 4,35%. Acima de 10%: fevereiro e abril. Janeiro fica exatamente em 10% e não conta.$q$),
  ($q$pbi-time-m5-e1$q$, $q$Quando o contexto é o mês completo, o deslocamento de um ano devolve o mês completo do ano anterior, incluindo o dia 29: 560 + 20 = 580. Não existe 29/02/2025, mas o mês inteiro de fevereiro de 2024 entra.$q$),
  ($q$pbi-time-m5-e2$q$, $q$As linhas mostram 50%, −10% e 10% (média simples de 16,67%). Mas o total recalcula a medida no trimestre: (660 − 600) / 600 = 10%. Percentuais não se somam nem se tiram média: o total compara os totais.$q$),
  ($q$pbi-time-m5-e3$q$, $q$O filtro é o ano de 2025 inteiro, então [Vendas LY] traz 2024 inteiro (2900), enquanto 2025 só tem seis meses (1430): (1430 − 2900) / 2900 = −50,69%. Comparando períodos equivalentes (jan a jun de 2024 = 1410), o crescimento real é +1,42%. Limite o LY à última data com vendas.$q$),
  ($q$pbi-time-m5-e4$q$, $q$dCalendario tem todos os dias, então o denominador é 31: 620 / 31 = 20. Se a pergunta for "por dia de funcionamento", o denominador é DISTINCTCOUNT(fVendas[Data]) = 20 e o resultado é 31. Os dois estão certos; o erro é não deixar claro qual dos dois o cartão mostra.$q$),
  ($q$pbi-time-m5-e5$q$, $q$Sem filtro, o contexto tem todas as datas, e o YTD usa a última delas (31/12/2026): acumula 2026, que está vazio. Filtre o cartão por ano, ou limite o calendário/medida à última data com vendas.$q$),
  ($q$pbi-visuals-m1-e1$q$, $q$Séries temporais contínuas são lidas como tendência; a linha mostra direção, picos e sazonalidade.$q$),
  ($q$pbi-visuals-m1-e2$q$, $q$Barras alinhadas na mesma base facilitam comparar comprimentos e ler rankings; nomes longos cabem melhor na horizontal.$q$),
  ($q$pbi-visuals-m1-e3$q$, $q$A cascata parte de um valor inicial, mostra cada contribuição positiva ou negativa como um degrau e chega ao valor final: é o visual de "ponte" entre dois totais.$q$),
  ($q$pbi-visuals-m1-e4$q$, $q$Com duas dimensões e 96 células, a matriz mantém os valores legíveis, e a escala de cor faz os pontos fracos saltarem aos olhos.$q$),
  ($q$pbi-visuals-m1-e5$q$, $q$A pergunta é sobre composição ao longo do tempo. As colunas 100% normalizam cada mês, então a oscilação do total não esconde a mudança de participação. As colunas absolutas misturam as duas coisas.$q$),
  ($q$pbi-visuals-m2-e1$q$, $q$A sincronização aplica a seleção do segmentador em várias páginas ao mesmo tempo.$q$),
  ($q$pbi-visuals-m2-e2$q$, $q$O clique na barra não afeta o cartão (interação "Nenhum"), mas o segmentador sim: total de 2025 = 420 + 380 + 200 + 80 = 1080.$q$),
  ($q$pbi-visuals-m2-e3$q$, $q$O realce mostra a parte dentro do todo (útil para proporções); o filtro redesenha o visual só com os dados selecionados.$q$),
  ($q$pbi-visuals-m2-e4$q$, $q$Os três níveis de filtro se acumulam: 2025 E Loja E Sul. Linhas que passam: 200 e 120 = 320.$q$),
  ($q$pbi-visuals-m2-e5$q$, $q$Ctrl + clique seleciona as duas barras; o cartão é filtrado para Sul ou Leste, e o segmentador mantém 2025: 380 + 200 = 580.$q$),
  ($q$pbi-visuals-m3-e1$q$, $q$Atingimentos: A 95%, B 80%, C 109%, D 86%, E 88%, F 100%. Abaixo de 90%: B, D e E.$q$),
  ($q$pbi-visuals-m3-e2$q$, $q$Leitores de tela usam o texto alternativo e a ordem de tabulação; contraste e marcadores além da cor ajudam pessoas com baixa visão ou daltonismo.$q$),
  ($q$pbi-visuals-m3-e3$q$, $q$Crescimentos: A 15%, B 2,5%, C −4%, D 8,33%, E 10%, F 0%. Amarelo (de 0% até menos de 10%): B, D e F. E fica verde porque a regra é ≥ 10%.$q$),
  ($q$pbi-visuals-m3-e4$q$, $q$Com "Valor do campo", a cor vem de uma medida DAX: toda a lógica fica num só lugar, responde aos filtros e pode ser reutilizada em vários visuais.$q$),
  ($q$pbi-visuals-m3-e5$q$, $q$O gradiente vai do mínimo ao máximo; um outlier comprime todo o resto numa faixa só. Medir algo comparável (% da meta) ou definir limites/regras devolve o contraste útil, sem esconder dados.$q$),
  ($q$pbi-visuals-m4-e1$q$, $q$Barras na mesma base deixam comparar vendas e meta por comprimento, e a ordenação põe as lojas abaixo da meta juntas. Sete medidores ocupam a página toda e dificultam comparar uma loja com outra.$q$),
  ($q$pbi-visuals-m4-e2$q$, $q$As 3 maiores são C (780), E (610) e A (520). O filtro Superior N vale para o visual inteiro, e o total soma só as lojas que ficaram: 1910.$q$),
  ($q$pbi-visuals-m4-e3$q$, $q$O drill through leva o filtro Loja = D e, com "Manter todos os filtros", também o segmentador Ano = 2025 da página de origem: 460. Desativando a opção, só a loja seria filtrada e o cartão mostraria 760.$q$),
  ($q$pbi-visuals-m4-e4$q$, $q$Pequenos múltiplos repetem o gráfico para cada categoria com a mesma escala, o que permite comparar formas e níveis sem sobreposição.$q$),
  ($q$pbi-visuals-m4-e5$q$, $q$O Superior N é calculado depois dos outros filtros: entre as lojas do Sul (B 310, D 460, F 300, G 150), as 3 maiores são D, B e F = 1070. Não é "as 3 maiores da empresa filtradas pelo Sul".$q$),
  ($q$pbi-visuals-m5-e1$q$, $q$O que se vê é o comprimento acima de 940: A tem 20 e B tem 60, então B parece 3 vezes maior. A diferença real é de pouco mais de 4%. Em colunas e barras, o eixo começa em zero.$q$),
  ($q$pbi-visuals-m5-e2$q$, $q$Colunas numéricas viram "Soma de" por padrão: 2024 + 2024 + 2025 + 2025 + 2025 = 10123. Defina Resumir por como "Não resumir" (ou use o Ano da dCalendario) para o ano agrupar em vez de somar.$q$),
  ($q$pbi-visuals-m5-e3$q$, $q$A coluna é somada por padrão: três vendas de A a 50 viram 150, um "preço" que não existe. Preço é atributo do produto (dProduto) ou deve ser mostrado com média ou mínimo, nunca com soma.$q$),
  ($q$pbi-visuals-m5-e4$q$, $q$Segmentador sem seleção não filtra nada: é o mesmo que "tudo". O cartão mostra 2025 de todas as regiões: 420 + 380 + 200 = 1000. Quem espera ver zero se engana.$q$),
  ($q$pbi-visuals-m5-e5$q$, $q$Com dois eixos Y, quem escolhe as escalas decide onde as séries se cruzam. Esse "cruzamento" é um artefato visual. Use eixo secundário com escala honesta (de preferência começando em zero) ou dois gráficos alinhados.$q$),
  ($q$pbi-storytelling-m1-e1$q$, $q$Leitores ocidentais começam no canto superior esquerdo; a hierarquia visual deve seguir a ordem das perguntas: como estamos, por quê, onde.$q$),
  ($q$pbi-storytelling-m1-e2$q$, $q$Um número sem comparação não diz se é bom ou ruim. Meta, variação e tendência dão o contexto para a decisão.$q$),
  ($q$pbi-storytelling-m1-e3$q$, $q$Cor é um recurso escasso: usá-la só no que importa leva o olhar direto à mensagem. O cinza mantém o contexto sem competir.$q$),
  ($q$pbi-storytelling-m1-e4$q$, $q$1.175.000 / 1.250.000 = 0,94; 0,94 − 1 = −0,06, ou seja, −6% vs meta.$q$),
  ($q$pbi-storytelling-m1-e5$q$, $q$Uma boa narrativa vai do "o quê" (KPI) ao "onde" e "por quê" (drivers) e termina no "e agora" (ação). Detalhes ficam acessíveis, mas não competem com a mensagem.$q$),
  ($q$pbi-storytelling-m2-e1$q$, $q$O motor VertiPaq comprime por coluna, e colunas com muitos valores distintos comprimem mal. Menos colunas e menor cardinalidade = modelo menor e mais rápido.$q$),
  ($q$pbi-storytelling-m2-e2$q$, $q$Data: no máximo 365 valores. Hora: no máximo 24 × 60 × 60 = 86.400 valores. Soma: 86.765, contra 31,5 milhões da coluna original.$q$),
  ($q$pbi-storytelling-m2-e3$q$, $q$Quase todo o tempo está na consulta DAX. Copie a consulta, analise a medida (ex.: FILTER sobre a fato, colunas de alta cardinalidade) e o modelo; mexer no visual não ajudaria.$q$),
  ($q$pbi-storytelling-m2-e4$q$, $q$Sem centavos, sobram os inteiros de 0 a 999: 1.000 valores possíveis, 100 vezes menos. Menor cardinalidade significa melhor compressão no VertiPaq.$q$),
  ($q$pbi-storytelling-m2-e5$q$, $q$Com a opção ligada, o Power BI cria uma tabela de datas oculta para cada coluna de data. Desligá-la remove essas tabelas; a dCalendario única atende a todas as análises.$q$),
  ($q$pbi-storytelling-m3-e1$q$, $q$O filtro de RLS em dLoja deixa visíveis L1 e L3 e se propaga para a fato: 200 + 150 + 100 = 450.$q$),
  ($q$pbi-storytelling-m3-e2$q$, $q$Com RLS dinâmica, mudar quem vê o quê é só atualizar a tabela de permissões, sem editar funções nem republicar o modelo.$q$),
  ($q$pbi-storytelling-m3-e3$q$, $q$Funções de RLS se somam (união): o usuário vê Sul ou Leste. L1 (200 + 100) + L3 (150 + 70) = 520.$q$),
  ($q$pbi-storytelling-m3-e4$q$, $q$Quem pode editar o conteúdo do workspace não é filtrado pela RLS. Consumidores devem ser Visualizadores ou receber o conteúdo por app.$q$),
  ($q$pbi-storytelling-m3-e5$q$, $q$Para bia, a tabela de permissões devolve Norte e Leste. Ela vê L2 (300 + 50) e L3 (150 + 70) = 570. Para dar o Sul a ela, basta incluir uma linha na tabela, sem editar a regra.$q$),
  ($q$pbi-storytelling-m4-e1$q$, $q$Faltas: 96 + 104 + 70 + 30 = 300. Agendamentos: 3500. 300 / 3500 = 8,57%. A média simples das taxas das unidades (8,5%) daria peso igual à pequena Oeste.$q$),
  ($q$pbi-storytelling-m4-e2$q$, $q$Taxas: Centro 8%, Norte 13%, Sul 7%, Oeste 6%. O título-conclusão aponta o problema e dá a referência. Volume de agendamentos não é problema, e títulos descritivos deixam a conclusão para o leitor.$q$),
  ($q$pbi-storytelling-m4-e3$q$, $q$Ela vê Norte e Oeste: (104 + 30) / (800 + 500) = 134 / 1300 = 10,31%. O mesmo cartão mostra um número diferente para cada usuário, por isso o KPI precisa ser uma razão de somas, que se recalcula corretamente para qualquer recorte.$q$),
  ($q$pbi-storytelling-m4-e4$q$, $q$A pergunta é "mudou depois de julho?": a linha no tempo mostra o antes e o depois, a anotação marca o evento e a série de referência ajuda a separar o efeito da campanha de uma queda que aconteceu em todas as unidades.$q$),
  ($q$pbi-storytelling-m4-e5$q$, $q$8% de 800 = 64 faltas. O Norte tem 104: precisa de 40 faltas a menos. Traduzir a meta percentual em "pacientes" torna o objetivo concreto para a equipe da unidade.$q$),
  ($q$pbi-storytelling-m5-e1$q$, $q$A diferença entre dois percentuais é +2 pontos percentuais (p.p.). Em termos relativos, (22 − 20) / 20 = +10%. Escreva "+2 p.p." para não confundir o leitor.$q$),
  ($q$pbi-storytelling-m5-e2$q$, $q$2025: 234 / 1400 = 16,71%, contra 340 / 1400 = 24,29% em 2024. Cada canal melhorou 1 p.p. (App 30% → 31%, Site 10% → 11%), mas as visitas migraram para o Site, que converte menos. É o paradoxo de Simpson: a história certa é "a mudança de mix derrubou a conversão", não "a conversão piorou".$q$),
  ($q$pbi-storytelling-m5-e3$q$, $q$Ocultar é organização da exibição. Só remover a coluna (de preferência numa etapa que dobre para a fonte) tira os dados do modelo.$q$),
  ($q$pbi-storytelling-m5-e4$q$, $q$Percentuais sobre bases pequenas parecem enormes. +300% sobre 10 vendas pesa menos que +5% sobre 2.000. Sem a base, o título desvia a atenção do conselho.$q$),
  ($q$pbi-storytelling-m5-e5$q$, $q$A RLS filtra dLoja e desce para fVendas, mas não sobe para dCliente com direção única: o usuário vê os 8 clientes da empresa (e os nomes de todos). Só C1 e C3 compraram no Sul. Para proteger dCliente, aplique a regra nela também ou ative "Aplicar filtro de segurança em ambas as direções" no relacionamento, com cuidado.$q$),
  ($q$pbi-final-m1-e1$q$, $q$Doces tem Beto, Ana e Caio: 3 clientes. Sem o filtro de Categoria, a cafeteria tem 4 clientes distintos. 3 / 4 = 75%.$q$),
  ($q$pbi-final-m1-e2$q$, $q$Ana aparece em três categorias, Beto e Caio em duas. Medidas não aditivas não devem ser "somadas" no total; o total certo é 4.$q$),
  ($q$pbi-final-m1-e3$q$, $q$Café: 30 + 45 + 25 = 100, comprados por Ana, Caio e Beto (3 clientes). 100 / 3 = 33,33.$q$),
  ($q$pbi-final-m1-e4$q$, $q$SUMX percorre cada categoria visível e, pela transição de contexto, calcula [Clientes] dentro de cada uma; depois soma. Numa linha ele dá o mesmo valor de [Clientes]; no total dá 8. A versão com CALCULATE e ALL daria 4 em todas as linhas.$q$),
  ($q$pbi-final-m1-e5$q$, $q$Para cada cliente, CALCULATE converte a linha em filtro e conta as categorias dele: Ana 3, Beto 2 (Doces, Café), Caio 2 (Café, Doces), Duda 1. Três clientes compram mais de uma categoria.$q$),
  ($q$pbi-final-m2-e1$q$, $q$Fevereiro: 45 + 25 + 40 + 35 = 145, com 4 clientes distintos (Caio, Beto, Duda, Ana). 145 / 4 = 36,25.$q$),
  ($q$pbi-final-m2-e2$q$, $q$Para cada cliente de fevereiro, a transição de contexto calcula a primeira compra de todos os tempos. Caio (02/02) e Duda (20/02) começaram em fevereiro; Ana e Beto já compravam em janeiro.$q$),
  ($q$pbi-final-m2-e3$q$, $q$Janeiro: 30 + 20 + 15 = 65. Fevereiro: 45 + 25 + 40 + 35 = 145. (145 − 65) / 65 = 123,08%.$q$),
  ($q$pbi-final-m2-e4$q$, $q$Em fevereiro, Caio (primeira compra em 02/02) e Duda (20/02) são novos; Ana e Beto já compravam em janeiro. Caio 45 + Duda 40 = 85, mais da metade dos 145 do mês.$q$),
  ($q$pbi-final-m2-e5$q$, $q$Janeiro: 65 / 3 pedidos = 21,67. Fevereiro: 145 / 4 = 36,25. (36,25 − 21,67) / 21,67 = 67,31%. O mês cresceu mais pelo valor de cada pedido do que pelo número de pedidos.$q$),
  ($q$pbi-final-m3-e1$q$, $q$Crescimento total: 2600 − 2300 = 300. Salgados cresceu 140. 140 / 300 = 46,67%. Café contribui 66,67% e Doces −13,33%: a soma dá 100%.$q$),
  ($q$pbi-final-m3-e2$q$, $q$A meta tem grão mensal: mostrá-la por dia só faz sentido se houver regra de rateio. Repetir o valor em todos os dias multiplicaria a meta do mês.$q$),
  ($q$pbi-final-m3-e3$q$, $q$(760 − 800) / 800 = −0,05, ou seja, −5%.$q$),
  ($q$pbi-final-m3-e4$q$, $q$2025: 640 / 2.600 = 24,62%. 2024: 500 / 2.300 = 21,74%. Diferença: 2,88 pontos percentuais. Variação de participação se mede em p.p., não em % de crescimento.$q$),
  ($q$pbi-final-m3-e5$q$, $q$Janeiro tem 31 dias: meta diária = 1.000 / 31 = 32,258. Em 10 dias: 10 × 1.000 / 31 = 322,58. Comparar as vendas até o dia 10 com a meta do mês inteiro faria a loja parecer sempre atrasada.$q$),
  ($q$pbi-final-m4-e1$q$, $q$Abril: 60 + 45 + 30 + 80 = 215. Maio: 55 + 70 + 40 + 35 + 90 = 290. (290 − 215) / 215 = 34,88%.$q$),
  ($q$pbi-final-m4-e2$q$, $q$Boa Viagem em maio: 70 + 40 = 110. O denominador remove o filtro de bairro e mantém o de maio: 290. 110 / 290 = 37,93%.$q$),
  ($q$pbi-final-m4-e3$q$, $q$Para cada cliente de maio (Bruno, Davi, Ana, Eva, Clara), a transição de contexto conta os pedidos dele em abril. Bruno, Ana e Clara compraram em abril; Davi e Eva são novos. Recorrentes: 3.$q$),
  ($q$pbi-final-m4-e4$q$, $q$O YTD de maio acumula de janeiro a maio, e a RLS deixa só os pedidos do Espinheiro: 80 (abril) + 35 + 90 (maio) = 205. A RLS filtra antes de qualquer medida, inclusive as de tempo.$q$),
  ($q$pbi-final-m4-e5$q$, $q$Uma mesma dimensão com dois papéis (role-playing) só pode ter um caminho ativo. USERELATIONSHIP resolve medidas pontuais; dimensões duplicadas permitem segmentadores independentes para entrega e coleta.$q$),
  ($q$pbi-final-m5-e1$q$, $q$O total não faz a média das linhas (55,88): ele recalcula a medida nos dois meses juntos, 505 / 9 pedidos = 56,11. Maio pesa mais porque teve mais pedidos.$q$),
  ($q$pbi-final-m5-e2$q$, $q$Chamar a medida dentro do SUMX dispara a transição de contexto: cada linha vira um filtro por TODAS as colunas. As duas linhas idênticas de Ana geram o mesmo filtro e cada uma devolve 100: 100 + 100 + 30 + 20 = 250, contra SUM = 150. Duplicatas mais transição de contexto multiplicam valores; a fato precisa de uma chave única (e de deduplicação no Power Query).$q$),
  ($q$pbi-final-m5-e3$q$, $q$Colunas calculadas são computadas na atualização, sem RLS, e gravadas no modelo: Ana mostra 160, incluindo os 60 do Norte. Uma MEDIDA com a mesma fórmula respeitaria a RLS e mostraria 100. Colunas calculadas com agregações podem vazar dados entre funções.$q$),
  ($q$pbi-final-m5-e4$q$, $q$Abril tem 3 clientes e maio tem 5, mas de janeiro a maio os clientes distintos são Ana, Bruno, Clara, Davi e Eva: 5, não 8. Acumulados de contagem distinta não são a soma dos meses.$q$),
  ($q$pbi-final-m5-e5$q$, $q$Sem filtro na dCalendario, o deslocamento atua sobre todas as datas e o filtro de AnoMes da fato segura o mês atual: o "LY" vira o próprio mês. Inteligência de tempo pressupõe que o período venha da tabela de datas marcada.$q$),
  ($q$proj-planning-m1-e1$q$, $q$Uma boa pergunta de negócio é específica, mensurável e ligada à decisão (criar ou não o programa para novatos). As outras são descritivas ou vagas demais.$q$),
  ($q$proj-planning-m1-e2$q$, $q$Some antes de dividir: (55 + 63 + 22) / (220 + 180 + 100) = 140 / 500 = 28%. A média das taxas por unidade daria um número errado porque as unidades têm tamanhos diferentes.$q$),
  ($q$proj-planning-m1-e3$q$, $q$Perguntar pela decisão (e pelo que mudaria com cada resultado) transforma um pedido vago em um problema com objetivo. Ferramenta, tabelas e formato vêm depois.$q$),
  ($q$proj-planning-m1-e4$q$, $q$Redução relativa = (28 - 21) / 28 = 7 / 28 = 0,25 = 25%. Em pontos percentuais a queda é de 7 p.p.; deixar claro qual dos dois a meta usa evita mal-entendidos na hora de avaliar o resultado.$q$),
  ($q$proj-planning-m1-e5$q$, $q$Um objetivo bom tem métrica definida (NPS), recorte (unidade), decisão (onde investir), meta e prazo. "Ver o que aparece" e "todos os dados" não dizem quando o projeto terminou nem se deu certo.$q$),
  ($q$proj-planning-m2-e1$q$, $q$O cadastro de equipamentos não ajuda a responder a pergunta sobre cancelamento de novatos. Registrá-lo como fora do escopo (e talvez como próximo projeto) protege o prazo.$q$),
  ($q$proj-planning-m2-e2$q$, $q$Quem toma a decisão com base no projeto precisa participar da definição do objetivo e das métricas. O TI é quem conhece os dados; os gerentes são os usuários da ação.$q$),
  ($q$proj-planning-m2-e3$q$, $q$Mudança de escopo é decisão de quem patrocina o projeto, não de quem pede. Registrar e negociar troca, adiamento ou novo prazo evita o scope creep sem fechar a porta para ideias boas.$q$),
  ($q$proj-planning-m2-e4$q$, $q$Alto poder e baixo interesse = "manter satisfeito". Sem o TI os dados não chegam, mas eles não precisam opinar sobre a recomendação. Alinhar cedo evita que o acesso vire o gargalo.$q$),
  ($q$proj-planning-m2-e5$q$, $q$O modelo preditivo tem impacto menor na decisão atual e esforço muito alto para 3 semanas. Ele é um bom "próximo passo", enquanto A, B e D respondem diretamente à pergunta com esforço viável.$q$),
  ($q$proj-planning-m3-e1$q$, $q$Uma hipótese testável define grupos, métrica e comparação que os dados disponíveis conseguem medir. "Não gostam" e "vai resolver" não têm como ser verificados com esses dados.$q$),
  ($q$proj-planning-m3-e3$q$, $q$Para comparar grupos você precisa do atributo que define o grupo (aula experimental) e do desfecho no tempo certo (cancelou em até 3 meses depois da matrícula). Alunos ativos hoje escondem quem já saiu.$q$),
  ($q$proj-planning-m3-e4$q$, $q$Com aula: 54 / 300 = 18%. Sem aula: 70 / 200 = 35%. Diferença = 35 - 18 = 17 p.p. A hipótese é sustentada, mas lembre: quem escolhe fazer a aula pode já ser mais engajado (associação, não prova de causa).$q$),
  ($q$proj-planning-m3-e5$q$, $q$Um critério de sucesso diz o que será entregue, até quando, quem valida e qual decisão será apoiada. Gosto pessoal, quantidade de gráficos e ferramentas não indicam se o problema foi resolvido.$q$),
  ($q$proj-planning-m4-e1$q$, $q$A pergunta boa nasce da decisão (criar ou não a pausa): ela define o grupo (quem cancelou), o recorte que importa (motivos temporários) e a medida de valor (receita). As outras são descritivas ou não dizem quando o projeto termina.$q$),
  ($q$proj-planning-m4-e2$q$, $q$120 / 1.600 = 0,075 = 7,5%. Os 240 novos não entram no denominador da definição acordada: eles nem estavam na base quando o mês começou. Essa será a linha de base do projeto.$q$),
  ($q$proj-planning-m4-e3$q$, $q$A regra muda o tamanho do churn e, portanto, a conclusão. Quem decide e quem vai acompanhar o número depois precisam concordar com ela antes, senão o resultado será contestado na apresentação.$q$),
  ($q$proj-planning-m4-e4$q$, $q$A queda é de 1,5 p.p.: 1,5% de 1.600 = 24 assinantes a menos cancelando por mês. 24 × R$ 90 = R$ 2.160 por mês. Traduzir a meta em dinheiro ajuda a fundadora a decidir quanto vale investir na mudança.$q$),
  ($q$proj-planning-m4-e5$q$, $q$O plano completo tem grupo de comparação no mesmo período (o sorteio neutraliza sazonalidade), métrica principal com janela definida, métrica de proteção e um critério de decisão escrito antes do resultado. Comparar outubro com setembro mistura o efeito da pausa com tudo o que mudou entre os meses.$q$),
  ($q$proj-planning-m5-e1$q$, $q$96 / 1.500 = 6,4%. Com os novos no denominador o churn cai para 5,3% e parece melhor do que é: quem acabou de entrar quase não teve tempo de cancelar. Mudar o denominador sem avisar é uma das formas mais comuns de "melhorar" uma métrica sem melhorar o negócio.$q$),
  ($q$proj-planning-m5-e2$q$, $q$Só as coortes de janeiro a março já completaram 3 meses: (100 + 91 + 69) / (400 + 350 + 250) = 260 / 1.000 = 26%. Abril, maio e junho ainda estão dentro da janela, então os cancelamentos deles ainda vão aparecer. Somar tudo daria 18,8% e subestimaria o problema.$q$),
  ($q$proj-planning-m5-e3$q$, $q$Sazonalidade contamina comparações entre meses diferentes. Comparar o mesmo mês do ano anterior reduz o efeito, e um grupo de comparação no mesmo período é ainda mais forte, porque também neutraliza mudanças da economia e do mercado.$q$),
  ($q$proj-planning-m5-e4$q$, $q$Quando uma métrica vira meta, as pessoas otimizam a métrica, não o objetivo: encerrar a ligação rápido sem resolver bate a meta e piora o atendimento. A métrica de proteção denuncia esse efeito colateral.$q$),
  ($q$proj-planning-m5-e5$q$, $q$Os dois números estão certos para definições diferentes. O erro é usar o mesmo nome para coisas distintas. Definição explícita, com dono e fórmula, encerra a discussão sobre o número e devolve a conversa para a decisão.$q$),
  ($q$proj-data-m1-e2$q$, $q$Cada linha tem um sale_id único e um único product_id: é uma transação de um produto. Saber a granularidade evita somar coisas no nível errado.$q$),
  ($q$proj-data-m1-e4$q$, $q$returns.sale_id aponta para sales.sale_id e não se repete, então cada venda tem 0 ou 1 devolução. Saber isso garante que um LEFT JOIN de sales com returns não duplica vendas.$q$),
  ($q$proj-data-m2-e4$q$, $q$Total = 3 + 2 + 2 + 1 + 3 = 11 devoluções; sem motivo = 3. 3 / 11 = 27,27%. Mais de um quarto sem motivo limita qualquer conclusão sobre as causas: isso vai para a seção de problemas de qualidade.$q$),
  ($q$proj-data-m3-e4$q$, $q$As duas regras são válidas e dão números mensais diferentes. Registrar qual foi escolhida (e por quê) evita que outra análise "não bata" e gere discussão sobre o número em vez da decisão.$q$),
  ($q$proj-data-m4-e3$q$, $q$3.681,90 / 36.151,70 = 10,18%. Só 3 de 20 clientes não têm cidade, mas eles respondem por cerca de um décimo do faturamento. Medir o impacto em valor, e não só em linhas, mostra se o problema pode ser ignorado ou precisa ir para o relatório.$q$),
  ($q$proj-data-m5-e5$q$, $q$O JOIN com sellers pela loja repete cada venda uma vez por vendedor da loja: como cada loja tem 2 vendedores, tudo sai dobrado. 20.618,80 / 2 = 10.309,40. Antes de somar, confira a granularidade de cada tabela do JOIN; aqui sellers nem era necessária.$q$),
  ($q$proj-analysis-m1-e2$q$, $q$(4735,20 - 5442,90) / 5442,90 = -0,130, ou seja, queda de 13%. Variação percentual é sempre (novo - antigo) / antigo.$q$),
  ($q$proj-analysis-m1-e4$q$, $q$T1 = 6.474,80 + 5.842,80 + 6.940,00 = 19.257,60. T2 = 5.442,90 + 4.735,20 + 6.716,00 = 16.894,10. (16.894,10 - 19.257,60) / 19.257,60 = -12,27%. Agrupar meses suaviza a oscilação mensal e mostra a direção da tendência.$q$),
  ($q$proj-analysis-m2-e2$q$, $q$Volume e valor respondem perguntas diferentes. A recomendação boa aproveita os dois papéis e propõe uma ação testável, em vez de cortar ou concentrar tudo.$q$),
  ($q$proj-analysis-m2-e4$q$, $q$Total = 36.151,70. Armaduras + Artefatos = 20.993,00. 20.993 / 36.151,70 = 58,07%. Duas categorias concentram mais da metade do valor: um risco a monitorar (dependência) e um foco para estoque e promoção.$q$),
  ($q$proj-analysis-m3-e2$q$, $q$A loja 3 devolve R$ 1.772,60 de R$ 8.723,30, cerca de 20%, contra menos de 10% nas demais. Olhar só o bruto colocaria a loja 3 como exemplo, quando ela precisa de investigação.$q$),
  ($q$proj-analysis-m3-e4$q$, $q$Artefatos: 1.650 / 9.485 = 17,4%, contra 12% de Pergaminhos, 8% de Armas e menos de 4% nas demais. O valor absoluto de reembolso também é o maior, mas é a taxa que permite comparar categorias de tamanhos diferentes.$q$),
  ($q$proj-analysis-m4-e3$q$, $q$Líquidos: Edrin 3.744,70; Aric 3.706,00; Caelum 3.304,50; Faela 3.206,00; Helia 3.143,10; Garen 3.104,90. Faela cai do 2º para o 4º lugar porque R$ 818 das vendas dela voltaram em reembolso. O critério do prêmio muda o vencedor, por isso precisa ser definido antes.$q$),
  ($q$proj-analysis-m4-e5$q$, $q$A recomendação boa usa o critério que reflete o valor que ficou no reino, é transparente sobre a margem pequena (R$ 38,70) e olha a causa antes de culpar alguém: uma devolução por defeito de produto não é desempenho do vendedor.$q$),
  ($q$proj-analysis-m5-e1$q$, $q$Some antes de dividir: 36.151,70 / 120 vendas = 301,26. A média dos tickets dá o mesmo peso à loja 6 (16 vendas) e à loja 3 (24 vendas). Aqui a diferença é pequena, mas com lojas de tamanhos muito diferentes ela pode inverter conclusões.$q$),
  ($q$proj-analysis-m5-e3$q$, $q$Taxas calculadas sobre poucos casos oscilam muito: uma devolução a menos levaria o Orbe a 17%. Mostre a contagem junto da taxa e decida com base na causa (motivos) e em mais dados, não no ranking.$q$),
  ($q$proj-analysis-m5-e4$q$, $q$É o Paradoxo de Simpson: a composição dos grupos (A recebeu 80% de recorrentes, B só 20%) inverte a conclusão no agregado. Compare dentro de segmentos homogêneos ou garanta que os grupos tenham a mesma composição, por exemplo sorteando quem recebe cada modelo.$q$),
  ($q$proj-analysis-m5-e5$q$, $q$0,80 × 1,20 = 0,96: junho ficou 4% abaixo de abril. Variações percentuais se multiplicam, não se somam, e a alta de 20% incide sobre uma base menor. Para voltar ao nível de abril seria preciso subir 25%.$q$),
  ($q$proj-dashboard-m1-e1$q$, $q$KPIs devem estar ligados à pergunta do público (entregas no prazo) e vir com referência (meta ou período anterior) para indicar se o número é bom ou ruim.$q$),
  ($q$proj-dashboard-m1-e2$q$, $q$1843 / (1843 + 212 + 95) = 1843 / 2150 = 85,72%. O denominador é o total de pedidos entregues, incluindo todos os atrasados.$q$),
  ($q$proj-dashboard-m1-e3$q$, $q$Um total acumulado desde sempre só cresce e não indica se a operação está melhor ou pior agora. Métricas acionáveis mostram o estado atual e mudam quando o desempenho muda.$q$)
on conflict (exercise_id) do update set body = excluded.body;
commit;
