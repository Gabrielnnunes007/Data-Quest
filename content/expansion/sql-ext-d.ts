import type { ContentExtra } from '../extra/apply.ts'
import { ch, code, sq } from './sql-kit.ts'

/** Sexto exercício das missões do SQL FINAL BOSS e duas missões novas. */
const ext: ContentExtra = {
  exercises: {
    'sql-final-m1': [
      sq({
        p: 'O rei quer um painel por região. Para cada region, mostre lojas (quantas lojas venderam), vendedores (quantos vendedores diferentes venderam), clientes (quantos clientes diferentes compraram), faturamento e ticket_medio (arredondado a 2 casas).',
        cols: ['region', 'lojas', 'vendedores', 'clientes', 'faturamento', 'ticket_medio'],
        sol: `SELECT st.region,
       COUNT(DISTINCT s.store_id) AS lojas,
       COUNT(DISTINCT s.seller_id) AS vendedores,
       COUNT(DISTINCT s.customer_id) AS clientes,
       SUM(s.total) AS faturamento,
       ROUND(AVG(s.total), 2) AS ticket_medio
FROM sales s
JOIN stores st ON st.store_id = s.store_id
GROUP BY st.region`,
        sk: ['sql.count-distinct', 'sql.multi-join', 'sql.business-metric'],
        h: [
          'Três colunas contam entidades (lojas, vendedores, clientes) e duas medem dinheiro. Todas partem da mesma linha de venda.',
          'Partindo de sales, só stores precisa ser juntada para trazer a região. Vendedores e clientes aparecem repetidos nas linhas, então o contador precisa ser DISTINCT.',
          'Não junte sellers ou customers: isso multiplicaria as vendas. COUNT(DISTINCT seller_id) e COUNT(DISTINCT customer_id) já resolvem direto na tabela de vendas.',
        ],
        why: 'Quando todas as entidades já estão nas linhas de venda como chaves, COUNT(DISTINCT chave) conta cada uma sem precisar de novos JOINs. Juntar as tabelas de vendedores ou clientes só traria a possibilidade de multiplicar linhas.',
        err: [
          [`SELECT st.region, COUNT(DISTINCT s.store_id) AS lojas, COUNT(DISTINCT s.seller_id) AS vendedores, COUNT(DISTINCT s.customer_id) AS clientes, SUM(s.total) AS faturamento, ROUND(AVG(s.total), 2) AS ticket_medio FROM sales s JOIN stores st ON st.store_id = s.store_id JOIN sellers se ON se.store_id = st.store_id GROUP BY st.region`, 'Juntar sellers pela loja repete cada venda uma vez por vendedor: faturamento e ticket médio saem inflados ou distorcidos. Os vendedores já estão na tabela de vendas.'],
          [`SELECT st.region, COUNT(s.store_id) AS lojas, COUNT(DISTINCT s.seller_id) AS vendedores, COUNT(DISTINCT s.customer_id) AS clientes, SUM(s.total) AS faturamento, ROUND(AVG(s.total), 2) AS ticket_medio FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region`, 'COUNT sem DISTINCT conta vendas, não lojas. Cada loja aparece em várias linhas.'],
        ],
      }),
    ],
    'sql-final-m2': [
      sq({
        p: 'Quanto vale a primeira compra de cada coorte em comparação com as recompras? Para cada coorte (mês da primeira compra do cliente, YYYY-MM), mostre coorte, receita_primeira (soma das primeiras compras, ordenando por sale_date e sale_id) e receita_recompras (soma de todas as compras seguintes dos mesmos clientes, 0 se não houve).',
        cols: ['coorte', 'receita_primeira', 'receita_recompras'],
        sol: `WITH numerada AS (
  SELECT customer_id, total,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS rn,
         MIN(sale_date) OVER (PARTITION BY customer_id) AS primeira_data
  FROM sales
)
SELECT TO_CHAR(primeira_data, 'YYYY-MM') AS coorte,
       SUM(total) FILTER (WHERE rn = 1) AS receita_primeira,
       COALESCE(SUM(total) FILTER (WHERE rn > 1), 0) AS receita_recompras
FROM numerada
GROUP BY TO_CHAR(primeira_data, 'YYYY-MM')`,
        sk: ['sql.cohort', 'sql.window-rank', 'sql.conditional-agg'],
        h: [
          'Cada compra precisa saber duas coisas sobre o cliente: se é a primeira dele e em que mês ele entrou.',
          'ROW_NUMBER por cliente identifica a primeira compra, e MIN(sale_date) OVER (PARTITION BY customer_id) dá o mês de entrada a todas as linhas do cliente.',
          'Agrupe pela coorte e use somas condicionais: rn = 1 para a primeira compra e rn > 1 para as recompras. COALESCE evita NULL quando a coorte não teve recompras.',
        ],
        why: 'A coorte é uma propriedade do cliente, replicada em todas as suas linhas por uma window function. Assim, as compras posteriores continuam atribuídas ao mês de entrada do cliente, e não ao mês em que ocorreram.',
        err: [
          [`WITH numerada AS (SELECT customer_id, total, sale_date, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS rn FROM sales) SELECT TO_CHAR(sale_date, 'YYYY-MM') AS coorte, SUM(total) FILTER (WHERE rn = 1) AS receita_primeira, COALESCE(SUM(total) FILTER (WHERE rn > 1), 0) AS receita_recompras FROM numerada GROUP BY TO_CHAR(sale_date, 'YYYY-MM')`, 'Aqui o grupo é o mês de cada compra, e não o mês da primeira compra do cliente. As recompras devem voltar para a coorte de origem.'],
        ],
      }),
    ],
    'sql-final-m3': [
      sq({
        p: 'Quantos clientes, do que mais gastou para o que menos gastou, são necessários para atingir pelo menos 50% do faturamento total? Mostre uma coluna, qtd_clientes. Considere só quem comprou.',
        cols: ['qtd_clientes'],
        sol: `WITH gasto AS (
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
WHERE acumulado - g < 0.5 * total_geral`,
        sk: ['sql.pareto', 'sql.window-frame', 'sql.cte-chain'],
        h: [
          'Ordene os clientes pelo gasto e acumule. A pergunta é quantos entram até a soma alcançar a metade.',
          'O cliente que faz o acumulado cruzar os 50% também conta, ainda que o seu acumulado passe da metade.',
          'Um cliente é necessário se o acumulado ANTES dele ainda é menor que 50% do total: acumulado - g < 0.5 * total.',
        ],
        why: 'Filtrar acumulado <= 50% deixaria de fora o cliente que cruza a linha, e ele é justamente o que completa a metade. Testar o acumulado anterior (acumulado - g) conta todos os clientes necessários, inclusive o que ultrapassa.',
        err: [
          [`WITH gasto AS (SELECT customer_id, SUM(total) AS g FROM sales GROUP BY customer_id), acum AS (SELECT g, SUM(g) OVER (ORDER BY g DESC, customer_id) AS acumulado, SUM(g) OVER () AS total_geral FROM gasto) SELECT COUNT(*) AS qtd_clientes FROM acum WHERE acumulado <= 0.5 * total_geral`, 'Com acumulado <= 50% o cliente que cruza a metade fica de fora, e a soma dos escolhidos ainda não chega a 50%. Ele também é necessário.'],
          [`WITH gasto AS (SELECT customer_id, SUM(total) AS g FROM sales GROUP BY customer_id), acum AS (SELECT g, SUM(g) OVER (ORDER BY g DESC, customer_id) AS acumulado, SUM(g) OVER () AS total_geral FROM gasto) SELECT COUNT(*) AS qtd_clientes FROM acum WHERE acumulado >= 0.5 * total_geral`, 'Essa condição conta todos os clientes que estão DEPOIS de cruzar a metade. A pergunta é quantos são necessários para chegar lá.'],
        ],
      }),
    ],
    'sql-final-m4': [
      sq({
        p: 'O rei quer premiar o melhor vendedor de cada região pelo faturamento líquido (faturamento menos os reembolsos das vendas dele). Para cada region, mostre o name do vendedor com maior líquido e o valor (liquido).',
        cols: ['region', 'name', 'liquido'],
        sol: `WITH v AS (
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
WHERE pos = 1`,
        sk: ['sql.top-n-group', 'sql.left-join', 'sql.multi-join'],
        h: [
          'Primeiro o líquido por vendedor (com as vendas devolvidas ainda contando no faturamento), depois o ranking dentro da região.',
          'O LEFT JOIN com returns mantém as vendas sem devolução. A região vem da loja onde a venda foi feita.',
          'Numere os vendedores de cada região pelo líquido, em ordem decrescente, e fique com a posição 1.',
        ],
        why: 'O líquido precisa ser calculado antes do ranking, e o ranking reinicia em cada região. Usar o faturamento bruto poderia coroar um vendedor cujas vendas foram devolvidas depois.',
        err: [
          [`WITH v AS (SELECT st.region, se.name, SUM(s.total) AS liquido FROM sales s JOIN sellers se ON se.seller_id = s.seller_id JOIN stores st ON st.store_id = s.store_id GROUP BY st.region, se.seller_id, se.name), k AS (SELECT region, name, liquido, ROW_NUMBER() OVER (PARTITION BY region ORDER BY liquido DESC) AS pos FROM v) SELECT region, name, liquido FROM k WHERE pos = 1`, 'Esse "líquido" é o faturamento bruto, pois os reembolsos não foram descontados. O prêmio é pelo líquido.'],
          [`WITH v AS (SELECT st.region, se.name, SUM(s.total) - COALESCE(SUM(r.refund), 0) AS liquido FROM sales s JOIN sellers se ON se.seller_id = s.seller_id JOIN stores st ON st.store_id = s.store_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY st.region, se.seller_id, se.name), k AS (SELECT region, name, liquido, ROW_NUMBER() OVER (PARTITION BY region ORDER BY liquido ASC) AS pos FROM v) SELECT region, name, liquido FROM k WHERE pos = 1`, 'Em ordem crescente, a posição 1 é o vendedor de MENOR líquido da região. O premiado é o de maior líquido.'],
        ],
      }),
    ],
    'sql-final-m5': [
      ch({
        p: 'O relatório final soma o faturamento por loja e chega a 72.303,40, mas a tabela de vendas soma 36.151,70. A consulta do relatório está no contexto. Qual é a causa mais provável da divergência?',
        ctx: code(`SELECT st.name, SUM(s.total) AS faturamento
FROM stores st
JOIN sellers se ON se.store_id = st.store_id
JOIN sales s ON s.store_id = st.store_id
GROUP BY st.name`),
        opts: [
          'Cada loja tem 2 vendedores, e o JOIN com sellers repete cada venda duas vezes. Remover o JOIN com sellers (ou pré-agregar) corrige o total.',
          'O GROUP BY por nome da loja agrupa lojas com o mesmo nome e soma cada venda duas vezes.',
          'SUM soma os valores nulos como se fossem iguais ao último valor válido.',
          'A coluna total tem duplicatas no cadastro de produtos.',
        ],
        ok: 0,
        sk: ['sql.fan-out', 'sql.validation', 'sql.debug'],
        h: [
          'O valor errado é exatamente o dobro do correto. Procure algo na consulta que duplique cada linha de venda.',
          'Quantas linhas de sellers existem por loja? Como o JOIN com sales só usa a loja, cada vendedor se liga a todas as vendas da loja.',
          'Um total que é múltiplo exato do correto é o sinal clássico de fan-out: o fator é o número de linhas do lado que se multiplica.',
        ],
        why: 'Com 2 vendedores por loja, cada venda aparece uma vez para cada vendedor depois dos dois JOINs, e a soma dobra. Um erro que é um múltiplo exato do valor correto é a assinatura de um JOIN que multiplica linhas, e a validação mais barata é comparar o total com SUM(total) direto na tabela de vendas.',
        err: [
          [1, 'O GROUP BY por nome não duplica vendas: ele só define em quais linhas a soma é repartida. A duplicação vem do JOIN.'],
          [2, 'SUM ignora NULL, e a coluna total é NOT NULL. O problema é o dobro exato, típico de fan-out.'],
        ],
      }),
    ],
  },

  missions: {
    'sql-final-boss': [
      {
        title: 'O Relatório do Soberano',
        briefing: 'O Soberano recebe um único relatório, e cada número dele será citado em decreto. Monte o resumo, os recortes e a prova de que tudo fecha: o que não se reconcilia não vai ao trono.',
        difficulty: 'hard',
        exercises: [
          sq({
            p: 'Monte o resumo executivo numa linha: faturamento, vendas (número de vendas), clientes (clientes diferentes que compraram), ticket_medio (2 casas) e pct_devolvidas (percentual de vendas devolvidas, de 0 a 100, 2 casas).',
            cols: ['faturamento', 'vendas', 'clientes', 'ticket_medio', 'pct_devolvidas'],
            sol: `SELECT SUM(s.total) AS faturamento,
       COUNT(*) AS vendas,
       COUNT(DISTINCT s.customer_id) AS clientes,
       ROUND(AVG(s.total), 2) AS ticket_medio,
       ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 2) AS pct_devolvidas
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id`,
            sk: ['sql.business-metric', 'sql.left-join', 'sql.count-distinct'],
            h: [
              'Todas as cinco métricas vêm das vendas, e a taxa de devolução precisa enxergar também as vendas que nunca foram devolvidas.',
              'LEFT JOIN com returns mantém todas as vendas. Cada venda tem no máximo uma devolução, então o JOIN não duplica nada.',
              'COUNT(r.return_id) conta as devolvidas e COUNT(*) conta todas as vendas; clientes distintos exigem COUNT(DISTINCT ...).',
            ],
            why: 'Um único LEFT JOIN serve às cinco métricas, porque as vendas continuam uma por linha. A taxa usa COUNT(r.return_id) no numerador, que ignora os NULLs deixados pelas vendas sem devolução.',
            err: [
              [`SELECT SUM(s.total) AS faturamento, COUNT(*) AS vendas, COUNT(DISTINCT s.customer_id) AS clientes, ROUND(AVG(s.total), 2) AS ticket_medio, ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 2) AS pct_devolvidas FROM sales s JOIN returns r ON r.sale_id = s.sale_id`, 'O INNER JOIN deixa só as vendas devolvidas: faturamento, vendas e ticket encolhem e a taxa vira 100%. Use LEFT JOIN.'],
              [`SELECT SUM(s.total) AS faturamento, COUNT(*) AS vendas, (SELECT COUNT(*) FROM customers) AS clientes, ROUND(AVG(s.total), 2) AS ticket_medio, ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 2) AS pct_devolvidas FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id`, 'clientes deve contar quem comprou, não todos os cadastrados. Há clientes que nunca compraram.'],
            ],
          }),
          sq({
            p: 'Para cada região, mostre region, faturamento, categoria_lider (a categoria de maior faturamento na região) e pct_lider (quanto a categoria líder representa do faturamento da região, de 0 a 100, 2 casas).',
            cols: ['region', 'faturamento', 'categoria_lider', 'pct_lider'],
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
SELECT region, fat_regiao AS faturamento, category AS categoria_lider,
       ROUND(100.0 * fat / fat_regiao, 2) AS pct_lider
FROM r
WHERE pos = 1`,
            sk: ['sql.cte-chain', 'sql.top-n-group', 'sql.share-of-total'],
            h: [
              'O faturamento da região e a categoria líder têm granularidades diferentes: um é por região, o outro por região e categoria.',
              'Comece pelo faturamento por região e categoria. Uma janela somando por região recupera o total da região em cada linha, sem perder o detalhe.',
              'Numere as categorias da região por faturamento decrescente e fique com a posição 1; a fatia é o valor da categoria dividido pelo total da região.',
            ],
            why: 'As duas janelas (ROW_NUMBER e SUM) usam a mesma partição por região, de modo que a categoria líder e o total da região saem na mesma linha. Assim, o relatório mostra o líder sem perder a referência do total.',
            err: [
              [`WITH rc AS (SELECT st.region, p.category, SUM(s.total) AS fat FROM sales s JOIN stores st ON st.store_id = s.store_id JOIN products p ON p.product_id = s.product_id GROUP BY st.region, p.category), r AS (SELECT region, category, fat, ROW_NUMBER() OVER (PARTITION BY region ORDER BY fat DESC) AS pos FROM rc) SELECT region, fat AS faturamento, category AS categoria_lider, 100.0 AS pct_lider FROM r WHERE pos = 1`, 'Aqui faturamento é só o da categoria líder, e a fatia ficou fixa em 100. O total da região precisa vir de uma soma por região.'],
            ],
          }),
          sq({
            p: 'Para cada mês (mes, YYYY-MM), mostre o faturamento (faturamento), a variação percentual em relação ao mês anterior (variacao_pct, 2 casas; NULL em janeiro) e o faturamento acumulado do semestre até o mês (acumulado).',
            cols: ['mes', 'faturamento', 'variacao_pct', 'acumulado'],
            sol: `WITH mensal AS (
  SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento
  FROM sales
  GROUP BY TO_CHAR(sale_date, 'YYYY-MM')
)
SELECT mes, faturamento,
       ROUND(100.0 * (faturamento - LAG(faturamento) OVER (ORDER BY mes)) / LAG(faturamento) OVER (ORDER BY mes), 2) AS variacao_pct,
       SUM(faturamento) OVER (ORDER BY mes) AS acumulado
FROM mensal`,
            sk: ['sql.lag-lead', 'sql.window-frame', 'sql.growth'],
            h: [
              'Duas window functions sobre a mesma série mensal: uma olha para trás (LAG), a outra acumula.',
              'Resuma por mês numa CTE e aplique as janelas sobre ela, sempre com ORDER BY mes.',
              'A variação é (atual - anterior) / anterior, com 100.0 na frente. O acumulado é SUM(faturamento) OVER (ORDER BY mes).',
            ],
            why: 'Primeiro se muda a granularidade (de venda para mês) e só depois se aplicam as janelas. O LAG devolve NULL no primeiro mês, que é o comportamento desejado para a variação de janeiro.',
            err: [
              [`WITH mensal AS (SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY TO_CHAR(sale_date, 'YYYY-MM')) SELECT mes, faturamento, ROUND(100.0 * (faturamento - LAG(faturamento) OVER (ORDER BY mes)) / faturamento, 2) AS variacao_pct, SUM(faturamento) OVER (ORDER BY mes) AS acumulado FROM mensal`, 'A variação foi dividida pelo mês atual. A base de uma variação é o valor anterior.'],
            ],
          }),
          sq({
            p: 'Resuma cada nível de cliente: tier, compradores (clientes diferentes que compraram), gasto_medio (faturamento do nível dividido pelos compradores, 2 casas) e pct_faturamento (percentual do faturamento do reino que vem do nível, 2 casas).',
            cols: ['tier', 'compradores', 'gasto_medio', 'pct_faturamento'],
            sol: `SELECT c.tier,
       COUNT(DISTINCT c.customer_id) AS compradores,
       ROUND(SUM(s.total) / COUNT(DISTINCT c.customer_id), 2) AS gasto_medio,
       ROUND(100.0 * SUM(s.total) / SUM(SUM(s.total)) OVER (), 2) AS pct_faturamento
FROM customers c
JOIN sales s ON s.customer_id = c.customer_id
GROUP BY c.tier`,
            sk: ['sql.share-of-total', 'sql.window-agg', 'sql.count-distinct'],
            h: [
              'O gasto médio é por cliente, e não por venda: o divisor é a quantidade de compradores do nível.',
              'O percentual de cada nível precisa do faturamento total do reino. Uma window function sobre o resultado agrupado pode fornecê-lo.',
              'SUM(SUM(s.total)) OVER () soma, depois do GROUP BY, os faturamentos de todos os níveis.',
            ],
            why: 'A janela é avaliada depois do GROUP BY, então SUM(SUM(...)) OVER () soma os grupos já agregados e entrega o total do reino em cada linha. O JOIN com customers só descarta quem nunca comprou, que não entra em nenhuma das métricas.',
            err: [
              [`SELECT c.tier, COUNT(DISTINCT c.customer_id) AS compradores, ROUND(AVG(s.total), 2) AS gasto_medio, ROUND(100.0 * SUM(s.total) / SUM(SUM(s.total)) OVER (), 2) AS pct_faturamento FROM customers c JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.tier`, 'AVG(total) é o ticket por venda, não o gasto por cliente. Divida o faturamento do nível pelo número de compradores.'],
              [`SELECT c.tier, COUNT(*) AS compradores, ROUND(SUM(s.total) / COUNT(DISTINCT c.customer_id), 2) AS gasto_medio, ROUND(100.0 * SUM(s.total) / SUM(SUM(s.total)) OVER (), 2) AS pct_faturamento FROM customers c JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.tier`, 'COUNT(*) conta vendas, não clientes. Compradores precisa de COUNT(DISTINCT).'],
            ],
          }),
          sq({
            p: 'Prove que o faturamento fecha por três caminhos. Calcule o total somando os faturamentos por loja (total_lojas), por categoria (total_categorias) e por vendedor (total_vendedores), e mostre também confere: "sim" se os três totais forem iguais e "nao" caso contrário.',
            cols: ['total_lojas', 'total_categorias', 'total_vendedores', 'confere'],
            sol: `WITH loja AS (SELECT store_id, SUM(total) AS t FROM sales GROUP BY store_id),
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
FROM tot`,
            sk: ['sql.validation', 'sql.cte-chain', 'sql.case'],
            h: [
              'Cada caminho é um agrupamento diferente do mesmo dado. Se nada se perdeu e nada duplicou, os três totais coincidem.',
              'Faça uma CTE por caminho com a soma do grupo; depois some cada CTE em uma subquery escalar.',
              'Compare os três totais num CASE que devolve "sim" quando são todos iguais e "nao" no caso contrário.',
            ],
            why: 'Somar o mesmo dado por agrupamentos diferentes e comparar os totais é uma soma de controle: se uma agregação perdeu linhas (INNER JOIN) ou duplicou (fan-out), seu total diverge dos demais.',
            err: [
              [`WITH loja AS (SELECT store_id, SUM(total) AS t FROM sales GROUP BY store_id), cat AS (SELECT p.category, SUM(s.total) AS t FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category), vend AS (SELECT se.seller_id, SUM(s.total) AS t FROM sellers se JOIN sales s ON s.store_id = se.store_id GROUP BY se.seller_id), tot AS (SELECT (SELECT SUM(t) FROM loja) AS total_lojas, (SELECT SUM(t) FROM cat) AS total_categorias, (SELECT SUM(t) FROM vend) AS total_vendedores) SELECT total_lojas, total_categorias, total_vendedores, CASE WHEN total_lojas = total_categorias AND total_categorias = total_vendedores THEN 'sim' ELSE 'nao' END AS confere FROM tot`, 'Ligar vendedores às vendas pela loja (e não pelo seller_id) soma cada venda de cada loja para os dois vendedores: o total por vendedor dobra e a conferência falha.'],
            ],
          }),
          ch({
            p: 'Uma consulta nova do relatório roda sem erro e devolve números plausíveis, mas mexeu num JOIN. Qual verificação detecta, de forma barata e geral, que ela passou a perder ou a duplicar linhas?',
            opts: [
              'Comparar o número de linhas e a soma de controle (por exemplo SUM(total)) do resultado com os valores da tabela de origem, antes e depois da mudança.',
              'Conferir se a consulta executou sem mensagem de erro.',
              'Olhar apenas as 10 primeiras linhas do resultado e ver se parecem razoáveis.',
              'Adicionar DISTINCT ao SELECT para garantir que não haja duplicatas.',
            ],
            ok: 0,
            sk: ['sql.validation', 'sql.debug'],
            h: [
              'Um JOIN que perde ou duplica linhas não gera erro: ele devolve um resultado "limpo" e errado.',
              'Você precisa de um número de referência que não depende do JOIN: o total e a contagem na tabela original.',
              'Compare contagem e soma antes e depois. Se mudaram sem motivo, o JOIN mudou o universo.',
            ],
            why: 'JOINs que perdem ou multiplicam linhas não produzem erro. Só uma soma de controle contra a fonte revela a diferença. DISTINCT esconderia duplicatas legítimas e inventadas sem corrigir a causa, e olhar as primeiras linhas não percebe um problema que está espalhado pelas demais.',
            err: [
              [1, 'Um JOIN que duplica ou perde linhas roda sem erro. A ausência de mensagem não prova que o resultado está certo.'],
              [3, 'DISTINCT remove também linhas legítimas iguais, e não recupera as linhas perdidas. Ele esconde o sintoma sem tratar a causa.'],
            ],
          }),
        ],
      },
      {
        title: 'O Julgamento do Soberano',
        briefing: 'No salão do trono, cada pergunta é uma armadilha com cara de pergunta simples: retenção medida pelo mês certo, queda disfarçada em média, sequências escondidas. O Soberano só aceita respostas que sobrevivem ao interrogatório.',
        difficulty: 'hard',
        exercises: [
          sq({
            p: 'Para cada coorte (mês da primeira compra, YYYY-MM), mostre coorte, clientes, voltaram (quantos compraram no mês imediatamente seguinte ao da primeira compra) e pct_voltaram (percentual, 2 casas).',
            cols: ['coorte', 'clientes', 'voltaram', 'pct_voltaram'],
            sol: `WITH primeira AS (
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
GROUP BY coorte`,
            sk: ['sql.cohort', 'sql.exists', 'sql.date-trunc'],
            h: [
              'A coorte é o mês da primeira compra; o retorno só vale no mês exatamente seguinte, não em qualquer mês depois.',
              'Marque cada cliente com um EXISTS: há alguma compra dele no mês coorte + 1 mês?',
              'Compare o mês truncado de cada compra com (coorte + INTERVAL \'1 month\'), numa CTE; depois agrupe por coorte e conte os que voltaram.',
            ],
            why: 'EXISTS transforma a pergunta "voltou no mês seguinte?" em um indicador por cliente, e a igualdade entre meses truncados garante o mês imediatamente seguinte. Retenção de curto prazo é mais exigente do que "voltou alguma vez".',
            err: [
              [`WITH primeira AS (SELECT customer_id, DATE_TRUNC('month', MIN(sale_date))::date AS coorte FROM sales GROUP BY customer_id), flag AS (SELECT p.customer_id, p.coorte, EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = p.customer_id AND DATE_TRUNC('month', s.sale_date)::date > p.coorte) AS voltou FROM primeira p) SELECT TO_CHAR(coorte, 'YYYY-MM') AS coorte, COUNT(*) AS clientes, COUNT(*) FILTER (WHERE voltou) AS voltaram, ROUND(100.0 * COUNT(*) FILTER (WHERE voltou) / COUNT(*), 2) AS pct_voltaram FROM flag GROUP BY coorte`, 'Esse teste aceita qualquer mês posterior. A pergunta é sobre o mês imediatamente seguinte.'],
              [`WITH primeira AS (SELECT customer_id, DATE_TRUNC('month', MIN(sale_date))::date AS coorte FROM sales GROUP BY customer_id), flag AS (SELECT p.customer_id, p.coorte, EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = p.customer_id AND DATE_TRUNC('month', s.sale_date)::date >= p.coorte) AS voltou FROM primeira p) SELECT TO_CHAR(coorte, 'YYYY-MM') AS coorte, COUNT(*) AS clientes, COUNT(*) FILTER (WHERE voltou) AS voltaram, ROUND(100.0 * COUNT(*) FILTER (WHERE voltou) / COUNT(*), 2) AS pct_voltaram FROM flag GROUP BY coorte`, 'Com >= o próprio mês da primeira compra conta como "retorno", e todos os clientes passam no teste (100%).'],
            ],
          }),
          sq({
            p: 'Considere cliente "de alto valor" no trimestre aquele que gastou 1500 ou mais. Liste customer_id, gasto_t1 e gasto_t2 (1º trimestre: janeiro a março de 2026; 2º: abril a junho de 2026) dos clientes que eram de alto valor no 1º trimestre e deixaram de ser no 2º. Quem não comprou no 2º trimestre gastou 0.',
            cols: ['customer_id', 'gasto_t1', 'gasto_t2'],
            sol: `WITH g AS (
  SELECT customer_id,
         COALESCE(SUM(total) FILTER (WHERE sale_date < '2026-04-01'), 0) AS gasto_t1,
         COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-04-01'), 0) AS gasto_t2
  FROM sales
  GROUP BY customer_id
)
SELECT customer_id, gasto_t1, gasto_t2
FROM g
WHERE gasto_t1 >= 1500 AND gasto_t2 < 1500`,
            sk: ['sql.conditional-agg', 'sql.business-metric', 'sql.coalesce'],
            h: [
              'Cada cliente precisa de duas colunas, uma por trimestre, antes de a regra de "alto valor" ser aplicada.',
              'Somas condicionais por data fazem o trabalho; COALESCE troca o NULL de um trimestre sem compras por 0.',
              'A mudança de segmento é uma condição em duas colunas: alto valor no T1 (>= 1500) e não alto valor no T2 (< 1500).',
            ],
            why: 'A regra de segmento é aplicada nos dois trimestres e a lista é a diferença entre os dois: quem estava acima do corte e caiu abaixo dele. Comparar apenas t2 < t1 listaria também quem teve uma pequena queda sem mudar de segmento.',
            err: [
              [`WITH g AS (SELECT customer_id, COALESCE(SUM(total) FILTER (WHERE sale_date < '2026-04-01'), 0) AS gasto_t1, COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-04-01'), 0) AS gasto_t2 FROM sales GROUP BY customer_id) SELECT customer_id, gasto_t1, gasto_t2 FROM g WHERE gasto_t1 >= 1000 AND gasto_t2 < 1500`, 'O corte do T1 está em 1000. Clientes com gasto entre 1000 e 1500 no T1 nunca foram de alto valor, então não deixaram de ser.'],
              [`WITH g AS (SELECT customer_id, COALESCE(SUM(total) FILTER (WHERE sale_date < '2026-04-01'), 0) AS gasto_t1, COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-04-01'), 0) AS gasto_t2 FROM sales GROUP BY customer_id) SELECT customer_id, gasto_t1, gasto_t2 FROM g WHERE gasto_t1 >= 1500 AND gasto_t2 < 2500`, 'O corte do T2 está em 2500. Quem fechou o T2 entre 1500 e 2500 ainda é de alto valor e não mudou de segmento.'],
            ],
          }),
          sq({
            p: 'Em cada região, qual produto lidera o faturamento e por quanto ele supera o segundo colocado? Mostre region, product_id do líder e vantagem (faturamento do líder menos o do segundo da região).',
            cols: ['region', 'product_id', 'vantagem'],
            sol: `WITH f AS (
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
WHERE pos = 1`,
            sk: ['sql.window-rank', 'sql.lag-lead', 'sql.top-n-group'],
            h: [
              'Cada região precisa de uma lista ordenada de produtos, em que o primeiro é o líder e o segundo é a referência da vantagem.',
              'ROW_NUMBER marca o líder e LEAD, com a mesma partição e a mesma ordem, traz o faturamento do próximo colocado.',
              'Calcule as duas janelas juntas numa CTE; só depois filtre pos = 1 e subtraia o faturamento do segundo.',
            ],
            why: 'Se o filtro pos = 1 fosse aplicado antes do LEAD, o segundo colocado já teria sumido. Por isso as duas janelas são calculadas na mesma etapa, e o filtro vem depois, na consulta de fora.',
            err: [
              [`WITH f AS (SELECT st.region, s.product_id, SUM(s.total) AS fat FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region, s.product_id), r AS (SELECT region, product_id, fat, ROW_NUMBER() OVER (PARTITION BY region ORDER BY fat DESC, product_id) AS pos, LAG(fat) OVER (PARTITION BY region ORDER BY fat DESC, product_id) AS fat_segundo FROM f) SELECT region, product_id, fat - fat_segundo AS vantagem FROM r WHERE pos = 1`, 'LAG olha para a linha anterior, e o líder não tem anterior (NULL). O segundo colocado é a linha seguinte: use LEAD.'],
              [`WITH f AS (SELECT st.region, s.product_id, SUM(s.total) AS fat FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region, s.product_id), r AS (SELECT region, product_id, fat, ROW_NUMBER() OVER (PARTITION BY region ORDER BY fat DESC, product_id) AS pos FROM f) SELECT region, product_id, fat AS vantagem FROM r WHERE pos = 1`, 'Esse valor é o faturamento do líder, e não a diferença para o segundo colocado.'],
            ],
          }),
          sq({
            p: 'O auditor procura vendas suspeitas: aquelas cujo total é pelo menos 2,5 vezes a média das vendas da própria categoria do produto. Liste sale_id, category, total e razao (total dividido pela média da categoria, 2 casas).',
            cols: ['sale_id', 'category', 'total', 'razao'],
            sol: `SELECT sale_id, category, total, ROUND(total / media, 2) AS razao
FROM (
  SELECT s.sale_id, p.category, s.total,
         AVG(s.total) OVER (PARTITION BY p.category) AS media
  FROM sales s
  JOIN products p ON p.product_id = s.product_id
) t
WHERE total >= 2.5 * media`,
            sk: ['sql.window-agg', 'sql.window-partition', 'sql.interpretation'],
            h: [
              'A referência de cada venda é a média da sua categoria, repetida em todas as linhas da categoria.',
              'AVG com OVER (PARTITION BY categoria) traz essa média sem colapsar as vendas. Como window functions não ficam no WHERE, a comparação vai numa consulta de fora.',
              'A condição é total >= 2.5 * media, e a razão é total / media.',
            ],
            why: 'A janela anexa a média da categoria a cada venda, e a comparação com 2,5 vezes essa média expõe as vendas atípicas para a sua própria categoria. Compará-las com a média do reino marcaria como suspeita toda venda de uma categoria cara.',
            err: [
              [`SELECT sale_id, category, total, ROUND(total / media, 2) AS razao FROM (SELECT s.sale_id, p.category, s.total, AVG(s.total) OVER () AS media FROM sales s JOIN products p ON p.product_id = s.product_id) t WHERE total >= 2.5 * media`, 'A média usada é a do reino inteiro. Cada venda deve ser comparada com a média da própria categoria.'],
              [`SELECT sale_id, category, total, ROUND(total / media, 2) AS razao FROM (SELECT s.sale_id, p.category, s.total, AVG(s.total) OVER (PARTITION BY p.category) AS media FROM sales s JOIN products p ON p.product_id = s.product_id) t WHERE total >= 3 * media`, 'O corte de 3 vezes deixa de fora vendas que ficaram entre 2,5 e 3 vezes a média da categoria.'],
            ],
          }),
          sq({
            p: 'O reino vende mais nos fins de semana? Para cada loja, mostre store_id e o percentual do faturamento que veio de sábados e domingos (pct_fim_de_semana, de 0 a 100, arredondado a 2 casas).',
            cols: ['store_id', 'pct_fim_de_semana'],
            sol: `SELECT store_id,
       ROUND(100.0 * SUM(total) FILTER (WHERE EXTRACT(DOW FROM sale_date) IN (0, 6)) / SUM(total), 2) AS pct_fim_de_semana
FROM sales
GROUP BY store_id`,
            sk: ['sql.conditional-agg', 'sql.dates', 'sql.share-of-total'],
            h: [
              'A pergunta é sobre faturamento (dinheiro), não sobre o número de vendas de sábado e domingo.',
              'No PostgreSQL, EXTRACT(DOW FROM data) devolve 0 para domingo e 6 para sábado.',
              'Divida a soma condicional (só fim de semana) pela soma total da loja, com 100.0 na frente.',
            ],
            why: 'Uma soma condicional e uma soma total no mesmo GROUP BY entregam numerador e denominador na mesma passada. A medida em dinheiro e a medida em quantidade de vendas podem contar histórias diferentes.',
            err: [
              [`SELECT store_id, ROUND(100.0 * COUNT(*) FILTER (WHERE EXTRACT(DOW FROM sale_date) IN (0, 6)) / COUNT(*), 2) AS pct_fim_de_semana FROM sales GROUP BY store_id`, 'Esse percentual conta vendas, não faturamento. Some o total das vendas de fim de semana.'],
              [`SELECT store_id, ROUND(100.0 * SUM(total) FILTER (WHERE EXTRACT(DOW FROM sale_date) = 0) / SUM(total), 2) AS pct_fim_de_semana FROM sales GROUP BY store_id`, 'DOW = 0 é só o domingo. O sábado (6) também é fim de semana.'],
            ],
          }),
          sq({
            p: 'Quais clientes compraram em pelo menos 3 meses consecutivos do semestre? Liste cada customer_id uma única vez. Meses são consecutivos quando seguem um ao outro no calendário, sem lacuna.',
            cols: ['customer_id'],
            sol: `WITH meses AS (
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
WHERE idx - idx_2_atras = 2`,
            sk: ['sql.lag-lead', 'sql.dates', 'sql.dedup'],
            h: [
              'Um cliente pode comprar várias vezes no mesmo mês; antes de olhar para sequências, reduza cada cliente a um registro por mês.',
              'Transforme o mês num número inteiro corrido (ano * 12 + mês) para que meses consecutivos difiram em exatamente 1.',
              'LAG(idx, 2) por cliente traz o mês de duas linhas atrás. Se a diferença for exatamente 2, os três meses são consecutivos.',
            ],
            why: 'O índice de mês corrido transforma "consecutivos" em aritmética simples. Com um registro por cliente e mês, a linha dois passos atrás só está a distância 2 se os três meses forem seguidos, e uma lacuna daria uma distância maior.',
            err: [
              [`WITH meses AS (SELECT DISTINCT customer_id, (EXTRACT(YEAR FROM sale_date) * 12 + EXTRACT(MONTH FROM sale_date))::int AS idx FROM sales), com_lag AS (SELECT customer_id, idx, LAG(idx, 2) OVER (PARTITION BY customer_id ORDER BY idx) AS idx_2_atras FROM meses) SELECT DISTINCT customer_id FROM com_lag WHERE idx - idx_2_atras >= 2`, 'Com >= 2 entram clientes que compraram em 3 meses com lacunas (por exemplo janeiro, fevereiro e abril). Consecutivo exige diferença exatamente 2.'],
              [`WITH meses AS (SELECT customer_id, (EXTRACT(YEAR FROM sale_date) * 12 + EXTRACT(MONTH FROM sale_date))::int AS idx FROM sales), com_lag AS (SELECT customer_id, idx, LAG(idx, 2) OVER (PARTITION BY customer_id ORDER BY idx) AS idx_2_atras FROM meses) SELECT DISTINCT customer_id FROM com_lag WHERE idx - idx_2_atras = 2`, 'Sem reduzir a um registro por cliente e mês, várias compras no mesmo mês ocupam linhas diferentes e deslocam o LAG. Use SELECT DISTINCT antes de olhar para trás.'],
            ],
          }),
        ],
      },
    ],
  },
}

export default ext
