import type { ContentExtra } from '../extra/apply.ts'
import { an, ch, code, sq } from './sql-kit.ts'

/** Sexto exercício de SUBQUERIES, CTE e WINDOW FUNCTIONS, mais a 7ª missão de window functions. */
const ext: ContentExtra = {
  exercises: {
    // ---------- SUBQUERIES ----------
    'sql-subqueries-m1': [
      sq({
        p: 'O conselho quer ver quanto cada categoria se afasta do desempenho médio das categorias. Mostre category, o faturamento da categoria (faturamento) e a diferença entre ele e a média do faturamento das categorias (dif_media, arredondada a 2 casas).',
        cols: ['category', 'faturamento', 'dif_media'],
        sol: `SELECT p.category,
       SUM(s.total) AS faturamento,
       ROUND(SUM(s.total) - (
         SELECT AVG(f)
         FROM (
           SELECT SUM(s2.total) AS f
           FROM sales s2
           JOIN products p2 ON p2.product_id = s2.product_id
           GROUP BY p2.category
         ) t
       ), 2) AS dif_media
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY p.category`,
        sk: ['sql.scalar-subquery', 'sql.derived-table', 'sql.group-by'],
        h: [
          'A média pedida é a média entre categorias (de somas), não a média das vendas individuais.',
          'Primeiro calcule o faturamento de cada categoria numa tabela derivada; depois tire a média dessa coluna numa subquery escalar.',
          'Use a subquery escalar dentro do SELECT e subtraia o resultado do SUM da linha atual. A subquery não precisa de correlação: o valor é o mesmo para todas as linhas.',
        ],
        why: 'A subquery escalar devolve um único número, a média dos faturamentos por categoria, que é reaproveitado em cada linha. A tabela derivada interna é necessária porque não se pode aplicar AVG diretamente sobre SUM no mesmo nível.',
        err: [
          [`SELECT p.category, SUM(s.total) AS faturamento, ROUND(SUM(s.total) - (SELECT AVG(total) FROM sales), 2) AS dif_media FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category`, 'AVG(total) é o ticket médio de uma venda, uma escala muito menor que o faturamento de uma categoria. A referência precisa ser a média dos faturamentos das categorias.'],
        ],
      }),
    ],
    'sql-subqueries-m2': [
      sq({
        p: 'Liste o sale_id das vendas em que a quantidade vendida (quantity) é maior que a quantidade média do mesmo produto em todas as vendas.',
        cols: ['sale_id'],
        sol: `SELECT s.sale_id
FROM sales s
WHERE s.quantity > (
  SELECT AVG(s2.quantity)
  FROM sales s2
  WHERE s2.product_id = s.product_id
)`,
        sk: ['sql.correlated', 'sql.scalar-subquery'],
        h: [
          'Cada venda precisa ser comparada com a média do SEU produto, não com a média do reino.',
          'Uma subquery correlacionada recalcula a média para cada linha da consulta de fora, usando o product_id dela.',
          'Dentro da subquery, filtre com s2.product_id = s.product_id para que a média só considere vendas do mesmo produto.',
        ],
        why: 'A correlação s2.product_id = s.product_id faz a subquery calcular uma média diferente para cada produto. Sem ela, o valor seria a média global e a pergunta seria outra.',
        err: [
          [`SELECT sale_id FROM sales WHERE quantity > (SELECT AVG(quantity) FROM sales)`, 'Sem a correlação, a comparação é com a média de todos os produtos. A referência deve ser a média do mesmo produto.'],
          [`SELECT s.sale_id FROM sales s WHERE s.quantity >= (SELECT AVG(s2.quantity) FROM sales s2 WHERE s2.product_id = s.product_id)`, 'Com >= entram também as vendas exatamente na média. A pergunta pede "maior que".'],
        ],
      }),
    ],
    'sql-subqueries-m3': [
      sq({
        p: 'O setor de qualidade quer ouvir os colecionadores insatisfeitos. Liste customer_id e name dos clientes que compraram pelo menos um Artefato e também registraram alguma devolução (de qualquer produto).',
        cols: ['customer_id', 'name'],
        sol: `SELECT c.customer_id, c.name
FROM customers c
WHERE c.customer_id IN (
        SELECT s.customer_id
        FROM sales s
        JOIN products p ON p.product_id = s.product_id
        WHERE p.category = 'Artefatos')
  AND c.customer_id IN (
        SELECT s.customer_id
        FROM sales s
        JOIN returns r ON r.sale_id = s.sale_id)`,
        sk: ['sql.in-subquery', 'sql.fan-out'],
        h: [
          'São duas condições independentes sobre o mesmo cliente: uma envolve a categoria do produto, a outra envolve devoluções.',
          'Escreva uma subquery IN para cada condição e ligue as duas com AND. Cada subquery devolve uma lista de customer_id.',
          'A devolução só conhece a venda: para chegar ao cliente, a segunda subquery precisa juntar sales e returns.',
        ],
        why: 'Cada IN transforma uma pergunta em uma lista de clientes, e o AND exige que o cliente esteja nas duas. Como IN testa pertencimento, o cliente aparece uma só vez, mesmo com várias compras ou devoluções.',
        err: [
          [`SELECT c.customer_id, c.name FROM customers c WHERE c.customer_id IN (SELECT s.customer_id FROM sales s JOIN products p ON p.product_id = s.product_id WHERE p.category = 'Artefatos')`, 'Essa consulta cobre só a primeira condição. Falta exigir que o cliente também tenha alguma devolução.'],
          [`SELECT c.customer_id, c.name FROM customers c WHERE c.customer_id IN (SELECT s.customer_id FROM sales s JOIN products p ON p.product_id = s.product_id WHERE p.category = 'Artefatos') OR c.customer_id IN (SELECT s.customer_id FROM sales s JOIN returns r ON r.sale_id = s.sale_id)`, 'Com OR basta cumprir uma das condições. O cliente precisa estar nas duas listas: use AND.'],
        ],
      }),
    ],
    'sql-subqueries-m4': [
      sq({
        p: 'A campanha de fidelização quer quem começou e terminou o semestre comprando. Liste customer_id e name dos clientes que compraram em janeiro de 2026 e também em junho de 2026.',
        cols: ['customer_id', 'name'],
        sol: `SELECT c.customer_id, c.name
FROM customers c
WHERE c.customer_id IN (SELECT customer_id FROM sales WHERE sale_date >= '2026-01-01' AND sale_date < '2026-02-01')
  AND c.customer_id IN (SELECT customer_id FROM sales WHERE sale_date >= '2026-06-01' AND sale_date < '2026-07-01')`,
        sk: ['sql.in-subquery', 'sql.dates'],
        h: [
          'Um cliente só serve se aparecer em dois períodos distintos, o que uma única condição de data sobre uma linha de venda não consegue testar.',
          'Monte uma lista de clientes de janeiro e outra de junho, cada uma em sua subquery, e exija o cliente nas duas.',
          'Use intervalos fechados no início e abertos no fim (>= primeiro dia e < primeiro dia do mês seguinte) em cada subquery.',
        ],
        why: 'Como uma mesma linha de venda não pode estar em janeiro e em junho ao mesmo tempo, o filtro precisa vir de duas subqueries separadas que se encontram no cliente. O AND entre os dois IN faz essa interseção.',
        err: [
          [`SELECT c.customer_id, c.name FROM customers c WHERE c.customer_id IN (SELECT customer_id FROM sales WHERE (sale_date >= '2026-01-01' AND sale_date < '2026-02-01') OR (sale_date >= '2026-06-01' AND sale_date < '2026-07-01'))`, 'Esse OR devolve quem comprou em janeiro OU em junho. Quem comprou nos dois meses precisa estar nas duas listas.'],
          [`SELECT c.customer_id, c.name FROM customers c WHERE c.customer_id IN (SELECT customer_id FROM sales WHERE sale_date >= '2026-01-01' AND sale_date < '2026-02-01')`, 'Essa consulta só olha janeiro. Falta exigir também a compra em junho.'],
        ],
      }),
    ],
    'sql-subqueries-m5': [
      ch({
        p: 'Uma das quatro consultas do contexto falha com o erro "more than one row returned by a subquery used as an expression". Em 16/06/2026 houve 4 vendas. Qual consulta falha?',
        ctx: code(`-- A
SELECT name FROM products
WHERE unit_price = (SELECT MAX(unit_price) FROM products);

-- B
SELECT name FROM products
WHERE unit_price > (SELECT AVG(unit_price) FROM products WHERE category = 'Armas');

-- C
SELECT name FROM stores
WHERE store_id = (SELECT store_id FROM sales WHERE sale_date = '2026-06-16');

-- D
SELECT name FROM stores
WHERE store_id IN (SELECT store_id FROM sales WHERE sale_date = '2026-06-16');`),
        opts: ['A', 'B', 'C', 'D'],
        ok: 2,
        sk: ['sql.scalar-subquery', 'sql.debug'],
        h: [
          'Um operador de comparação como = ou > espera exatamente um valor do outro lado.',
          'Veja quantas linhas cada subquery devolve: um agregado sem GROUP BY devolve sempre uma linha; um SELECT de colunas simples devolve uma por linha encontrada.',
          'Em 16/06 houve 4 vendas, então a subquery sem agregação devolve 4 linhas. Só IN aceita uma lista.',
        ],
        why: 'A e B usam agregados (MAX e AVG) e devolvem uma única linha, então servem como escalares. D usa IN, que aceita uma lista. C compara com = o resultado de uma subquery que devolve uma linha por venda do dia (4 linhas), e o banco rejeita. A correção é trocar = por IN ou agregar o resultado.',
        err: [[3, 'A consulta D usa IN, o operador próprio para listas, então ela funciona. O problema está na que usa = com uma subquery que devolve várias linhas.']],
      }),
    ],

    // ---------- CTE ----------
    'sql-cte-m1': [
      sq({
        p: 'Quantas lojas faturaram acima da média de faturamento das lojas? Mostre uma linha com lojas_acima e total_lojas (o número de lojas consideradas).',
        cols: ['lojas_acima', 'total_lojas'],
        sol: `WITH fat_loja AS (
  SELECT store_id, SUM(total) AS faturamento
  FROM sales
  GROUP BY store_id
)
SELECT COUNT(*) FILTER (WHERE faturamento > (SELECT AVG(faturamento) FROM fat_loja)) AS lojas_acima,
       COUNT(*) AS total_lojas
FROM fat_loja`,
        sk: ['sql.cte', 'sql.scalar-subquery', 'sql.conditional-agg'],
        h: [
          'Há dois cálculos em níveis diferentes: o faturamento de cada loja e a média desses faturamentos.',
          'Calcule o faturamento por loja numa CTE. Depois a consulta final pode usar essa CTE duas vezes: para a média e para a contagem.',
          'Conte as linhas da CTE com uma condição (COUNT(*) FILTER ou SUM(CASE ...)) comparando cada faturamento com a média da própria CTE.',
        ],
        why: 'A CTE dá nome ao faturamento por loja e pode ser reutilizada: uma vez para a média, outra para contar quantas lojas a superam. Escrever o GROUP BY duas vezes seria repetição e fonte de divergência.',
        err: [
          [`WITH fat_loja AS (SELECT store_id, SUM(total) AS faturamento FROM sales GROUP BY store_id) SELECT COUNT(*) FILTER (WHERE faturamento > (SELECT AVG(total) FROM sales)) AS lojas_acima, COUNT(*) AS total_lojas FROM fat_loja`, 'AVG(total) é o ticket médio de uma venda e não a média de faturamento das lojas: todas as lojas ficam "acima". A referência precisa vir da CTE.'],
        ],
      }),
    ],
    'sql-cte-m2': [
      sq({
        p: 'Quais meses do semestre ficaram abaixo da média mensal de faturamento? Mostre mes (no formato YYYY-MM) e faturamento dos meses abaixo da média dos seis meses.',
        cols: ['mes', 'faturamento'],
        sol: `WITH mensal AS (
  SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento
  FROM sales
  GROUP BY TO_CHAR(sale_date, 'YYYY-MM')
)
SELECT mes, faturamento
FROM mensal
WHERE faturamento < (SELECT AVG(faturamento) FROM mensal)`,
        sk: ['sql.cte', 'sql.scalar-subquery', 'sql.dates'],
        h: [
          'A média que importa é a média dos faturamentos mensais, não a média do valor de cada venda.',
          'Crie uma CTE com uma linha por mês e use essa mesma CTE para obter a média.',
          'No WHERE, compare faturamento com (SELECT AVG(faturamento) FROM mensal). Abaixo da média é <.',
        ],
        why: 'A CTE mensal resolve a mudança de granularidade (de venda para mês), e só depois a média é calculada sobre a granularidade correta. Misturar os níveis (comparar o mês com a média das vendas) devolve uma comparação sem sentido.',
        err: [
          [`WITH mensal AS (SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY TO_CHAR(sale_date, 'YYYY-MM')) SELECT mes, faturamento FROM mensal WHERE faturamento > (SELECT AVG(faturamento) FROM mensal)`, 'O sinal está invertido: > devolve os meses acima da média. A pergunta pede os abaixo.'],
          [`WITH mensal AS (SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY TO_CHAR(sale_date, 'YYYY-MM')) SELECT mes, faturamento FROM mensal WHERE faturamento < (SELECT AVG(total) FROM sales)`, 'AVG(total) é a média por venda, muito menor que o faturamento mensal: nenhum mês fica abaixo. Compare com a média dos faturamentos mensais.'],
        ],
      }),
    ],
    'sql-cte-m3': [
      sq({
        p: 'Dentro de cada região, qual a fatia de cada categoria? Mostre region, category e a participação da categoria no faturamento da própria região (pct_na_regiao, de 0 a 100, arredondada a 2 casas).',
        cols: ['region', 'category', 'pct_na_regiao'],
        sol: `WITH por_regiao_categoria AS (
  SELECT st.region, p.category, SUM(s.total) AS fat
  FROM sales s
  JOIN stores st ON st.store_id = s.store_id
  JOIN products p ON p.product_id = s.product_id
  GROUP BY st.region, p.category
),
total_regiao AS (
  SELECT region, SUM(fat) AS fat_regiao
  FROM por_regiao_categoria
  GROUP BY region
)
SELECT rc.region, rc.category, ROUND(100.0 * rc.fat / tr.fat_regiao, 2) AS pct_na_regiao
FROM por_regiao_categoria rc
JOIN total_regiao tr ON tr.region = rc.region`,
        sk: ['sql.cte-chain', 'sql.share-of-total', 'sql.granularity'],
        h: [
          'O denominador muda de linha para linha: é o total da região, não o total do reino.',
          'Uma CTE guarda o faturamento por região e categoria; uma segunda CTE, construída em cima da primeira, soma por região.',
          'Na consulta final, junte as duas CTEs pela região e divida o valor da categoria pelo total da região, multiplicando por 100.0 antes.',
        ],
        why: 'Encadear CTEs separa os dois níveis de agregação: a primeira mantém o detalhe (região e categoria) e a segunda resume o denominador (região). Juntando as duas pela região, cada categoria é dividida pelo total certo.',
        err: [
          [`WITH rc AS (SELECT st.region, p.category, SUM(s.total) AS fat FROM sales s JOIN stores st ON st.store_id = s.store_id JOIN products p ON p.product_id = s.product_id GROUP BY st.region, p.category) SELECT region, category, ROUND(100.0 * fat / (SELECT SUM(fat) FROM rc), 2) AS pct_na_regiao FROM rc`, 'O denominador aqui é o faturamento do reino inteiro, então as fatias somam 100 no total e não por região. Divida pelo total da própria região.'],
        ],
      }),
    ],
    'sql-cte-m4': [
      sq({
        p: 'O marketing quer empurrar os fiéis para o topo. Com as regras de segmento do Grimório (Campeão: gasto de pelo menos 2500; Fiel: não Campeão com pelo menos 6 compras), liste name, gasto e falta (quanto falta para chegar a 2500) dos clientes Fiéis com gasto de pelo menos 2000.',
        cols: ['name', 'gasto', 'falta'],
        sol: `WITH cliente AS (
  SELECT c.customer_id, c.name, COUNT(*) AS compras, SUM(s.total) AS gasto
  FROM customers c
  JOIN sales s ON s.customer_id = c.customer_id
  GROUP BY c.customer_id, c.name
)
SELECT name, gasto, 2500 - gasto AS falta
FROM cliente
WHERE gasto < 2500 AND compras >= 6 AND gasto >= 2000`,
        sk: ['sql.cte', 'sql.case', 'sql.business-metric'],
        h: [
          'Para ser Fiel, o cliente precisa de pelo menos 6 compras e não pode ser Campeão. Campeão é quem passou de 2500.',
          'Calcule compras e gasto por cliente numa CTE e filtre depois, sobre colunas prontas.',
          'A faixa de interesse é gasto >= 2000 e gasto < 2500, junto com compras >= 6. O que falta é 2500 menos o gasto.',
        ],
        why: 'A CTE entrega uma linha por cliente com compras e gasto, e o WHERE aplica as três regras: não ser Campeão (gasto < 2500), ser Fiel (compras >= 6) e estar perto do topo (gasto >= 2000). Remover a primeira regra deixaria os próprios Campeões na lista.',
        err: [
          [`WITH cliente AS (SELECT c.customer_id, c.name, COUNT(*) AS compras, SUM(s.total) AS gasto FROM customers c JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.customer_id, c.name) SELECT name, gasto, 2500 - gasto AS falta FROM cliente WHERE compras >= 6 AND gasto >= 2000`, 'Sem gasto < 2500 os Campeões entram na lista, com "falta" negativa. Fiel é quem NÃO é Campeão.'],
          [`WITH cliente AS (SELECT c.customer_id, c.name, COUNT(*) AS compras, SUM(s.total) AS gasto FROM customers c JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.customer_id, c.name) SELECT name, gasto, 2500 - gasto AS falta FROM cliente WHERE gasto < 2500 AND compras >= 6 AND gasto >= 1500`, 'O piso de 1500 deixa entrar fiéis que ainda estão longe do topo. A faixa pedida começa em 2000.'],
        ],
      }),
    ],
    'sql-cte-m5': [
      sq({
        p: 'Dois relatórios divergem: o painel diz que o ticket médio do reino é X, e a planilha diz que é Y. Mostre as duas versões numa linha só: ticket_reino (média de todas as vendas) e media_das_lojas (a média dos tickets médios das seis lojas), ambas arredondadas a 2 casas.',
        cols: ['ticket_reino', 'media_das_lojas'],
        sol: `WITH ticket_loja AS (
  SELECT store_id, AVG(total) AS ticket
  FROM sales
  GROUP BY store_id
)
SELECT ROUND((SELECT AVG(total) FROM sales), 2) AS ticket_reino,
       ROUND(AVG(ticket), 2) AS media_das_lojas
FROM ticket_loja`,
        sk: ['sql.cte', 'sql.granularity', 'sql.interpretation'],
        h: [
          'As duas médias respondem a perguntas diferentes: uma tem a venda como unidade, a outra tem a loja.',
          'A média das lojas dá o mesmo peso a uma loja com 16 vendas e a outra com 24. A média do reino dá o mesmo peso a cada venda.',
          'Calcule o ticket por loja numa CTE e tire a média dele; calcule o ticket do reino direto sobre a tabela de vendas.',
        ],
        why: 'Média de médias só coincide com a média geral quando todos os grupos têm o mesmo tamanho. Aqui as lojas vendem quantidades diferentes, então as duas versões divergem, e a CTE deixa explícito de qual granularidade cada número vem.',
        err: [
          [`WITH ticket_loja AS (SELECT store_id, AVG(total) AS ticket FROM sales GROUP BY store_id) SELECT ROUND(AVG(ticket), 2) AS ticket_reino, ROUND(AVG(ticket), 2) AS media_das_lojas FROM ticket_loja`, 'As duas colunas ficaram iguais, porque ambas usam a média dos tickets das lojas. O ticket do reino é a média de todas as vendas, sem passar pelas lojas.'],
        ],
      }),
    ],

    // ---------- WINDOW FUNCTIONS ----------
    'sql-window-functions-m1': [
      sq({
        p: 'O cronista quer o histórico recente de cada cliente. Para cada cliente, mostre sale_id, customer_id e sale_date das suas 2 compras mais recentes. Se duas compras caírem no mesmo dia, a de maior sale_id é a mais recente.',
        cols: ['sale_id', 'customer_id', 'sale_date'],
        sol: `SELECT sale_id, customer_id, sale_date
FROM (
  SELECT sale_id, customer_id, sale_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date DESC, sale_id DESC) AS rn
  FROM sales
) t
WHERE rn <= 2`,
        sk: ['sql.window-rank', 'sql.window-partition', 'sql.top-n-group'],
        h: [
          'Você precisa de uma numeração reiniciada a cada cliente, com a compra mais recente recebendo o número 1.',
          'ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY ...) numera dentro do cliente. Window functions não podem aparecer no WHERE, então a numeração fica numa subquery.',
          'Ordene por sale_date DESC e sale_id DESC (mais recente primeiro, desempatando pelo id) e mantenha apenas rn <= 2 na consulta de fora.',
        ],
        why: 'ROW_NUMBER com PARTITION BY reinicia a contagem em cada cliente, e a ordem decrescente coloca a compra mais recente em 1. O filtro vai fora da subquery porque o WHERE é avaliado antes das window functions.',
        err: [
          [`SELECT sale_id, customer_id, sale_date FROM (SELECT sale_id, customer_id, sale_date, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date ASC, sale_id ASC) AS rn FROM sales) t WHERE rn <= 2`, 'A ordem crescente escolhe as 2 primeiras compras de cada cliente. Para as mais recentes, ordene de forma decrescente.'],
          [`SELECT sale_id, customer_id, sale_date FROM (SELECT sale_id, customer_id, sale_date, ROW_NUMBER() OVER (ORDER BY sale_date DESC, sale_id DESC) AS rn FROM sales) t WHERE rn <= 2`, 'Sem PARTITION BY a numeração é única para todas as vendas e o filtro devolve só as 2 últimas vendas do reino. A numeração deve reiniciar a cada cliente.'],
        ],
      }),
    ],
    'sql-window-functions-m2': [
      sq({
        p: 'Para cada venda, mostre sale_id e quanto ela representa do total gasto pelo cliente no semestre (pct_do_cliente, de 0 a 100, arredondado a 2 casas), sem agrupar as linhas.',
        cols: ['sale_id', 'pct_do_cliente'],
        sol: `SELECT sale_id,
       ROUND(100.0 * total / SUM(total) OVER (PARTITION BY customer_id), 2) AS pct_do_cliente
FROM sales`,
        sk: ['sql.window-agg', 'sql.window-partition', 'sql.share-of-total'],
        h: [
          'O denominador é o gasto total do cliente da venda, repetido em todas as linhas desse cliente.',
          'Uma agregação em janela (SUM ... OVER) calcula a soma sem colapsar as linhas.',
          'Use SUM(total) OVER (PARTITION BY customer_id) como denominador e multiplique por 100.0 antes de dividir.',
        ],
        why: 'SUM(total) OVER (PARTITION BY customer_id) traz o gasto total do cliente para cada uma de suas linhas, sem GROUP BY. Dividir o total da venda por ele dá a fatia da venda no gasto do cliente.',
        err: [
          [`SELECT sale_id, ROUND(100.0 * total / SUM(total) OVER (PARTITION BY store_id), 2) AS pct_do_cliente FROM sales`, 'A janela está particionada por loja. O denominador deve ser o gasto do cliente.'],
          [`SELECT sale_id, ROUND(100.0 * total / SUM(total) OVER (), 2) AS pct_do_cliente FROM sales`, 'Sem PARTITION BY o denominador é o faturamento do reino inteiro. A fatia deve ser medida dentro do cliente.'],
        ],
      }),
    ],
    'sql-window-functions-m3': [
      sq({
        p: 'A meta do semestre é o faturamento total. Para cada mês no formato YYYY-MM (mes), mostre o faturamento (faturamento) e quanto ainda faltaria vender depois daquele mês para completar o semestre (faltam, que é 0 em junho).',
        cols: ['mes', 'faturamento', 'faltam'],
        sol: `WITH mensal AS (
  SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento
  FROM sales
  GROUP BY TO_CHAR(sale_date, 'YYYY-MM')
)
SELECT mes, faturamento,
       SUM(faturamento) OVER () - SUM(faturamento) OVER (ORDER BY mes) AS faltam
FROM mensal`,
        sk: ['sql.window-agg', 'sql.window-frame', 'sql.cte'],
        h: [
          'O que falta vender é o total do semestre menos tudo o que já foi vendido até o fim daquele mês.',
          'Duas janelas na mesma linha: uma sem ORDER BY (total do semestre) e outra com ORDER BY mes (acumulado até o mês).',
          'Subtraia o acumulado do total. Como o acumulado inclui o mês atual, em junho o resultado fecha em zero.',
        ],
        why: 'SUM() OVER () soma todas as linhas, enquanto SUM() OVER (ORDER BY mes) acumula até o mês corrente, inclusive. A diferença é o que ainda virá depois do mês, e junho fecha em zero.',
        err: [
          [`WITH mensal AS (SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY TO_CHAR(sale_date, 'YYYY-MM')) SELECT mes, faturamento, SUM(faturamento) OVER () - faturamento AS faltam FROM mensal`, 'Subtrair só o mês atual dá "o semestre menos este mês", incluindo os meses anteriores. Para o que falta vender, subtraia o acumulado até o mês.'],
          [`WITH mensal AS (SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY TO_CHAR(sale_date, 'YYYY-MM')) SELECT mes, faturamento, SUM(faturamento) OVER (ORDER BY mes) AS faltam FROM mensal`, 'Essa janela é o acumulado até o mês, ou seja, o que já foi vendido, não o que falta.'],
        ],
      }),
    ],
    'sql-window-functions-m4': [
      sq({
        p: 'Quais categorias despencaram? Para cada categoria e mês em que ela vendeu, compare o faturamento com o mês anterior com venda da mesma categoria. Mostre category, mes (YYYY-MM) e queda_pct (queda percentual, arredondada a 2 casas) apenas onde a queda foi de 50% ou mais.',
        cols: ['category', 'mes', 'queda_pct'],
        sol: `WITH mensal AS (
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
  AND 100.0 * (anterior - fat) / anterior >= 50`,
        sk: ['sql.lag-lead', 'sql.window-partition', 'sql.growth'],
        h: [
          'A comparação é sempre com o mês anterior da mesma categoria. Meses de categorias diferentes não devem se misturar.',
          'LAG com PARTITION BY category e ORDER BY mes traz o valor do mês anterior. O primeiro mês de cada categoria fica com NULL.',
          'LAG não pode ser filtrado no WHERE da mesma consulta: guarde o resultado numa CTE e filtre depois, com (anterior - atual) / anterior >= 50%.',
        ],
        why: 'O PARTITION BY category impede que o LAG olhe o último mês de outra categoria. Como window functions não podem ficar no WHERE, a comparação é guardada numa CTE e a queda percentual é filtrada depois.',
        err: [
          [`WITH mensal AS (SELECT p.category, TO_CHAR(s.sale_date, 'YYYY-MM') AS mes, SUM(s.total) AS fat FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category, TO_CHAR(s.sale_date, 'YYYY-MM')), comparado AS (SELECT category, mes, fat, LAG(fat) OVER (ORDER BY category, mes) AS anterior FROM mensal) SELECT category, mes, ROUND(100.0 * (anterior - fat) / anterior, 2) AS queda_pct FROM comparado WHERE anterior IS NOT NULL AND 100.0 * (anterior - fat) / anterior >= 50`, 'Sem PARTITION BY o primeiro mês de uma categoria é comparado com o último mês da anterior. A janela deve reiniciar a cada categoria.'],
          [`WITH mensal AS (SELECT p.category, TO_CHAR(s.sale_date, 'YYYY-MM') AS mes, SUM(s.total) AS fat FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category, TO_CHAR(s.sale_date, 'YYYY-MM')), comparado AS (SELECT category, mes, fat, LAG(fat) OVER (PARTITION BY category ORDER BY mes) AS anterior FROM mensal) SELECT category, mes, ROUND(100.0 * (anterior - fat) / anterior, 2) AS queda_pct FROM comparado WHERE anterior IS NOT NULL AND 100.0 * (anterior - fat) / anterior >= 40`, 'O corte está em 40%, e quedas entre 40% e 50% entram indevidamente. O pedido é de 50% ou mais.'],
        ],
      }),
    ],
    'sql-window-functions-m5': [
      sq({
        p: 'A liderança mudou de mãos? Para cada mês no formato YYYY-MM (mes), mostre o store_id da loja de maior faturamento (lider) e o store_id da líder do mês anterior (lider_anterior, NULL no primeiro mês).',
        cols: ['mes', 'lider', 'lider_anterior'],
        sol: `WITH fat AS (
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
FROM lideres`,
        sk: ['sql.window-rank', 'sql.lag-lead', 'sql.cte-chain'],
        h: [
          'Há dois passos: descobrir a líder de cada mês e só depois comparar com a líder do mês anterior.',
          'Numere as lojas por faturamento dentro de cada mês e fique apenas com a posição 1; essa tabela terá uma linha por mês.',
          'Sobre essa tabela de líderes, LAG(lider) OVER (ORDER BY mes) traz a líder do mês anterior.',
        ],
        why: 'Encadear dois níveis de janela exige CTEs: o primeiro nível (ROW_NUMBER por mês) reduz o dado a uma linha por mês, e só então o LAG compara meses consecutivos. Fazer os dois no mesmo SELECT misturaria as lojas de todos os meses.',
        err: [
          [`WITH fat AS (SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, store_id, SUM(total) AS faturamento FROM sales GROUP BY TO_CHAR(sale_date, 'YYYY-MM'), store_id), ranking AS (SELECT mes, store_id, ROW_NUMBER() OVER (PARTITION BY mes ORDER BY faturamento DESC) AS pos FROM fat), lideres AS (SELECT mes, store_id AS lider FROM ranking WHERE pos = 1) SELECT mes, lider, LEAD(lider) OVER (ORDER BY mes) AS lider_anterior FROM lideres`, 'LEAD traz o líder do mês seguinte. Para o mês anterior, use LAG.'],
          [`WITH fat AS (SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, store_id, SUM(total) AS faturamento FROM sales GROUP BY TO_CHAR(sale_date, 'YYYY-MM'), store_id), ranking AS (SELECT mes, store_id, ROW_NUMBER() OVER (PARTITION BY mes ORDER BY faturamento ASC) AS pos FROM fat), lideres AS (SELECT mes, store_id AS lider FROM ranking WHERE pos = 1) SELECT mes, lider, LAG(lider) OVER (ORDER BY mes) AS lider_anterior FROM lideres`, 'Ordenar em ordem crescente elege a loja de MENOR faturamento. O líder é o de maior faturamento.'],
        ],
      }),
    ],
    'sql-window-functions-m6': [
      sq({
        p: 'Para cada mês no formato YYYY-MM (mes), mostre o faturamento (faturamento) e a média mensal do semestre inteiro (media_semestre), que deve ser o mesmo número em todas as linhas, arredondada a 2 casas.',
        cols: ['mes', 'faturamento', 'media_semestre'],
        sol: `WITH mensal AS (
  SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento
  FROM sales
  GROUP BY TO_CHAR(sale_date, 'YYYY-MM')
)
SELECT mes, faturamento, ROUND(AVG(faturamento) OVER (), 2) AS media_semestre
FROM mensal`,
        sk: ['sql.window-agg', 'sql.window-frame', 'sql.debug'],
        h: [
          'Uma janela com ORDER BY ganha, por padrão, uma moldura que vai do início até a linha atual.',
          'Para uma média do conjunto inteiro, a janela não pode ter ORDER BY: OVER () olha todas as linhas.',
          'Escreva AVG(faturamento) OVER () e arredonde o resultado a 2 casas.',
        ],
        why: 'Com ORDER BY na janela, a moldura padrão acumula até a linha atual e a "média" passa a ser uma média móvel crescente. Para uma constante, o OVER fica vazio e a média considera todas as linhas.',
        err: [
          [`WITH mensal AS (SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY TO_CHAR(sale_date, 'YYYY-MM')) SELECT mes, faturamento, ROUND(AVG(faturamento) OVER (ORDER BY mes), 2) AS media_semestre FROM mensal`, 'Com ORDER BY na janela a média é acumulada: janeiro vê só janeiro, fevereiro vê os dois primeiros meses e assim por diante. Para a média do semestre use OVER ().'],
        ],
      }),
    ],
  },

  missions: {
    'sql-window-functions': [
      {
        title: 'O Grande Observatório',
        briefing: 'O Observatório reuniu todas as lentes: rankings, acumulados, molduras e saltos no tempo. Agora o conselho exige respostas que combinam várias delas e a escolha da lente certa para cada pergunta.',
        difficulty: 'hard',
        exercises: [
          sq({
            p: 'Para cada nível de cliente (tier), mostre os 2 clientes que mais gastaram: tier, customer_id, gasto e posicao (1 = quem mais gastou no nível). Considere apenas clientes que compraram.',
            cols: ['tier', 'customer_id', 'gasto', 'posicao'],
            sol: `SELECT tier, customer_id, gasto, posicao
FROM (
  SELECT c.tier, c.customer_id, SUM(s.total) AS gasto,
         RANK() OVER (PARTITION BY c.tier ORDER BY SUM(s.total) DESC) AS posicao
  FROM customers c
  JOIN sales s ON s.customer_id = c.customer_id
  GROUP BY c.tier, c.customer_id
) t
WHERE posicao <= 2`,
            sk: ['sql.window-rank', 'sql.top-n-group', 'sql.window-partition'],
            h: [
              'Primeiro o gasto por cliente (GROUP BY); depois o ranking entre os clientes de cada nível.',
              'Uma window function pode usar um agregado na sua ordenação: RANK() OVER (PARTITION BY tier ORDER BY SUM(...) DESC) na mesma consulta do GROUP BY.',
              'O filtro pela posição não pode ficar no WHERE da mesma consulta; embrulhe tudo numa subquery e filtre posicao <= 2.',
            ],
            why: 'O GROUP BY roda antes da window function, por isso SUM(s.total) já está disponível dentro do OVER. A posição reinicia em cada nível e o filtro é aplicado na consulta de fora.',
            err: [
              [`SELECT tier, customer_id, gasto, posicao FROM (SELECT c.tier, c.customer_id, SUM(s.total) AS gasto, RANK() OVER (ORDER BY SUM(s.total) DESC) AS posicao FROM customers c JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.tier, c.customer_id) t WHERE posicao <= 2`, 'Sem PARTITION BY tier o ranking é único para o reino e o filtro devolve só 2 clientes no total. O ranking deve reiniciar em cada nível.'],
              [`SELECT tier, customer_id, gasto, posicao FROM (SELECT c.tier, c.customer_id, SUM(s.total) AS gasto, RANK() OVER (PARTITION BY c.tier ORDER BY SUM(s.total) ASC) AS posicao FROM customers c JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.tier, c.customer_id) t WHERE posicao <= 2`, 'Em ordem crescente, a posição 1 é de quem menos gastou. O pódio exige ordem decrescente.'],
            ],
          }),
          sq({
            p: 'Para cada venda, mostre sale_id, seller_id, total e a distância para a melhor venda do mesmo vendedor (dif_do_melhor = maior total do vendedor - total da venda).',
            cols: ['sale_id', 'seller_id', 'total', 'dif_do_melhor'],
            sol: `SELECT sale_id, seller_id, total,
       MAX(total) OVER (PARTITION BY seller_id) - total AS dif_do_melhor
FROM sales`,
            sk: ['sql.window-agg', 'sql.window-partition'],
            h: [
              'A referência de cada linha é a maior venda do próprio vendedor, repetida em todas as suas vendas.',
              'MAX com OVER traz o máximo sem agrupar as linhas.',
              'Particione por vendedor e subtraia o total da linha atual do máximo.',
            ],
            why: 'MAX(total) OVER (PARTITION BY seller_id) acrescenta o recorde do vendedor a cada uma de suas linhas. Quem tem a melhor venda recebe 0, e as demais mostram a distância até o recorde.',
            err: [
              [`SELECT sale_id, seller_id, total, MAX(total) OVER () - total AS dif_do_melhor FROM sales`, 'Sem PARTITION BY a referência é a maior venda do reino. Cada vendedor deve ser comparado com a sua melhor venda.'],
              [`SELECT sale_id, seller_id, total, MAX(total) OVER (PARTITION BY store_id) - total AS dif_do_melhor FROM sales`, 'A janela agrupa por loja, não por vendedor. Dois vendedores da mesma loja não compartilham a mesma referência.'],
            ],
          }),
          sq({
            p: 'Para suavizar o desempenho de cada vendedor, mostre para cada venda sale_id e a média dos totais das 3 últimas vendas dele, incluindo a atual (media_3, arredondada a 2 casas). Ordene as vendas do vendedor por sale_date e sale_id; no começo, use as vendas que existirem.',
            cols: ['sale_id', 'media_3'],
            sol: `SELECT sale_id,
       ROUND(AVG(total) OVER (
         PARTITION BY seller_id
         ORDER BY sale_date, sale_id
         ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
       ), 2) AS media_3
FROM sales`,
            sk: ['sql.moving-average', 'sql.window-frame'],
            h: [
              'A janela recomeça em cada vendedor e olha apenas para trás: duas vendas anteriores e a atual.',
              'Use PARTITION BY seller_id, ordene por sale_date e sale_id e declare a moldura explicitamente com ROWS.',
              'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW cobre as 3 últimas linhas e encolhe sozinha no início de cada partição.',
            ],
            why: 'Uma moldura de ROWS conta linhas físicas, e é por isso que no começo de cada vendedor ela simplesmente tem menos linhas para a média. Sem a moldura explícita, o padrão (início até a linha atual) devolveria uma média acumulada.',
            err: [
              [`SELECT sale_id, ROUND(AVG(total) OVER (PARTITION BY seller_id ORDER BY sale_date, sale_id), 2) AS media_3 FROM sales`, 'Sem a moldura explícita, a média é acumulada desde a primeira venda do vendedor. Delimite as 3 últimas linhas.'],
              [`SELECT sale_id, ROUND(AVG(total) OVER (PARTITION BY seller_id ORDER BY sale_date, sale_id ROWS BETWEEN 1 PRECEDING AND CURRENT ROW), 2) AS media_3 FROM sales`, 'Essa moldura olha só 1 venda para trás, ou seja, 2 vendas no total. Para 3, são 2 anteriores mais a atual.'],
            ],
          }),
          ch({
            p: 'O time precisa listar a venda mais recente de cada cliente, uma linha por cliente. O cliente 12 fez duas compras no mesmo dia (13/06/2026). Qual abordagem garante exatamente uma linha por cliente nesse caso?',
            opts: [
              'ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date DESC, sale_id DESC), mantendo a linha com número 1.',
              'Juntar sales com uma subquery que devolve MAX(sale_date) por cliente, ligando pelo cliente e pela data.',
              'RANK() OVER (PARTITION BY customer_id ORDER BY sale_date DESC), mantendo a posição 1.',
              'ORDER BY sale_date DESC LIMIT 1.',
            ],
            ok: 0,
            sk: ['sql.window-rank', 'sql.ties', 'sql.dedup'],
            h: [
              'Pense no que cada abordagem faz quando duas vendas do mesmo cliente têm exatamente a mesma data.',
              'MAX(sale_date) e RANK tratam as duas vendas do mesmo dia como empatadas, e ambas passam no filtro.',
              'Só ROW_NUMBER com um desempate determinístico (sale_id) devolve exatamente uma linha por cliente.',
            ],
            why: 'A junção com MAX(sale_date) e o RANK devolvem as duas compras do cliente 12 porque elas têm a mesma data. ROW_NUMBER nunca empata, e o desempate por sale_id torna a escolha determinística. LIMIT 1 devolveria uma única linha para todos os clientes juntos.',
            err: [
              [1, 'A subquery com MAX(sale_date) devolve as duas compras do cliente 12, porque as duas têm a data mais recente.'],
              [2, 'RANK dá a posição 1 às duas compras empatadas do cliente 12, e as duas passam no filtro.'],
              [3, 'LIMIT 1 devolve uma única linha para o resultado inteiro, e não uma por cliente.'],
            ],
          }),
          sq({
            p: 'Em que mês o faturamento caiu dois meses seguidos? Mostre o mes (YYYY-MM) em que o faturamento foi menor que o do mês anterior, que por sua vez já era menor que o do mês antes dele.',
            cols: ['mes'],
            sol: `WITH mensal AS (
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
WHERE fat < m1 AND m1 < m2`,
            sk: ['sql.lag-lead', 'sql.growth'],
            h: [
              'Duas quedas seguidas envolvem três meses: o atual e os dois anteriores.',
              'LAG aceita um segundo argumento com o deslocamento. LAG(x, 2) olha dois meses atrás.',
              'Filtre numa consulta de fora (as window functions não ficam no WHERE) com atual < anterior e anterior < antes_do_anterior.',
            ],
            why: 'Dois LAG com deslocamentos diferentes colocam três meses na mesma linha, e uma cadeia de desigualdades expressa "caiu duas vezes seguidas". Comparar só com o mês anterior encontraria quedas isoladas, não sequências.',
            err: [
              [`WITH mensal AS (SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, SUM(total) AS fat FROM sales GROUP BY TO_CHAR(sale_date, 'YYYY-MM')), vizinhos AS (SELECT mes, fat, LAG(fat, 1) OVER (ORDER BY mes) AS m1 FROM mensal) SELECT mes FROM vizinhos WHERE fat < m1`, 'Comparar só com o mês anterior mostra todos os meses de queda, inclusive os de queda isolada. A pergunta exige duas quedas seguidas.'],
            ],
          }),
          sq({
            p: 'Quantos clientes novos chegaram a cada mês e quantos já existiam acumulados? Considere "novo" o cliente no mês da sua primeira compra. Mostre mes (YYYY-MM), novos e acumulados (total de clientes que já tinham comprado até o fim do mês).',
            cols: ['mes', 'novos', 'acumulados'],
            sol: `WITH primeira AS (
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
FROM por_mes`,
            sk: ['sql.window-frame', 'sql.cte-chain', 'sql.cohort'],
            h: [
              'Primeiro decida a data de entrada de cada cliente: o menor sale_date dele.',
              'Conte quantos clientes entraram em cada mês e, sobre essa contagem mensal, acumule com uma window function.',
              'SUM(novos) OVER (ORDER BY mes) soma os novos clientes de todos os meses até o atual, inclusive.',
            ],
            why: 'Cada cliente é contado uma única vez, no mês da primeira compra, e o acumulado é uma soma corrente sobre essa série. Contar clientes distintos por mês de compra repetiria quem compra em vários meses.',
            err: [
              [`SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, COUNT(DISTINCT customer_id) AS novos, SUM(COUNT(DISTINCT customer_id)) OVER (ORDER BY TO_CHAR(sale_date, 'YYYY-MM')) AS acumulados FROM sales GROUP BY TO_CHAR(sale_date, 'YYYY-MM')`, 'Isso conta clientes ativos em cada mês e repete quem comprou em vários meses. Um cliente "novo" é contado só no mês da primeira compra.'],
            ],
          }),
          an({
            p: 'A tabela do contexto mostra o faturamento mensal de uma loja e a consulta abaixo calcula uma soma em janela. Qual valor aparece na linha de 2026-03?',
            ctx: {
              table: { caption: 'faturamento_loja', columns: ['mes', 'faturamento'], rows: [['2026-01', 100], ['2026-02', 80], ['2026-03', 120], ['2026-04', 90], ['2026-05', 110]] },
              code: { language: 'sql', source: 'SELECT mes,\n       SUM(faturamento) OVER (\n         ORDER BY mes\n         ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING\n       ) AS janela\nFROM faturamento_loja' },
            },
            ans: [290],
            sk: ['sql.window-frame', 'sql.interpretation'],
            h: [
              'A moldura tem três linhas físicas: uma antes, a atual e uma depois, na ordem dos meses.',
              'Para 2026-03, a linha anterior é 2026-02 e a seguinte é 2026-04.',
              'Some os três valores da moldura: 80 + 120 + 90.',
            ],
            why: '1 PRECEDING AND 1 FOLLOWING forma uma janela centrada de até 3 linhas. Em março ela cobre fevereiro (80), março (120) e abril (90), totalizando 290. Nas pontas da série a janela encolhe porque não há vizinho.',
            err: [
              [200, 'Esse valor soma só fevereiro e março. A moldura também inclui a linha seguinte (abril).'],
              [310, 'Esse valor soma março, abril e maio. A moldura é centrada: uma linha antes e uma depois da atual.'],
            ],
          }),
        ],
      },
    ],
  },
}

export default ext
