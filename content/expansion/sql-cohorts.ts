import type { NewStage } from './helpers.ts'
import { an, ch, code, sq, tbl } from './sql-kit.ts'

/** First purchase of each buyer, with the cohort month as text ('AAAA-MM'). */
const PRIM = `primeira AS (
  SELECT customer_id,
         MIN(sale_date) AS primeira_data,
         to_char(MIN(sale_date), 'YYYY-MM') AS coorte
  FROM sales
  GROUP BY customer_id
)`
/** Months elapsed between the first purchase and a sale (calendar months, not 30-day blocks). */
const IDX = `(EXTRACT(YEAR FROM s.sale_date) - EXTRACT(YEAR FROM p.primeira_data)) * 12 + EXTRACT(MONTH FROM s.sale_date) - EXTRACT(MONTH FROM p.primeira_data)`
/** Distinct buyers active in each cohort and month index. */
const ATIVOS = `${PRIM},
ativos AS (
  SELECT p.coorte, ${IDX} AS mes_indice, COUNT(DISTINCT s.customer_id) AS clientes
  FROM sales s
  JOIN primeira p ON p.customer_id = s.customer_id
  GROUP BY p.coorte, ${IDX}
)`

const stage: NewStage = {
  id: 'sql-cohorts',
  name: 'COORTES E RETENÇÃO',
  subtitle: 'O Observatório das Gerações',
  description: 'Agrupe clientes pelo mês da primeira compra, acompanhe quantos voltam mês a mês, meça recorrência e intervalos entre compras e trabalhe com janelas de datas.',
  narrative: 'No Observatório, os astrônomos não observam estrelas isoladas: seguem gerações inteiras desde o nascimento. Cada coorte de clientes tem uma curva de vida, e quem sabe lê-la descobre quem permanece, quem se afasta e quando agir.',
  artKey: 'observatory',
  published: true,
  xpReward: 150,
  coinReward: 55,
  missions: [
    {
      title: 'A Primeira Compra',
      briefing: 'Toda coorte nasce de um instante: a primeira compra de cada cliente. Os astrônomos começam por encontrá-la, com a data, com os detalhes e com o tempo que o cliente levou para chegar.',
      difficulty: 'hard',
      exercises: [
        sq({
          p: 'Para cada cliente que já comprou, mostre customer_id e a data da primeira compra (primeira_compra), em ordem de data e, em caso de empate, de customer_id.',
          cols: ['customer_id', 'primeira_compra'],
          ordered: true,
          sol: `SELECT customer_id, MIN(sale_date) AS primeira_compra
FROM sales
GROUP BY customer_id
ORDER BY primeira_compra, customer_id`,
          sk: ['sql.cohort', 'sql.aggregate', 'sql.ties'],
          h: [
            'A primeira compra de um cliente é a menor data entre as vendas dele. Que agregação devolve o menor valor de um grupo?',
            'Os clientes que nunca compraram não têm vendas e, portanto, não aparecem em sales. Basta agrupar por cliente.',
            'MIN(sale_date) com GROUP BY customer_id. Ordene pela data e depois pelo id para a ordem ser única.',
          ],
          why: 'MIN(sale_date) por cliente devolve a data do nascimento de cada um na base de vendas. Como vários clientes podem começar no mesmo dia, o customer_id fecha o desempate e deixa a ordem determinística.',
          err: [
            [`SELECT customer_id, MAX(sale_date) AS primeira_compra FROM sales GROUP BY customer_id ORDER BY primeira_compra, customer_id`, 'MAX devolve a compra mais recente. A primeira é a menor data: use MIN.'],
          ],
        }),
        sq({
          p: 'Qual foi o produto da primeira compra de cada cliente? Mostre customer_id, sale_id e product_id da primeira venda de cada comprador. Quando houver duas vendas na mesma data, considere a de menor sale_id como a primeira.',
          cols: ['customer_id', 'sale_id', 'product_id'],
          sol: `SELECT customer_id, sale_id, product_id
FROM (
  SELECT customer_id, sale_id, product_id,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS n
  FROM sales
) t
WHERE n = 1`,
          sk: ['sql.window-rank', 'sql.window-partition', 'sql.cohort'],
          h: [
            'MIN(sale_date) diz a data, mas não diz qual venda foi essa nem o produto dela. Você precisa da linha inteira da primeira venda.',
            'Numere as vendas de cada cliente em ordem cronológica e fique com a de número 1. A numeração reinicia para cada cliente.',
            'ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) numa tabela derivada, e WHERE n = 1 por fora.',
          ],
          why: 'ROW_NUMBER com o desempate por sale_id garante uma única primeira venda por cliente, mesmo que o cliente tenha comprado duas vezes no mesmo dia. Filtrar n = 1 em uma consulta externa é necessário, porque o WHERE não enxerga o resultado da janela.',
          err: [
            [`SELECT s.customer_id, s.sale_id, s.product_id FROM sales s JOIN (SELECT customer_id, MIN(sale_date) AS d FROM sales GROUP BY customer_id) m ON m.customer_id = s.customer_id`, 'Sem condição de data, o JOIN devolve todas as vendas do cliente. É preciso ligar também sale_date = m.d, e ainda tratar o empate de datas; a numeração com ROW_NUMBER resolve tudo.'],
          ],
        }),
        ch({
          p: 'O time de marketing diz: "a coorte de janeiro é formada pelos clientes cadastrados em janeiro". O analista de dados define a coorte pelo mês da primeira compra. Para medir retenção de compradores, qual definição é a mais adequada e por quê?',
          opts: [
            'A da primeira compra: retenção mede quem volta depois de comprar, e o cadastro sem compra não entra na conta',
            'A do cadastro: todo cliente cadastrado conta, comprando ou não',
            'As duas dão sempre o mesmo resultado, então tanto faz',
            'A da última compra, porque mostra o cliente já amadurecido',
          ],
          ok: 0,
          sk: ['sql.cohort', 'sql.business-metric', 'sql.interpretation'],
          h: [
            'Retenção responde "quantos continuam comprando depois do início". Qual é o início do relacionamento de compra?',
            'Um cliente cadastrado que nunca comprou não pode "voltar a comprar". Ele só pesaria no denominador.',
            'Para medir retenção de compra, a coorte nasce na primeira compra. A coorte por cadastro serve para medir ativação (quantos cadastrados chegam a comprar).',
          ],
          why: 'A coorte da primeira compra isola quem já é comprador e mede a volta. A coorte por cadastro mistura quem nunca comprou e responde outra pergunta (ativação). As duas são válidas, mas para perguntas diferentes: escolher a coorte é escolher o que se mede.',
          err: [
            [2, 'Os resultados são diferentes: neste cadastro, por exemplo, a diferença entre cadastro e primeira compra chega a mais de um ano para alguns clientes.'],
            [3, 'A última compra olha o fim do relacionamento, não o começo. Uma coorte pela última compra mistura clientes em momentos de vida diferentes.'],
          ],
        }),
        an({
          p: 'O contexto mostra a primeira compra de cinco clientes. Quantos deles pertencem à coorte de janeiro de 2026?',
          ctx: tbl('Primeira compra', ['customer_id', 'primeira_compra'], [[1, '2026-01-03'], [5, '2026-04-01'], [9, '2026-02-02'], [12, '2026-02-22'], [16, '2026-01-04']]),
          ans: [2],
          sk: ['sql.cohort', 'sql.interpretation'],
          h: [
            'A coorte de um cliente é definida pelo mês da primeira compra, e não pela data de hoje.',
            'Olhe só o mês de cada data da tabela e separe os que estão em janeiro.',
            'Os clientes 1 e 16 compraram pela primeira vez em janeiro. Quantos são?',
          ],
          why: 'Só os clientes 1 (3 de janeiro) e 16 (4 de janeiro) nasceram em janeiro. Os clientes 9 e 12 pertencem à coorte de fevereiro e o cliente 5, à de abril.',
          err: [
            [3, 'Fevereiro tem dois clientes nesta tabela (9 e 12). Eles pertencem à coorte de fevereiro, não à de janeiro.'],
          ],
        }),
        sq({
          p: 'O Observatório quer saber quanto tempo cada comprador levou entre o cadastro (joined_on) e a primeira compra. Mostre customer_id, joined_on e dias_ate_primeira (a diferença em dias), em ordem de customer_id.',
          cols: ['customer_id', 'joined_on', 'dias_ate_primeira'],
          ordered: true,
          sol: `SELECT c.customer_id, c.joined_on,
       MIN(s.sale_date) - c.joined_on AS dias_ate_primeira
FROM customers c
JOIN sales s ON s.customer_id = c.customer_id
GROUP BY c.customer_id, c.joined_on
ORDER BY c.customer_id`,
          sk: ['sql.date-math', 'sql.cohort', 'sql.inner-join'],
          h: [
            'Duas datas de tabelas diferentes: o cadastro está em customers e as vendas em sales.',
            'A subtração de duas datas devolve o número de dias entre elas. Como o cliente tem várias vendas, é preciso reduzir as vendas à primeira antes de subtrair.',
            'JOIN, GROUP BY c.customer_id, c.joined_on e MIN(s.sale_date) - c.joined_on.',
          ],
          why: 'Agrupar também por joined_on mantém a coluna disponível sem agregá-la, e a subtração entre MIN(sale_date) e joined_on dá a espera em dias. Quem nunca comprou fica fora por causa do JOIN comum.',
          err: [
            [`SELECT c.customer_id, c.joined_on, MAX(s.sale_date) - c.joined_on AS dias_ate_primeira FROM customers c JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.customer_id, c.joined_on ORDER BY c.customer_id`, 'MAX usa a última compra, não a primeira, e o intervalo cresce. A espera até a primeira compra usa MIN.'],
          ],
        }),
        sq({
          p: 'Quantos cadastrados ainda não viraram compradores? Para cada nível (tier), mostre cadastrados, compradores e pct_ativados (percentual de compradores sobre cadastrados, com 1 casa decimal).',
          cols: ['tier', 'cadastrados', 'compradores', 'pct_ativados'],
          sol: `SELECT c.tier,
       COUNT(*) AS cadastrados,
       COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)) AS compradores,
       ROUND(100.0 * COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)) / COUNT(*), 1) AS pct_ativados
FROM customers c
GROUP BY c.tier`,
          sk: ['sql.cohort', 'sql.exists', 'sql.conditional-agg'],
          h: [
            'A base da contagem é o cadastro inteiro: quem nunca comprou precisa estar no denominador.',
            'Comprador é o cliente para o qual existe ao menos uma venda. Um EXISTS correlacionado dentro de um FILTER conta esses sem duplicar clientes.',
            'COUNT(*) conta os cadastrados; COUNT(*) FILTER (WHERE EXISTS (...)) conta os compradores; o percentual usa 100.0 * ... / COUNT(*).',
          ],
          why: 'Esta é a taxa de ativação: da coorte de cadastro, quantos chegaram a comprar. O EXISTS evita contar um cliente uma vez por venda, e o FILTER põe cadastrados e compradores na mesma linha.',
          err: [
            [`SELECT c.tier, COUNT(*) AS cadastrados, COUNT(s.customer_id) AS compradores, ROUND(100.0 * COUNT(s.customer_id) / COUNT(*), 1) AS pct_ativados FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.tier`, 'O LEFT JOIN repete o cliente por venda: tanto cadastrados quanto compradores passam a contar linhas de venda. Use EXISTS (ou COUNT DISTINCT) para contar pessoas.'],
          ],
        }),
      ],
    },
    {
      title: 'Coortes por Mês',
      briefing: 'Com a primeira compra identificada, os clientes se agrupam em gerações. O Observatório conta o tamanho de cada coorte, o que ela rendeu e diferencia clientes novos de clientes que voltaram.',
      difficulty: 'hard',
      exercises: [
        sq({
          p: 'Mostre o tamanho de cada coorte mensal. Para cada mês de primeira compra, devolva coorte (no formato AAAA-MM) e clientes (quantos clientes nasceram nesse mês), em ordem de coorte.',
          cols: ['coorte', 'clientes'],
          ordered: true,
          sol: `WITH ${PRIM}
SELECT coorte, COUNT(*) AS clientes
FROM primeira
GROUP BY coorte
ORDER BY coorte`,
          sk: ['sql.cohort', 'sql.cte', 'sql.date-trunc'],
          h: [
            'Primeiro descubra o mês da primeira compra de cada cliente; depois conte quantos clientes caem em cada mês.',
            'São dois níveis de agregação: MIN por cliente e COUNT por mês. Uma CTE separa os dois níveis.',
            "Na CTE, GROUP BY customer_id com to_char(MIN(sale_date), 'YYYY-MM') AS coorte. Por fora, COUNT(*) por coorte.",
          ],
          why: 'O primeiro nível tem uma linha por cliente (granularidade de cliente); o segundo agrupa essas linhas por mês. Contar direto em sales por mês daria o número de vendas ou de clientes ativos, não o de novos.',
          err: [
            [`SELECT to_char(sale_date, 'YYYY-MM') AS coorte, COUNT(DISTINCT customer_id) AS clientes FROM sales GROUP BY 1 ORDER BY 1`, 'Isto conta os clientes ativos em cada mês, incluindo os que já tinham comprado antes. A coorte conta só os que fizeram a primeira compra naquele mês.'],
          ],
        }),
        sq({
          p: 'Quanto cada coorte rendeu até hoje? Para cada coorte (mês da primeira compra, AAAA-MM), mostre clientes, compras (número de vendas de todos os meses), receita e receita_por_cliente (com 2 casas decimais), em ordem de coorte.',
          cols: ['coorte', 'clientes', 'compras', 'receita', 'receita_por_cliente'],
          ordered: true,
          sol: `WITH ${PRIM}
SELECT p.coorte,
       COUNT(DISTINCT s.customer_id) AS clientes,
       COUNT(*) AS compras,
       SUM(s.total) AS receita,
       ROUND(SUM(s.total) / COUNT(DISTINCT s.customer_id), 2) AS receita_por_cliente
FROM sales s
JOIN primeira p ON p.customer_id = s.customer_id
GROUP BY p.coorte
ORDER BY p.coorte`,
          sk: ['sql.cohort', 'sql.count-distinct', 'sql.business-metric'],
          h: [
            'Cada venda precisa carregar a coorte do seu cliente. Que tabela intermediária liga a venda à primeira compra do cliente?',
            'Clientes e compras têm granularidades diferentes: a mesma pessoa compra várias vezes. COUNT(DISTINCT customer_id) conta pessoas e COUNT(*) conta vendas.',
            'JOIN sales com a CTE da primeira compra, GROUP BY coorte, e receita por cliente = SUM(total) / COUNT(DISTINCT customer_id).',
          ],
          why: 'O JOIN anexa a coorte a cada venda, e o GROUP BY por coorte soma tudo o que a geração comprou ao longo do tempo, não só no mês de nascimento. Dividir por clientes distintos (e não por vendas) dá a receita por cliente da coorte.',
          err: [
            [`WITH ${PRIM} SELECT p.coorte, COUNT(s.customer_id) AS clientes, COUNT(*) AS compras, SUM(s.total) AS receita, ROUND(SUM(s.total) / COUNT(s.customer_id), 2) AS receita_por_cliente FROM sales s JOIN primeira p ON p.customer_id = s.customer_id GROUP BY p.coorte ORDER BY p.coorte`, 'COUNT(s.customer_id) conta linhas de venda, não pessoas: clientes e compras saem iguais, e a receita por cliente vira receita por venda. Use COUNT(DISTINCT).'],
          ],
        }),
        sq({
          p: 'Para cada mês de 2026, quantos clientes são novos (compraram pela primeira vez nesse mês) e quantos são recorrentes (já tinham comprado em meses anteriores)? Mostre mes (AAAA-MM), novos e recorrentes, em ordem de mês. Conte cada cliente uma vez por mês.',
          cols: ['mes', 'novos', 'recorrentes'],
          ordered: true,
          sol: `WITH ${PRIM},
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
ORDER BY a.mes`,
          sk: ['sql.cohort', 'sql.conditional-agg', 'sql.cte-chain'],
          h: [
            'Um cliente é novo no mês da primeira compra e recorrente nos meses seguintes. Para classificar, compare o mês da venda com o mês de nascimento.',
            'Sem eliminar repetições, um cliente que compra cinco vezes no mês seria contado cinco vezes. Reduza antes a uma linha por cliente e mês.',
            'Uma CTE com SELECT DISTINCT customer_id, mês; depois junte com a coorte e use COUNT(*) FILTER (WHERE a.mes = p.coorte) e (WHERE a.mes > p.coorte).',
          ],
          why: 'O DISTINCT leva a granularidade para (cliente, mês), e dois FILTER classificam cada par como novo ou recorrente. Como os meses estão em texto AAAA-MM, a comparação alfabética coincide com a cronológica.',
          err: [
            [`WITH ${PRIM} SELECT to_char(s.sale_date, 'YYYY-MM') AS mes, COUNT(*) FILTER (WHERE to_char(s.sale_date, 'YYYY-MM') = p.coorte) AS novos, COUNT(*) FILTER (WHERE to_char(s.sale_date, 'YYYY-MM') > p.coorte) AS recorrentes FROM sales s JOIN primeira p ON p.customer_id = s.customer_id GROUP BY 1 ORDER BY 1`, 'Sem reduzir a (cliente, mês), cada venda é contada: um cliente novo que compra três vezes no mês aparece como três novos. Aplique DISTINCT antes de contar.'],
          ],
        }),
        sq({
          p: 'O conselho quer saber se algum nível de cliente tem coortes diferentes. Para cada tier, mostre quantos clientes nasceram em janeiro de 2026 (jan), quantos em fevereiro (fev) e quantos nos demais meses (outros), considerando o mês da primeira compra.',
          cols: ['tier', 'jan', 'fev', 'outros'],
          sol: `WITH ${PRIM}
SELECT c.tier,
       COUNT(*) FILTER (WHERE p.coorte = '2026-01') AS jan,
       COUNT(*) FILTER (WHERE p.coorte = '2026-02') AS fev,
       COUNT(*) FILTER (WHERE p.coorte NOT IN ('2026-01', '2026-02')) AS outros
FROM primeira p
JOIN customers c ON c.customer_id = p.customer_id
GROUP BY c.tier`,
          sk: ['sql.cohort', 'sql.conditional-agg', 'sql.inner-join'],
          h: [
            'O tier está em customers e a coorte vem da primeira compra de cada cliente. Primeiro descubra a coorte, depois classifique por tier.',
            'Cada coluna do resultado é uma contagem de clientes com um recorte de coorte diferente: contagens condicionais.',
            "COUNT(*) FILTER (WHERE p.coorte = '2026-01') e '2026-02', e outros com NOT IN das duas, agrupando por c.tier.",
          ],
          why: 'A tabela cruzada tier por coorte mostra se algum segmento nasceu mais tarde que os outros. As três colunas particionam os compradores, então a soma delas por nível é o número de compradores do nível.',
          err: [
            [`WITH ${PRIM} SELECT c.tier, COUNT(*) FILTER (WHERE p.coorte = '2026-01') AS jan, COUNT(*) FILTER (WHERE p.coorte = '2026-02') AS fev, COUNT(*) FILTER (WHERE p.coorte <> '2026-01') AS outros FROM primeira p JOIN customers c ON c.customer_id = p.customer_id GROUP BY c.tier`, 'A coluna outros incluiu fevereiro, que já tem coluna própria. As colunas se sobrepõem e a soma passa do total de compradores.'],
          ],
        }),
        ch({
          p: 'Um relatório mensal mostra "clientes ativos" de fevereiro = 13 e "clientes novos" de fevereiro = 4. Um gestor conclui que 9 clientes foram perdidos de janeiro para fevereiro. Qual é a leitura correta?',
          opts: [
            'A conclusão está errada: os 13 ativos são 4 novos mais 9 recorrentes que já existiam; 9 é o número de clientes que voltaram, não os perdidos',
            'A conclusão está certa: ativos menos novos é sempre o número de perdidos',
            'A conclusão está errada porque novos deveria ser maior que ativos',
            'A conclusão está certa, desde que se desconsidere a coorte de janeiro',
          ],
          ok: 0,
          sk: ['sql.cohort', 'sql.interpretation'],
          h: [
            'Ativos do mês são quem comprou no mês. Novos são os que compraram pela primeira vez. O que sobra são quem?',
            'Ativos menos novos conta quem já era cliente e voltou a comprar em fevereiro.',
            'Os perdidos seriam os clientes que compraram antes e não compraram em fevereiro: outra conta.',
          ],
          why: 'Ativos = novos + recorrentes. A diferença 13 - 4 = 9 são os recorrentes, isto é, clientes que voltaram. Os perdidos em fevereiro seriam os 12 de janeiro que não compraram de novo, o que exige comparar as duas listas de clientes.',
          err: [
            [1, 'Ativos menos novos conta quem voltou, não quem foi embora. Perdidos são clientes do mês anterior ausentes no atual.'],
          ],
        }),
        sq({
          p: 'Quanto vale um cliente novo? Para cada coorte, mostre coorte (AAAA-MM) e receita_primeiro_mes (receita das vendas feitas no mês de nascimento da coorte, somando todos os clientes dela), em ordem de coorte.',
          cols: ['coorte', 'receita_primeiro_mes'],
          ordered: true,
          sol: `WITH ${PRIM}
SELECT p.coorte, SUM(s.total) AS receita_primeiro_mes
FROM sales s
JOIN primeira p ON p.customer_id = s.customer_id
WHERE to_char(s.sale_date, 'YYYY-MM') = p.coorte
GROUP BY p.coorte
ORDER BY p.coorte`,
          sk: ['sql.cohort', 'sql.business-metric', 'sql.date-trunc'],
          h: [
            'Cada venda precisa saber a coorte do cliente. Depois, só interessam as vendas feitas no próprio mês da coorte.',
            'A condição compara o mês da venda com o mês de nascimento do cliente, ambos como texto AAAA-MM.',
            'WHERE to_char(s.sale_date, \'YYYY-MM\') = p.coorte, e SUM(s.total) por coorte.',
          ],
          why: 'A comparação entre o mês da venda e o mês da coorte seleciona só o primeiro mês de vida. É a base do cálculo do valor inicial de uma geração, que depois se compara à receita dos meses seguintes.',
          err: [
            [`WITH ${PRIM} SELECT p.coorte, SUM(s.total) AS receita_primeiro_mes FROM sales s JOIN primeira p ON p.customer_id = s.customer_id GROUP BY p.coorte ORDER BY p.coorte`, 'Sem o filtro de mês, a soma é a receita total da coorte desde o nascimento até hoje. O enunciado pede só o mês de nascimento.'],
          ],
        }),
      ],
    },
    {
      title: 'A Matriz de Idade',
      briefing: 'Para comparar gerações de idades diferentes, os astrônomos medem o tempo em meses desde o nascimento. A matriz coorte por idade é a base de toda análise de retenção.',
      difficulty: 'hard',
      exercises: [
        sq({
          p: 'Para cada venda, calcule há quantos meses de calendário o cliente fez sua primeira compra. Mostre sale_id, customer_id e mes_indice (0 no mês da primeira compra, 1 no mês seguinte e assim por diante), para as vendas do cliente 15.',
          cols: ['sale_id', 'customer_id', 'mes_indice'],
          sol: `WITH ${PRIM}
SELECT s.sale_id, s.customer_id,
       ${IDX} AS mes_indice
FROM sales s
JOIN primeira p ON p.customer_id = s.customer_id
WHERE s.customer_id = 15`,
          sk: ['sql.cohort', 'sql.date-math', 'sql.cte'],
          h: [
            'Meses de calendário não são dias divididos por 30: 31 de janeiro e 1º de fevereiro estão em meses vizinhos.',
            'Compare o ano e o mês da venda com o ano e o mês da primeira compra: (anos x 12) mais a diferença de meses.',
            'EXTRACT(YEAR FROM ...) e EXTRACT(MONTH FROM ...) das duas datas; a primeira compra vem da CTE por cliente.',
          ],
          why: 'A diferença de meses de calendário não depende do dia dentro do mês: uma compra em 1º de fevereiro de quem começou em 31 de janeiro tem índice 1. Dividir a diferença em dias por 30 daria resultados deslocados.',
          err: [
            [`WITH ${PRIM} SELECT s.sale_id, s.customer_id, FLOOR((s.sale_date - p.primeira_data) / 30.0) AS mes_indice FROM sales s JOIN primeira p ON p.customer_id = s.customer_id WHERE s.customer_id = 15`, 'Dividir os dias por 30 não respeita os meses de calendário: o índice anda desalinhado quando a compra inicial acontece no fim do mês. Compare ano e mês.'],
          ],
        }),
        sq({
          p: 'Monte a matriz em formato longo: para cada coorte (AAAA-MM) e cada mês de idade em que houve compras, quantos clientes distintos da coorte compraram. Mostre coorte, mes_indice e clientes, em ordem de coorte e de mes_indice.',
          cols: ['coorte', 'mes_indice', 'clientes'],
          ordered: true,
          sol: `WITH ${PRIM}
SELECT p.coorte,
       ${IDX} AS mes_indice,
       COUNT(DISTINCT s.customer_id) AS clientes
FROM sales s
JOIN primeira p ON p.customer_id = s.customer_id
GROUP BY p.coorte, mes_indice
ORDER BY p.coorte, mes_indice`,
          sk: ['sql.cohort', 'sql.count-distinct', 'sql.group-by'],
          h: [
            'A matriz tem uma linha para cada par (coorte, idade em meses). O que se conta em cada par?',
            'Um cliente pode comprar várias vezes no mesmo mês de idade, mas deve ser contado uma vez. Conte clientes distintos.',
            'Calcule mes_indice a partir de sale_date e da primeira compra, e agrupe por coorte e mes_indice com COUNT(DISTINCT s.customer_id).',
          ],
          why: 'Em mes_indice 0, a contagem é o tamanho da coorte (todo cliente compra no mês de nascimento). Nos índices seguintes, é quantos voltaram a comprar naquele mês de idade. Sem DISTINCT, as compras repetidas inflariam a matriz.',
          err: [
            [`WITH ${PRIM} SELECT p.coorte, ${IDX} AS mes_indice, COUNT(*) AS clientes FROM sales s JOIN primeira p ON p.customer_id = s.customer_id GROUP BY p.coorte, mes_indice ORDER BY p.coorte, mes_indice`, 'COUNT(*) conta vendas, não clientes: quem compra duas vezes no mesmo mês é contado duas vezes. Use COUNT(DISTINCT s.customer_id).'],
          ],
        }),
        sq({
          p: 'A matriz do contexto tenta contar a idade com EXTRACT(MONTH FROM sale_date) - 1, o que não funciona para clientes que começaram depois de janeiro. Corrija-a para que mes_indice conte meses desde a primeira compra do cliente, e mostre coorte, mes_indice e clientes.',
          ctx: code(`WITH primeira AS (
  SELECT customer_id, MIN(sale_date) AS primeira_data,
         to_char(MIN(sale_date), 'YYYY-MM') AS coorte
  FROM sales
  GROUP BY customer_id
)
SELECT p.coorte,
       EXTRACT(MONTH FROM s.sale_date) - 1 AS mes_indice,
       COUNT(DISTINCT s.customer_id) AS clientes
FROM sales s
JOIN primeira p ON p.customer_id = s.customer_id
GROUP BY p.coorte, mes_indice;`),
          cols: ['coorte', 'mes_indice', 'clientes'],
          sol: `WITH ${PRIM}
SELECT p.coorte,
       ${IDX} AS mes_indice,
       COUNT(DISTINCT s.customer_id) AS clientes
FROM sales s
JOIN primeira p ON p.customer_id = s.customer_id
GROUP BY p.coorte, mes_indice`,
          sk: ['sql.debug', 'sql.cohort', 'sql.date-math'],
          h: [
            'O índice da consulta depende só do mês da venda, não de quando o cliente começou. A coorte de fevereiro terá índice 1 na própria primeira compra?',
            'O índice deve ser 0 no mês de nascimento de cada coorte. Isso exige subtrair o mês da primeira compra, não 1 fixo.',
            'Substitua pela diferença de meses entre a venda e a primeira compra do cliente: (anos x 12) + meses.',
          ],
          why: 'O índice precisa ser relativo à coorte. Com o "menos 1" fixo, a coorte de fevereiro começaria no índice 1 e a de abril no 3, e as colunas da matriz deixariam de significar a mesma idade. Corrigido, todo mes_indice 0 é o mês de nascimento.',
          err: [
            [`WITH ${PRIM} SELECT p.coorte, EXTRACT(MONTH FROM s.sale_date) - 1 AS mes_indice, COUNT(DISTINCT s.customer_id) AS clientes FROM sales s JOIN primeira p ON p.customer_id = s.customer_id GROUP BY p.coorte, mes_indice`, 'Esta é a consulta original: o índice usa o mês absoluto da venda, e as coortes mais novas começam em índices deslocados.'],
          ],
        }),
        an({
          p: 'Veja a matriz de retenção da coorte de janeiro, em número de clientes por mês de idade. Quantos clientes da coorte compraram no mês de índice 3?',
          ctx: tbl('Coorte de janeiro (12 clientes)', ['mes_indice', 'clientes'], [[0, 12], [1, 9], [2, 8], [3, 10], [4, 10], [5, 6]]),
          ans: [10],
          sk: ['sql.cohort', 'sql.interpretation'],
          h: [
            'A primeira coluna é a idade em meses desde o nascimento da coorte.',
            'Índice 3 é o quarto mês de vida: janeiro é o 0, fevereiro o 1, março o 2.',
            'Leia a linha em que mes_indice vale 3.',
          ],
          why: 'Índice 3 corresponde a abril para a coorte de janeiro, e a tabela mostra 10 clientes ativos. Note que 10 é maior que 8 (índice 2): clientes podem sumir e voltar, então a curva de clientes ativos por mês não precisa ser decrescente.',
          err: [
            [8, 'Este é o valor do índice 2. O índice 3 é a linha seguinte.'],
          ],
        }),
        ch({
          p: 'Na matriz de uma coorte, o valor de mes_indice 0 sempre é igual ao tamanho da coorte. Por quê?',
          opts: [
            'Porque a coorte é definida pelo mês da primeira compra: todo cliente dela compra no mês 0',
            'Porque o SQL sempre coloca o maior valor no índice 0',
            'Porque a coorte só é formada por clientes que compraram em todos os meses',
            'Porque o índice 0 reúne os clientes que nunca compraram',
          ],
          ok: 0,
          sk: ['sql.cohort', 'sql.validation'],
          h: [
            'Como cada cliente entra em uma coorte?',
            'Por definição, a coorte é o conjunto de clientes cuja primeira compra aconteceu naquele mês.',
            'Logo, no mês 0, todos os clientes da coorte compraram: o valor é o tamanho dela. É um teste de sanidade da matriz.',
          ],
          why: 'Se o índice 0 não for igual ao tamanho da coorte, a matriz foi mal construída (coorte ou índice errados). Esse é um excelente teste de validação antes de calcular percentuais de retenção.',
          err: [
            [2, 'A coorte é formada por clientes que compraram pelo menos no mês de nascimento, não em todos os meses. Eles podem sumir e voltar.'],
          ],
        }),
        sq({
          p: 'O painel de retenção do conselho prefere a matriz em formato largo. Para as coortes de janeiro e fevereiro, mostre coorte e uma coluna por idade, m0, m1, m2 e m3, com o número de clientes ativos naquele mês de idade (0 se ninguém), uma linha por coorte.',
          cols: ['coorte', 'm0', 'm1', 'm2', 'm3'],
          sol: `WITH ${ATIVOS}
SELECT coorte,
       COALESCE(SUM(clientes) FILTER (WHERE mes_indice = 0), 0) AS m0,
       COALESCE(SUM(clientes) FILTER (WHERE mes_indice = 1), 0) AS m1,
       COALESCE(SUM(clientes) FILTER (WHERE mes_indice = 2), 0) AS m2,
       COALESCE(SUM(clientes) FILTER (WHERE mes_indice = 3), 0) AS m3
FROM ativos
WHERE coorte IN ('2026-01', '2026-02')
GROUP BY coorte`,
          sk: ['sql.cohort', 'sql.conditional-agg', 'sql.coalesce'],
          h: [
            'Parta da matriz em formato longo (coorte, idade, clientes) e gire as idades para colunas.',
            'Cada coluna é uma soma com FILTER sobre uma idade. Idades sem linha dariam NULL.',
            'COALESCE(SUM(clientes) FILTER (WHERE mes_indice = 1), 0) AS m1, e assim para m0, m2 e m3, filtrando as duas coortes.',
          ],
          why: 'Girar o formato longo para largo é a mesma tabela cruzada de antes: FILTER por idade. O COALESCE garante 0 quando uma coorte não tem linha em uma idade, o que ocorre quando ninguém comprou naquele mês.',
          err: [
            [`WITH ${ATIVOS} SELECT coorte, COALESCE(SUM(clientes) FILTER (WHERE mes_indice = 0), 0) AS m0, COALESCE(SUM(clientes) FILTER (WHERE mes_indice = 1), 0) AS m1, COALESCE(SUM(clientes) FILTER (WHERE mes_indice = 2), 0) AS m2, COALESCE(SUM(clientes) FILTER (WHERE mes_indice = 3), 0) AS m3 FROM ativos GROUP BY coorte`, 'Sem o filtro WHERE coorte IN (...), a coorte de abril também aparece na tabela. O enunciado pede apenas janeiro e fevereiro.'],
          ],
        }),
      ],
    },
    {
      title: 'Retenção',
      briefing: 'Contagens absolutas não permitem comparar coortes de tamanhos diferentes. Os astrônomos dividem cada mês pelo tamanho da coorte e interpretam a curva com cautela, porque coortes pequenas enganam.',
      difficulty: 'hard',
      exercises: [
        sq({
          p: 'Calcule a retenção por coorte e idade. Mostre coorte, mes_indice, clientes e pct_retencao (clientes ativos naquele mês de idade sobre o tamanho da coorte, em percentual com 1 casa decimal), em ordem de coorte e mes_indice.',
          cols: ['coorte', 'mes_indice', 'clientes', 'pct_retencao'],
          ordered: true,
          sol: `WITH ${ATIVOS}
SELECT coorte, mes_indice, clientes,
       ROUND(100.0 * clientes / FIRST_VALUE(clientes) OVER (PARTITION BY coorte ORDER BY mes_indice), 1) AS pct_retencao
FROM ativos
ORDER BY coorte, mes_indice`,
          sk: ['sql.cohort', 'sql.window-agg', 'sql.business-metric'],
          h: [
            'O denominador de cada linha é o tamanho da coorte, isto é, o número de clientes no mês de idade 0 da mesma coorte.',
            'Uma função de janela pode trazer o valor do primeiro mês para todas as linhas da coorte, sem um JOIN extra.',
            'FIRST_VALUE(clientes) OVER (PARTITION BY coorte ORDER BY mes_indice) é o tamanho da coorte; divida e multiplique por 100.0.',
          ],
          why: 'FIRST_VALUE por coorte, ordenado pelo índice, devolve o valor do índice 0, que é o tamanho da coorte. Dividir cada linha por ele dá a retenção; o índice 0 sempre vale 100%. Aqui a ordenação precisa vir dentro do OVER.',
          err: [
            [`WITH ${ATIVOS} SELECT coorte, mes_indice, clientes, ROUND(100.0 * clientes / SUM(clientes) OVER (PARTITION BY coorte), 1) AS pct_retencao FROM ativos ORDER BY coorte, mes_indice`, 'SUM(clientes) por coorte soma todos os meses de idade, e o resultado é a fatia de cada mês no total de presenças. O denominador da retenção é o tamanho da coorte, o valor do índice 0.'],
          ],
        }),
        sq({
          p: 'Qual percentual de cada coorte volta a comprar no mês seguinte ao de nascimento? Mostre coorte, tamanho (clientes da coorte), voltaram_m1 (clientes que compraram no mês de índice 1) e pct_m1 (com 1 casa decimal), em ordem de coorte. Inclua coortes em que ninguém voltou, com 0.',
          cols: ['coorte', 'tamanho', 'voltaram_m1', 'pct_m1'],
          ordered: true,
          sol: `WITH ${ATIVOS}
SELECT coorte,
       SUM(clientes) FILTER (WHERE mes_indice = 0) AS tamanho,
       COALESCE(SUM(clientes) FILTER (WHERE mes_indice = 1), 0) AS voltaram_m1,
       ROUND(100.0 * COALESCE(SUM(clientes) FILTER (WHERE mes_indice = 1), 0) / SUM(clientes) FILTER (WHERE mes_indice = 0), 1) AS pct_m1
FROM ativos
GROUP BY coorte
ORDER BY coorte`,
          sk: ['sql.cohort', 'sql.conditional-agg', 'sql.coalesce'],
          h: [
            'A matriz já traz o que falta: o índice 0 é o tamanho e o índice 1 é o retorno no mês seguinte. Uma linha por coorte pede um GROUP BY.',
            'Cada valor é uma soma condicional sobre um índice. A coorte de abril não tem linha de índice 1, o que daria NULL.',
            'COALESCE no numerador para os 0, e 100.0 * voltaram / tamanho no percentual.',
          ],
          why: 'A coorte de abril, com um único cliente, aparece com 0 de retorno (sem linha de índice 1). Sem o COALESCE o resultado seria NULL, que no painel parece "sem dado" em vez de "ninguém voltou". As diferenças de significado importam.',
          err: [
            [`WITH ${ATIVOS} SELECT coorte, SUM(clientes) FILTER (WHERE mes_indice = 0) AS tamanho, SUM(clientes) FILTER (WHERE mes_indice = 1) AS voltaram_m1, ROUND(100.0 * SUM(clientes) FILTER (WHERE mes_indice = 1) / SUM(clientes) FILTER (WHERE mes_indice = 0), 1) AS pct_m1 FROM ativos GROUP BY coorte ORDER BY coorte`, 'Para a coorte sem retornos, a soma condicional é NULL (e o percentual também): "ninguém voltou" deve aparecer como 0. Use COALESCE.'],
          ],
        }),
        sq({
          p: 'O relatório do contexto calcula a retenção de cada mês dividindo pelo total de clientes ativos do mês, e por isso as coortes ficam todas parecidas. Corrija a consulta para dividir pelo tamanho da coorte. Mostre coorte, mes_indice e pct_retencao com 1 casa decimal.',
          ctx: code(`SELECT coorte, mes_indice,
       ROUND(100.0 * clientes / SUM(clientes) OVER (PARTITION BY mes_indice), 1) AS pct_retencao
FROM ativos;`, 'A CTE ativos tem coorte, mes_indice e clientes (clientes distintos por coorte e idade).'),
          cols: ['coorte', 'mes_indice', 'pct_retencao'],
          sol: `WITH ${ATIVOS}
SELECT coorte, mes_indice,
       ROUND(100.0 * clientes / FIRST_VALUE(clientes) OVER (PARTITION BY coorte ORDER BY mes_indice), 1) AS pct_retencao
FROM ativos`,
          sk: ['sql.debug', 'sql.cohort', 'sql.window-partition'],
          h: [
            'A partição do denominador decide com quem cada coorte é comparada. Na consulta, ela agrupa linhas por idade, ou seja, coortes diferentes na mesma idade.',
            'Isso divide cada coorte pela soma de todas as coortes na mesma idade: é a participação da coorte, não a retenção.',
            'O denominador certo está dentro da própria coorte: o valor do índice 0, com PARTITION BY coorte ORDER BY mes_indice.',
          ],
          why: 'PARTITION BY mes_indice compara coortes entre si (participação), enquanto a retenção compara uma coorte consigo mesma ao longo do tempo (PARTITION BY coorte, dividido pelo valor inicial). Mudar a partição muda a pergunta.',
          err: [
            [`WITH ${ATIVOS} SELECT coorte, mes_indice, ROUND(100.0 * clientes / SUM(clientes) OVER (PARTITION BY mes_indice), 1) AS pct_retencao FROM ativos`, 'Esta é a consulta original: ela divide pela soma das coortes na mesma idade. O denominador da retenção é o tamanho da própria coorte.'],
          ],
        }),
        an({
          p: 'No contexto, a coorte de fevereiro tem 4 clientes e a de janeiro, 12. Se 2 clientes de fevereiro e 9 de janeiro compraram no mês de índice 1, qual coorte teve a maior retenção no mês 1, e de quantos pontos percentuais foi a diferença? Responda só com a diferença, em pontos percentuais, arredondada para o inteiro.',
          ctx: tbl('Retorno no mês seguinte', ['coorte', 'tamanho', 'voltaram_m1'], [['2026-01', 12, 9], ['2026-02', 4, 2]]),
          ans: [25],
          sk: ['sql.cohort', 'sql.interpretation', 'sql.business-metric'],
          h: [
            'Calcule a retenção de cada coorte separadamente: quem voltou dividido pelo tamanho da coorte.',
            'Janeiro tem 9 voltando de 12 clientes e fevereiro tem 2 de 4. Calcule a fração de cada um.',
            'Converta cada fração em percentual e subtraia o menor do maior, o resultado fica em pontos percentuais.',
          ],
          why: 'Janeiro reteve 9/12 = 75% e fevereiro, 2/4 = 50%, uma diferença de 25 pontos percentuais. Com apenas 4 clientes, cada pessoa de fevereiro vale 25 pontos: a diferença pode ser ruído, não tendência.',
          err: [
            [7, 'Você subtraiu os números absolutos (9 - 2). Compare os percentuais de cada coorte, que levam em conta o tamanho dela.'],
          ],
        }),
        ch({
          p: 'A retenção do mês 1 da coorte de abril é 0%, enquanto a de janeiro é 75%. A diretoria quer cancelar a campanha de abril. O que o analista deve responder?',
          opts: [
            'A coorte de abril tem um único cliente: o percentual não é confiável, e a decisão exige mais dados',
            'Cancelar: 0% é a pior retenção possível e prova que a campanha falhou',
            'Manter, porque 0% significa que todos os clientes de abril voltaram',
            'Trocar a coorte de abril pela de janeiro no relatório',
          ],
          ok: 0,
          sk: ['sql.cohort', 'sql.interpretation', 'sql.business-metric'],
          h: [
            'Antes de comparar percentuais, veja de quantos clientes cada um sai.',
            'Uma coorte de 1 cliente tem retenção de 0% ou 100%: não há nada intermediário. Um único cliente não forma uma tendência.',
            'Reporte os dois números juntos (percentual e tamanho) e indique que a coorte é pequena demais para concluir.',
          ],
          why: 'Percentuais de grupos muito pequenos oscilam brutalmente. Mostrar sempre o tamanho da coorte ao lado da taxa evita decisões baseadas em ruído. Aqui, o certo é pedir mais dados antes de cancelar.',
          err: [
            [1, 'Com um único cliente, 0% só diz que ele não voltou no mês seguinte. Isso não é uma medida da campanha.'],
          ],
        }),
        sq({
          p: 'Qual parcela de cada coorte voltou a comprar pelo menos uma vez depois do mês de nascimento? Mostre coorte, tamanho, voltaram (clientes com alguma compra em mês posterior ao da coorte) e pct_voltaram (com 1 casa decimal), em ordem de coorte.',
          cols: ['coorte', 'tamanho', 'voltaram', 'pct_voltaram'],
          ordered: true,
          sol: `WITH ${PRIM}
SELECT p.coorte,
       COUNT(DISTINCT p.customer_id) AS tamanho,
       COUNT(DISTINCT s.customer_id) FILTER (WHERE to_char(s.sale_date, 'YYYY-MM') > p.coorte) AS voltaram,
       ROUND(100.0 * COUNT(DISTINCT s.customer_id) FILTER (WHERE to_char(s.sale_date, 'YYYY-MM') > p.coorte) / COUNT(DISTINCT p.customer_id), 1) AS pct_voltaram
FROM primeira p
JOIN sales s ON s.customer_id = p.customer_id
GROUP BY p.coorte
ORDER BY p.coorte`,
          sk: ['sql.cohort', 'sql.count-distinct', 'sql.conditional-agg'],
          h: [
            'Voltar é ter ao menos uma compra num mês posterior ao da coorte; não importa quantas compras nem em quais meses.',
            'Cada cliente deve ser contado uma vez, ainda que tenha dezenas de compras. COUNT(DISTINCT) com FILTER faz isso.',
            "COUNT(DISTINCT s.customer_id) FILTER (WHERE to_char(s.sale_date, 'YYYY-MM') > p.coorte), dividido pelo tamanho da coorte.",
          ],
          why: 'Esta é a retenção acumulada ("pelo menos uma vez"), diferente da retenção mês a mês. Neste cadastro, as coortes de janeiro e fevereiro têm 100% e a de abril (só o cliente 5) tem 0%, o que mostra de novo o cuidado com coortes pequenas.',
          err: [
            [`WITH ${PRIM} SELECT p.coorte, COUNT(DISTINCT p.customer_id) AS tamanho, COUNT(DISTINCT s.customer_id) FILTER (WHERE to_char(s.sale_date, 'YYYY-MM') >= p.coorte) AS voltaram, ROUND(100.0 * COUNT(DISTINCT s.customer_id) FILTER (WHERE to_char(s.sale_date, 'YYYY-MM') >= p.coorte) / COUNT(DISTINCT p.customer_id), 1) AS pct_voltaram FROM primeira p JOIN sales s ON s.customer_id = p.customer_id GROUP BY p.coorte ORDER BY p.coorte`, 'O >= inclui o próprio mês de nascimento, em que todo cliente da coorte comprou: todos "voltam" e a taxa sai 100% em toda coorte. Volta quem compra em mês posterior (>).'],
          ],
        }),
      ],
    },
    {
      title: 'Recorrência e Intervalos',
      briefing: 'Além de saber se o cliente volta, o Observatório mede quando: quanto tempo passa entre uma compra e a seguinte, quem já comprou uma segunda vez e quem demora demais.',
      difficulty: 'hard',
      exercises: [
        sq({
          p: 'Mostre, para cada venda do cliente 14, o intervalo em dias desde a compra anterior dele. Devolva sale_id, sale_date e dias_desde_anterior, em ordem cronológica (a primeira compra fica com NULL).',
          cols: ['sale_id', 'sale_date', 'dias_desde_anterior'],
          ordered: true,
          sol: `SELECT sale_id, sale_date,
       sale_date - LAG(sale_date) OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS dias_desde_anterior
FROM sales
WHERE customer_id = 14
ORDER BY sale_date, sale_id`,
          sk: ['sql.lag-lead', 'sql.date-math', 'sql.window-partition'],
          h: [
            'Cada linha precisa olhar a linha anterior do mesmo cliente. Que função de janela traz um valor da linha de cima?',
            'LAG devolve NULL na primeira linha da partição. A subtração de duas datas dá a diferença em dias.',
            'sale_date - LAG(sale_date) OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id). Aplique o filtro do cliente 14 na consulta.',
          ],
          why: 'LAG olha a compra anterior dentro da partição do cliente, e a subtração das datas devolve os dias. O filtro do cliente 14 no WHERE é seguro aqui porque a partição já é por cliente (filtrar antes não altera a vizinhança das linhas do mesmo cliente).',
          err: [
            [`SELECT sale_id, sale_date, LEAD(sale_date) OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) - sale_date AS dias_desde_anterior FROM sales WHERE customer_id = 14 ORDER BY sale_date, sale_id`, 'LEAD olha a próxima compra, não a anterior: o intervalo sai deslocado uma linha e a última linha fica com NULL. Para a compra anterior, use LAG.'],
          ],
        }),
        sq({
          p: 'Qual é o intervalo médio entre compras de cada cliente? Mostre customer_id, compras (número de compras) e intervalo_medio (média de dias entre compras consecutivas, com 1 casa decimal), apenas para clientes com pelo menos 2 compras.',
          cols: ['customer_id', 'compras', 'intervalo_medio'],
          sol: `WITH intervalos AS (
  SELECT customer_id,
         sale_date - LAG(sale_date) OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS dias
  FROM sales
)
SELECT customer_id,
       COUNT(*) AS compras,
       ROUND(AVG(dias), 1) AS intervalo_medio
FROM intervalos
GROUP BY customer_id
HAVING COUNT(*) >= 2`,
          sk: ['sql.lag-lead', 'sql.cte', 'sql.having'],
          h: [
            'Primeiro calcule o intervalo de cada compra para a anterior; depois agregue por cliente. A janela não pode estar dentro do AVG.',
            'Uma CTE guarda os intervalos por venda. A primeira compra de cada cliente tem intervalo NULL, que AVG ignora, mas COUNT(*) conta.',
            'Agrupe a CTE por customer_id, use COUNT(*) para as compras e ROUND(AVG(dias), 1) para a média; HAVING exige ao menos 2 compras.',
          ],
          why: 'A média ignora o NULL da primeira compra, e COUNT(*) conta todas as linhas, incluindo a primeira. Por isso o HAVING COUNT(*) >= 2 elimina quem tem uma só compra (cliente 5), que não tem intervalo algum.',
          err: [
            [`WITH intervalos AS (SELECT customer_id, sale_date - LAG(sale_date) OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS dias FROM sales) SELECT customer_id, COUNT(dias) AS compras, ROUND(AVG(dias), 1) AS intervalo_medio FROM intervalos GROUP BY customer_id HAVING COUNT(*) >= 2`, 'COUNT(dias) ignora o NULL da primeira compra e conta uma compra a menos. O número de compras é COUNT(*).'],
          ],
        }),
        sq({
          p: 'Quando cada cliente fez a segunda compra, e quanto tempo depois da primeira? Mostre customer_id, segunda_compra e dias_ate_segunda (a diferença entre a segunda e a primeira compra, em dias), para os clientes que têm segunda compra. Considere a ordem cronológica com sale_id como desempate.',
          cols: ['customer_id', 'segunda_compra', 'dias_ate_segunda'],
          sol: `WITH ordenadas AS (
  SELECT customer_id, sale_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS n
  FROM sales
)
SELECT b.customer_id,
       b.sale_date AS segunda_compra,
       b.sale_date - a.sale_date AS dias_ate_segunda
FROM ordenadas a
JOIN ordenadas b ON b.customer_id = a.customer_id
WHERE a.n = 1 AND b.n = 2`,
          sk: ['sql.window-rank', 'sql.self-join', 'sql.cohort'],
          h: [
            'Numere as compras de cada cliente em ordem cronológica. A primeira e a segunda são as de número 1 e 2.',
            'Para subtrair as duas datas na mesma linha, junte a numeração com ela mesma pelo cliente, uma vez como a primeira e outra como a segunda.',
            'WHERE a.n = 1 AND b.n = 2, com a CTE de ROW_NUMBER usada duas vezes. Quem só tem uma compra não aparece.',
          ],
          why: 'O auto-join entre as duas posições da mesma numeração coloca primeira e segunda compra na mesma linha. Clientes sem segunda compra somem, o que é correto: não existe intervalo para eles.',
          err: [
            [`WITH ordenadas AS (SELECT customer_id, sale_date, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS n FROM sales) SELECT b.customer_id, b.sale_date AS segunda_compra, b.sale_date - a.sale_date AS dias_ate_segunda FROM ordenadas a JOIN ordenadas b ON b.customer_id = a.customer_id WHERE a.n = 1 AND b.n = 3`, 'O n = 3 pega a terceira compra. A segunda é a de número 2.'],
          ],
        }),
        sq({
          p: 'Qual é a taxa de recorrência por tier? Mostre tier, compradores (clientes com pelo menos 1 compra), recorrentes (clientes com 2 ou mais compras) e pct_recorrentes (com 1 casa decimal).',
          cols: ['tier', 'compradores', 'recorrentes', 'pct_recorrentes'],
          sol: `WITH por_cliente AS (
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
GROUP BY c.tier`,
          sk: ['sql.cohort', 'sql.cte', 'sql.conditional-agg'],
          h: [
            'Recorrente é o cliente com duas ou mais compras. Conte as compras de cada cliente antes de agrupar por nível.',
            'Duas granularidades: compras por cliente (CTE) e clientes por tier (consulta final). Cada linha da CTE é um cliente.',
            'JOIN da CTE com customers, COUNT(*) para compradores e COUNT(*) FILTER (WHERE pc.compras >= 2) para recorrentes.',
          ],
          why: 'Como a CTE tem uma linha por cliente, COUNT(*) na consulta final conta pessoas, e o FILTER separa as recorrentes. Contar direto em sales por tier daria vendas, e o mesmo cliente seria contado várias vezes.',
          err: [
            [`SELECT c.tier, COUNT(DISTINCT s.customer_id) AS compradores, COUNT(*) FILTER (WHERE s.sale_id IS NOT NULL) AS recorrentes, ROUND(100.0 * COUNT(*) / COUNT(DISTINCT s.customer_id), 1) AS pct_recorrentes FROM sales s JOIN customers c ON c.customer_id = s.customer_id GROUP BY c.tier`, 'Contar linhas de venda mistura compradores com compras: a coluna recorrentes vira o número de vendas. Primeiro reduza a uma linha por cliente.'],
          ],
        }),
        ch({
          p: 'Os intervalos entre compras de um cliente são: 10, 12, 11, 13 e 300 dias. O gerente quer o "tempo típico" para programar um lembrete. Qual medida resume melhor o comportamento habitual desse cliente?',
          opts: [
            'A mediana (12 dias), porque o valor extremo de 300 dias distorce a média',
            'A média (69,2 dias), porque considera todos os valores',
            'O máximo (300 dias), porque cobre todos os casos',
            'A soma (346 dias), porque mostra o tempo total',
          ],
          ok: 0,
          sk: ['sql.interpretation', 'sql.business-metric'],
          h: [
            'Quatro dos cinco intervalos estão entre 10 e 13 dias. O quinto é um valor muito diferente.',
            'A média é puxada por valores extremos. A mediana (o valor do meio, na lista ordenada) quase não é.',
            'Ordene: 10, 11, 12, 13, 300. O do meio é 12.',
          ],
          why: 'A média de 69,2 dias não descreve nenhum intervalo real do cliente: é efeito de um intervalo atípico (uma pausa longa). Para o ritmo habitual, a mediana (12) é mais representativa. Em dados de recompra, intervalos extremos são comuns.',
          err: [
            [1, 'A média considera todos os valores, e é justamente esse o problema: o intervalo de 300 dias a desloca para um valor que o cliente nunca praticou.'],
          ],
        }),
        sq({
          p: 'Quais clientes ficaram mais de 60 dias sem comprar em algum momento? Mostre customer_id e maior_intervalo (o maior número de dias entre duas compras consecutivas), apenas para clientes cujo maior intervalo passou de 60 dias, do maior para o menor.',
          cols: ['customer_id', 'maior_intervalo'],
          ordered: true,
          sol: `WITH intervalos AS (
  SELECT customer_id,
         sale_date - LAG(sale_date) OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS dias
  FROM sales
)
SELECT customer_id, MAX(dias) AS maior_intervalo
FROM intervalos
GROUP BY customer_id
HAVING MAX(dias) > 60
ORDER BY maior_intervalo DESC, customer_id`,
          sk: ['sql.lag-lead', 'sql.having', 'sql.business-metric'],
          h: [
            'A pausa mais longa de um cliente é o maior dos intervalos entre compras consecutivas dele.',
            'Calcule os intervalos com LAG numa CTE; depois agrupe por cliente e use uma agregação sobre eles. O filtro de 60 dias age sobre a agregação.',
            'MAX(dias) por cliente e HAVING MAX(dias) > 60, ordenando do maior para o menor.',
          ],
          why: 'O HAVING age sobre o maior intervalo de cada cliente: quem passou de 60 dias aparece, com o tamanho da pausa. É o ponto de partida para identificar clientes que quase foram perdidos e voltaram.',
          err: [
            [`WITH intervalos AS (SELECT customer_id, sale_date - LAG(sale_date) OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS dias FROM sales) SELECT customer_id, MAX(dias) AS maior_intervalo FROM intervalos GROUP BY customer_id HAVING MAX(dias) >= 50 ORDER BY maior_intervalo DESC, customer_id`, 'O limite usado foi 50 dias, não 60: entram clientes com pausas entre 50 e 60 dias que o enunciado não pede.'],
          ],
        }),
      ],
    },
    {
      title: 'Janelas de Datas',
      briefing: 'Perguntas de negócio quase sempre trazem uma janela: "nos últimos 30 dias", "em cada mês", "pelo menos em três meses". O Observatório fixa uma data de referência e conta com precisão, sem erros de uma unidade.',
      difficulty: 'hard',
      exercises: [
        sq({
          p: 'Considere como "hoje" a data da última venda registrada. Quantos clientes distintos compraram nos 30 dias que terminam nessa data (incluindo o dia de hoje e os 29 anteriores)? Devolva uma linha com clientes_ativos.',
          cols: ['clientes_ativos'],
          sol: `SELECT COUNT(DISTINCT customer_id) AS clientes_ativos
FROM sales
WHERE sale_date > (SELECT MAX(sale_date) FROM sales) - 30`,
          sk: ['sql.date-math', 'sql.scalar-subquery', 'sql.count-distinct'],
          h: [
            'A referência não pode ser digitada à mão: calcule a data de hoje a partir da própria tabela.',
            'Uma janela de 30 dias que inclui o dia de hoje começa 29 dias antes dele. Comece pelas datas maiores que hoje menos 30.',
            'sale_date > (SELECT MAX(sale_date) FROM sales) - 30, e COUNT(DISTINCT customer_id) para contar pessoas.',
          ],
          why: 'Contando o dia de hoje, uma janela de 30 dias abrange 30 datas: de hoje - 29 até hoje, e por isso a condição é "maior que hoje - 30". Usar >= hoje - 30 incluiria 31 datas. É o tipo de erro de uma unidade que passa despercebido sem teste.',
          err: [
            [`SELECT COUNT(DISTINCT customer_id) AS clientes_ativos FROM sales WHERE sale_date >= (SELECT MAX(sale_date) FROM sales) - 30`, 'O >= inclui 31 datas (de hoje - 30 até hoje). Uma janela de 30 dias com o dia de hoje começa em hoje - 29.'],
          ],
        }),
        sq({
          p: 'Classifique os compradores por recência, usando como hoje a data da última venda. Para cada faixa, mostre faixa e clientes: "0-29 dias" (última compra há até 29 dias), "30-59 dias" e "60+ dias". Conte cada cliente uma vez, pela data da sua última compra.',
          cols: ['faixa', 'clientes'],
          sol: `WITH ultima AS (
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
GROUP BY 1`,
          sk: ['sql.case', 'sql.cte-chain', 'sql.date-math'],
          h: [
            'A faixa de cada cliente depende de quanto tempo se passou desde a última compra dele. Primeiro reduza as vendas a uma linha por cliente.',
            'A data de hoje é uma só: uma CTE com MAX(sale_date). Combine com a lista de clientes sem condição (CROSS JOIN).',
            'Um CASE sobre hoje - ultima_compra, com limites <= 29, <= 59 e ELSE, depois COUNT(*) por faixa.',
          ],
          why: 'CASE avalia as condições em ordem, então basta escrever os limites superiores: o ELSE pega o que sobra. Reduzir a uma linha por cliente antes do CASE garante que a contagem fale de pessoas, e a data de referência vem dos dados.',
          err: [
            [`WITH ref AS (SELECT MAX(sale_date) AS hoje FROM sales) SELECT CASE WHEN r.hoje - s.sale_date <= 29 THEN '0-29 dias' WHEN r.hoje - s.sale_date <= 59 THEN '30-59 dias' ELSE '60+ dias' END AS faixa, COUNT(DISTINCT s.customer_id) AS clientes FROM sales s CROSS JOIN ref r GROUP BY 1`, 'Aqui cada venda classifica o cliente, e a mesma pessoa cai em várias faixas. A recência vem da última compra: reduza a uma linha por cliente com MAX(sale_date).'],
          ],
        }),
        sq({
          p: 'A retenção mês a mês pede: dos clientes que compraram em um mês, quantos também compraram no mês anterior? Mostre mes (AAAA-MM), ativos (clientes distintos do mês) e voltaram (ativos que também compraram no mês imediatamente anterior), em ordem de mês.',
          cols: ['mes', 'ativos', 'voltaram'],
          ordered: true,
          sol: `WITH ativos AS (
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
ORDER BY a.mes`,
          sk: ['sql.cohort', 'sql.self-join', 'sql.date-math'],
          h: [
            'Cada cliente pode aparecer uma só vez por mês. Reduza as vendas a pares (cliente, mês) antes de comparar meses.',
            'Para saber se o cliente também esteve ativo no mês anterior, junte essa lista com ela mesma, deslocando um mês na condição.',
            "LEFT JOIN na própria CTE com ant.mes = a.mes - INTERVAL '1 month'; COUNT(*) conta ativos e COUNT(ant.customer_id) conta quem tinha o mês anterior.",
          ],
          why: 'O LEFT JOIN mantém todos os ativos do mês, e a coluna da CTE deslocada só é preenchida para quem também comprou no mês anterior. COUNT(coluna) ignora os NULL e conta exatamente os que voltaram. Em janeiro, ninguém tem mês anterior.',
          err: [
            [`WITH ativos AS (SELECT DISTINCT customer_id, date_trunc('month', sale_date) AS mes FROM sales) SELECT to_char(a.mes, 'YYYY-MM') AS mes, COUNT(*) AS ativos, COUNT(ant.customer_id) AS voltaram FROM ativos a JOIN ativos ant ON ant.customer_id = a.customer_id AND ant.mes = a.mes - INTERVAL '1 month' GROUP BY a.mes ORDER BY a.mes`, 'Com JOIN comum, só sobram os clientes que também tinham mês anterior, e a coluna ativos passa a ser igual à de voltaram (e janeiro some). Use LEFT JOIN para manter todos os ativos.'],
          ],
        }),
        sq({
          p: 'Quem compra de forma constante? Para cada cliente, mostre customer_id e meses_ativos (em quantos meses diferentes ele comprou), apenas para os que compraram em pelo menos 5 meses diferentes, do maior para o menor número de meses e, no empate, por customer_id.',
          cols: ['customer_id', 'meses_ativos'],
          ordered: true,
          sol: `SELECT customer_id,
       COUNT(DISTINCT date_trunc('month', sale_date)) AS meses_ativos
FROM sales
GROUP BY customer_id
HAVING COUNT(DISTINCT date_trunc('month', sale_date)) >= 5
ORDER BY meses_ativos DESC, customer_id`,
          sk: ['sql.date-trunc', 'sql.count-distinct', 'sql.having'],
          h: [
            'O que importa é o número de meses diferentes, não o de compras. Um cliente com 10 compras em dois meses tem 2.',
            'Truncar a data para o primeiro dia do mês deixa todas as compras de um mês com o mesmo valor, e COUNT(DISTINCT) conta esses meses.',
            'COUNT(DISTINCT date_trunc(\'month\', sale_date)) com GROUP BY customer_id; o filtro de 5 meses vai no HAVING.',
          ],
          why: 'Truncar a data transforma cada compra em "o mês dela", e o DISTINCT elimina as repetições. Essa é a base de métricas como "meses ativos" e de definições de cliente fiel que não dependem do volume de compras.',
          err: [
            [`SELECT customer_id, COUNT(*) AS meses_ativos FROM sales GROUP BY customer_id HAVING COUNT(*) >= 5 ORDER BY meses_ativos DESC, customer_id`, 'COUNT(*) conta compras, não meses: um cliente com cinco compras em um mês só entraria. Conte meses distintos.'],
          ],
        }),
        an({
          p: 'Hoje é 28 de junho. Um cliente fez a última compra em 29 de maio. Segundo a regra "ativo = comprou nos últimos 30 dias, contando hoje", ele está ativo? Responda com o número de dias entre a última compra e hoje.',
          ans: [30],
          sk: ['sql.date-math', 'sql.interpretation'],
          h: [
            'A subtração de duas datas dá o número de dias entre elas. Maio tem 31 dias.',
            'De 29 de maio a 28 de junho passam 2 dias até 31 de maio e 28 dias de junho.',
            'Some 2 + 28. Compare depois com a janela: ativo exigiria no máximo 29 dias.',
          ],
          why: 'São 30 dias entre 29 de maio e 28 de junho. Com a janela de 30 dias contando hoje (de hoje - 29 até hoje), o cliente está fora: ele ficaria dentro só se tivesse comprado até 29 dias atrás. A janela de uma regra de negócio precisa ser explícita.',
          err: [
            [29, 'Você contou 29 dias. De 29/05 a 28/06 são 2 dias até o fim de maio mais 28 em junho, 30 no total.'],
          ],
        }),
        sq({
          p: 'O comitê quer a lista de clientes "em risco": compraram pelo menos 3 vezes, mas a última compra foi há mais de 30 dias da data de hoje (a última venda registrada). Mostre customer_id, compras e dias_sem_comprar, do maior para o menor número de dias.',
          cols: ['customer_id', 'compras', 'dias_sem_comprar'],
          ordered: true,
          sol: `SELECT customer_id,
       COUNT(*) AS compras,
       (SELECT MAX(sale_date) FROM sales) - MAX(sale_date) AS dias_sem_comprar
FROM sales
GROUP BY customer_id
HAVING COUNT(*) >= 3
   AND (SELECT MAX(sale_date) FROM sales) - MAX(sale_date) > 30
ORDER BY dias_sem_comprar DESC, customer_id`,
          sk: ['sql.business-metric', 'sql.scalar-subquery', 'sql.having'],
          h: [
            'São dois critérios sobre a agregação por cliente: quantas compras e há quanto tempo foi a última.',
            'A data de hoje vem de uma subconsulta escalar, e a recência é a diferença entre ela e MAX(sale_date) do cliente.',
            'HAVING COUNT(*) >= 3 AND hoje - MAX(sale_date) > 30, e mostre a mesma diferença como dias_sem_comprar.',
          ],
          why: 'O HAVING combina um critério de frequência e um de recência, ambos calculados por cliente. A subconsulta escalar mantém a data de hoje atrelada aos dados, e não a um valor digitado que envelhece.',
          err: [
            [`SELECT customer_id, COUNT(*) AS compras, (SELECT MAX(sale_date) FROM sales) - MAX(sale_date) AS dias_sem_comprar FROM sales GROUP BY customer_id HAVING COUNT(*) >= 3 AND (SELECT MAX(sale_date) FROM sales) - MAX(sale_date) >= 30 ORDER BY dias_sem_comprar DESC, customer_id`, 'Com >= 30, entram clientes com exatamente 30 dias sem comprar. O enunciado pede mais de 30 dias.'],
          ],
        }),
      ],
    },
    {
      title: 'Do Cálculo à Decisão',
      briefing: 'Os números só valem quando levam a uma decisão. O Observatório reúne a coorte, o valor e a recência em um retrato por cliente, compara gerações e aprende a dizer o que os dados permitem concluir, e o que não permitem.',
      difficulty: 'hard',
      exercises: [
        sq({
          p: 'Para a análise de valor, mostre por coorte quanto cada cliente comprou nos três primeiros meses de vida (índices 0, 1 e 2). Devolva coorte, clientes, receita_3m (soma das vendas desses três meses) e receita_3m_por_cliente (com 2 casas decimais), em ordem de coorte.',
          cols: ['coorte', 'clientes', 'receita_3m', 'receita_3m_por_cliente'],
          ordered: true,
          sol: `WITH ${PRIM}
SELECT p.coorte,
       COUNT(DISTINCT p.customer_id) AS clientes,
       COALESCE(SUM(s.total) FILTER (WHERE ${IDX} <= 2), 0) AS receita_3m,
       ROUND(COALESCE(SUM(s.total) FILTER (WHERE ${IDX} <= 2), 0) / COUNT(DISTINCT p.customer_id), 2) AS receita_3m_por_cliente
FROM primeira p
JOIN sales s ON s.customer_id = p.customer_id
GROUP BY p.coorte
ORDER BY p.coorte`,
          sk: ['sql.cohort', 'sql.conditional-agg', 'sql.business-metric'],
          h: [
            'Todos os clientes da coorte entram na contagem; só as vendas dos três primeiros meses entram na soma. Os dois recortes são diferentes.',
            'O denominador (clientes) não pode ser filtrado: conte os clientes distintos sem condição. A soma leva um FILTER sobre o índice.',
            'SUM(s.total) FILTER (WHERE índice <= 2) no numerador e COUNT(DISTINCT p.customer_id) no denominador. COALESCE trata coortes sem vendas no período.',
          ],
          why: 'Esse é o início da análise de valor de vida (LTV): comparar o que cada geração gerou nos mesmos três meses de idade. O FILTER no numerador e a contagem sem filtro no denominador mantêm a comparação justa entre coortes que só têm 4 meses de dados e as que têm 6.',
          err: [
            [`WITH ${PRIM} SELECT p.coorte, COUNT(DISTINCT p.customer_id) AS clientes, SUM(s.total) AS receita_3m, ROUND(SUM(s.total) / COUNT(DISTINCT p.customer_id), 2) AS receita_3m_por_cliente FROM primeira p JOIN sales s ON s.customer_id = p.customer_id GROUP BY p.coorte ORDER BY p.coorte`, 'Sem o FILTER de idade, a soma é a receita total da coorte até hoje, não a dos três primeiros meses.'],
          ],
        }),
        sq({
          p: 'Qual parte da receita de cada mês vem de clientes novos e qual vem de clientes recorrentes? Mostre mes (AAAA-MM), receita_novos, receita_recorrentes e pct_novos (percentual da receita do mês vindo de novos, com 1 casa decimal). Considere novo o cliente no mês da primeira compra e recorrente nos meses seguintes.',
          cols: ['mes', 'receita_novos', 'receita_recorrentes', 'pct_novos'],
          ordered: true,
          sol: `WITH ${PRIM}
SELECT to_char(s.sale_date, 'YYYY-MM') AS mes,
       COALESCE(SUM(s.total) FILTER (WHERE to_char(s.sale_date, 'YYYY-MM') = p.coorte), 0) AS receita_novos,
       COALESCE(SUM(s.total) FILTER (WHERE to_char(s.sale_date, 'YYYY-MM') > p.coorte), 0) AS receita_recorrentes,
       ROUND(100.0 * COALESCE(SUM(s.total) FILTER (WHERE to_char(s.sale_date, 'YYYY-MM') = p.coorte), 0) / SUM(s.total), 1) AS pct_novos
FROM sales s
JOIN primeira p ON p.customer_id = s.customer_id
GROUP BY 1
ORDER BY 1`,
          sk: ['sql.cohort', 'sql.conditional-agg', 'sql.share-of-total'],
          h: [
            'Cada venda pertence a um mês e a um cliente que é novo ou recorrente nesse mês. Compare o mês da venda com o mês da primeira compra do cliente.',
            'Duas somas com FILTER dividem a receita do mês em dois grupos que fecham com o total. Meses sem clientes novos darão NULL na soma.',
            'COALESCE(SUM(s.total) FILTER (...), 0) para cada grupo e o percentual com 100.0 * novos / SUM(s.total).',
          ],
          why: 'Cada venda cai em exatamente um dos grupos, então as duas colunas somam a receita do mês. Em março, nenhum cliente novo entra e a receita é toda de recorrentes: sem o COALESCE, esse zero apareceria como NULL.',
          err: [
            [`WITH ${PRIM} SELECT to_char(s.sale_date, 'YYYY-MM') AS mes, SUM(s.total) FILTER (WHERE to_char(s.sale_date, 'YYYY-MM') = p.coorte) AS receita_novos, SUM(s.total) FILTER (WHERE to_char(s.sale_date, 'YYYY-MM') > p.coorte) AS receita_recorrentes, ROUND(100.0 * SUM(s.total) FILTER (WHERE to_char(s.sale_date, 'YYYY-MM') = p.coorte) / SUM(s.total), 1) AS pct_novos FROM sales s JOIN primeira p ON p.customer_id = s.customer_id GROUP BY 1 ORDER BY 1`, 'Nos meses sem clientes novos a soma condicional é NULL, e a resposta deve ser 0. Envolva as somas com COALESCE.'],
          ],
        }),
        ch({
          p: 'O painel de retenção mostra, para a coorte de janeiro (12 clientes): m1 = 75%, m2 = 67%, m3 = 83%, m4 = 83% e m5 = 50%. A diretoria pergunta: "a retenção está caindo?". Qual é a resposta mais honesta?',
          opts: [
            'Não há uma queda contínua: a curva oscila entre 50% e 83%, e o último ponto (m5) pode estar incompleto porque o mês de junho não terminou nos dados',
            'Sim, caiu de 75% para 50%, então a retenção está em queda',
            'Não, ela subiu de 67% para 83%, então está melhorando',
            'Não é possível calcular retenção com menos de 100 clientes',
          ],
          ok: 0,
          sk: ['sql.cohort', 'sql.interpretation', 'sql.business-metric'],
          h: [
            'Observe a curva inteira, não só o primeiro e o último valores.',
            'Pense no último ponto: o mês de junho foi coberto por inteiro pelos dados? A última venda registrada é de 28 de junho.',
            'Compare apenas meses completos e descreva a oscilação, sem afirmar uma tendência que a série não mostra.',
          ],
          why: 'Pegar só dois pontos de uma curva que oscila leva a conclusões opostas dependendo da escolha. Além disso, o período mais recente costuma estar incompleto. Uma resposta honesta descreve a variação e diz o que falta para concluir.',
          err: [
            [1, 'Comparar apenas m1 e m5 ignora que m3 e m4 foram os pontos mais altos. A curva oscila, e o último mês pode estar incompleto.'],
            [3, 'Cem clientes não é uma regra; a retenção sempre pode ser calculada. A cautela é com coortes muito pequenas, e a de janeiro tem 12.'],
          ],
        }),
        sq({
          p: 'Compare as duas gerações principais nas mesmas idades. Para as coortes de janeiro e fevereiro, mostre coorte e pct_m1, pct_m2 e pct_m3 (percentual do tamanho da coorte ativo nos meses de índice 1, 2 e 3, com 1 casa decimal), uma linha por coorte.',
          cols: ['coorte', 'pct_m1', 'pct_m2', 'pct_m3'],
          sol: `WITH ${ATIVOS}
SELECT coorte,
       ROUND(100.0 * SUM(clientes) FILTER (WHERE mes_indice = 1) / SUM(clientes) FILTER (WHERE mes_indice = 0), 1) AS pct_m1,
       ROUND(100.0 * SUM(clientes) FILTER (WHERE mes_indice = 2) / SUM(clientes) FILTER (WHERE mes_indice = 0), 1) AS pct_m2,
       ROUND(100.0 * SUM(clientes) FILTER (WHERE mes_indice = 3) / SUM(clientes) FILTER (WHERE mes_indice = 0), 1) AS pct_m3
FROM ativos
WHERE coorte IN ('2026-01', '2026-02')
GROUP BY coorte`,
          sk: ['sql.cohort', 'sql.conditional-agg', 'sql.business-metric'],
          h: [
            'Parta da matriz de clientes por coorte e idade e gire as idades 1, 2 e 3 para colunas, sempre dividindo pelo tamanho da coorte.',
            'O tamanho da coorte é o valor do índice 0. As duas coortes pedidas têm dados nos índices 1 a 3.',
            'Cada coluna é 100.0 * SUM(clientes) FILTER (WHERE mes_indice = k) / SUM(clientes) FILTER (WHERE mes_indice = 0).',
          ],
          why: 'Colocar as coortes lado a lado nas mesmas idades é a comparação que a matriz permite: comparar a coorte de fevereiro no mês 3 com a de janeiro no mês 3, e não com o mesmo mês de calendário. Lembre que fevereiro tem apenas 4 clientes.',
          err: [
            [`WITH ${ATIVOS} SELECT coorte, ROUND(100.0 * SUM(clientes) FILTER (WHERE mes_indice = 1) / SUM(clientes), 1) AS pct_m1, ROUND(100.0 * SUM(clientes) FILTER (WHERE mes_indice = 2) / SUM(clientes), 1) AS pct_m2, ROUND(100.0 * SUM(clientes) FILTER (WHERE mes_indice = 3) / SUM(clientes), 1) AS pct_m3 FROM ativos WHERE coorte IN ('2026-01', '2026-02') GROUP BY coorte`, 'O denominador SUM(clientes) soma todos os meses de idade, não o tamanho da coorte. O tamanho é o valor do índice 0.'],
          ],
        }),
        ch({
          p: 'Para decidir se uma campanha de reativação deve mirar clientes com mais de 30 dias sem comprar, qual combinação de análises é a mais adequada?',
          opts: [
            'Recência (dias sem comprar) cruzada com frequência (quantas compras) e valor, olhando também o intervalo habitual de cada cliente',
            'Somente a recência, porque é a única medida simples de calcular',
            'Somente o valor total gasto, porque quem gastou mais merece mais atenção',
            'Somente a coorte de nascimento, porque define o comportamento futuro',
          ],
          ok: 0,
          sk: ['sql.business-metric', 'sql.cohort', 'sql.interpretation'],
          h: [
            'Um cliente com 40 dias sem comprar pode ser normal (compra a cada 45 dias) ou preocupante (compra a cada 10 dias).',
            'Recência sozinha não distingue os dois. É preciso saber a frequência e o ritmo habitual do cliente.',
            'Combine recência, frequência, valor e o intervalo típico de cada cliente.',
          ],
          why: 'Uma regra única de 30 dias trata igual clientes com ritmos muito diferentes. Combinar recência com frequência, valor e intervalo habitual evita incomodar quem está dentro do seu ritmo e prioriza quem realmente se afastou.',
          err: [
            [1, 'Só a recência não diferencia quem tem ritmo lento de quem se afastou. Um mesmo número de dias significa coisas diferentes para clientes diferentes.'],
          ],
        }),
        sq({
          p: 'Monte o retrato final dos compradores: um resumo por cliente. Mostre customer_id, coorte (AAAA-MM), compras, receita, ultima_compra, dias_sem_comprar (até a última venda registrada) e status, que vale "ativo" quando dias_sem_comprar é no máximo 29 e "em risco" nos outros casos.',
          cols: ['customer_id', 'coorte', 'compras', 'receita', 'ultima_compra', 'dias_sem_comprar', 'status'],
          sol: `WITH resumo AS (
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
CROSS JOIN ref`,
          sk: ['sql.business-metric', 'sql.cte-chain', 'sql.case'],
          h: [
            'Todas as colunas, exceto o status e os dias sem comprar, são agregações por cliente. Uma CTE com uma linha por cliente organiza o trabalho.',
            'A data de hoje é única para todos: outra CTE com MAX(sale_date) e um CROSS JOIN levam essa data para cada linha.',
            "Na consulta final, calcule dias_sem_comprar = hoje - ultima_compra e o CASE com <= 29 para 'ativo' e ELSE para 'em risco'.",
          ],
          why: 'O retrato junta coorte, frequência, valor e recência numa tabela que pode ir direto para uma decisão. Separar a agregação (CTE por cliente) do cálculo de status mantém a consulta legível e permite mudar a regra de negócio em um só lugar.',
          err: [
            [`WITH resumo AS (SELECT customer_id, to_char(MIN(sale_date), 'YYYY-MM') AS coorte, COUNT(*) AS compras, SUM(total) AS receita, MAX(sale_date) AS ultima_compra FROM sales GROUP BY customer_id), ref AS (SELECT MAX(sale_date) AS hoje FROM sales) SELECT r.customer_id, r.coorte, r.compras, r.receita, r.ultima_compra, ref.hoje - r.ultima_compra AS dias_sem_comprar, CASE WHEN ref.hoje - r.ultima_compra < 29 THEN 'ativo' ELSE 'em risco' END AS status FROM resumo r CROSS JOIN ref`, 'O < 29 deixa de fora quem está exatamente a 29 dias, que deveria ser ativo. A regra diz "no máximo 29" (<= 29).'],
          ],
        }),
      ],
    },
  ],
  exam: [
    { prompt: 'Como é definida a coorte de um cliente na análise de retenção de compras?', options: ['Pelo mês da primeira compra', 'Pelo mês da última compra', 'Pelo mês de cadastro, mesmo sem nenhuma compra', 'Pelo mês em que ele mais comprou'], correct: 0, skill: 'Coorte', explanation: 'A coorte reúne clientes que começaram a comprar no mesmo período. A primeira compra marca o início do relacionamento de compra e é o ponto zero da retenção.' },
    { prompt: 'Qual agregação encontra a data da primeira compra de cada cliente?', options: ['MIN(sale_date) com GROUP BY customer_id', 'MAX(sale_date) com GROUP BY customer_id', 'COUNT(sale_date) com GROUP BY customer_id', 'AVG(sale_date) com GROUP BY customer_id'], correct: 0, skill: 'Primeira compra', explanation: 'A menor data entre as vendas do cliente é a primeira compra. MAX é a última e as outras funções não retornam uma data.' },
    { prompt: 'Na matriz de retenção, qual é o valor de mes_indice 0 de uma coorte?', options: ['O tamanho da coorte, porque todos compraram no mês de nascimento', 'Sempre 100 clientes', 'O número de clientes perdidos', 'A média dos meses seguintes'], correct: 0, skill: 'Matriz de coortes', explanation: 'Todo cliente da coorte comprou no mês da primeira compra, por definição. Se o índice 0 não for o tamanho da coorte, a matriz está errada.' },
    { prompt: 'Para calcular o índice do mês de uma venda em relação à primeira compra, qual abordagem é a correta?', options: ['Diferença de anos x 12 mais diferença de meses de calendário', 'Diferença em dias dividida por 30', 'O número do mês da venda menos 1', 'A diferença em dias dividida por 31, arredondada para cima'], correct: 0, skill: 'Índice de mês', explanation: 'Meses de calendário têm tamanhos diferentes. Dividir dias por 30 ou 31 desalinha o índice, e o número absoluto do mês só funciona para uma coorte que começa em janeiro.' },
    { prompt: 'Qual é a fórmula da retenção de uma coorte em um mês de idade k?', options: ['Clientes da coorte ativos no mês k dividido pelo tamanho da coorte', 'Clientes ativos no mês k dividido pelo total de clientes ativos de todas as coortes no mês k', 'Clientes ativos no mês k menos clientes do mês k - 1', 'Receita da coorte no mês k dividida pela receita do mês 0'], correct: 0, skill: 'Retenção', explanation: 'A retenção compara a coorte consigo mesma. Dividir pelo total de ativos do mês compara coortes entre si (participação), e a diferença de clientes não é um percentual.' },
    { prompt: 'Por que uma retenção de 100% numa coorte de 1 cliente é pouco informativa?', options: ['Porque percentuais de grupos muito pequenos mudam de forma brusca com um único cliente', 'Porque 100% é impossível em coortes', 'Porque coortes de 1 cliente não existem', 'Porque o SQL não calcula percentuais com um registro'], correct: 0, skill: 'Coorte pequena', explanation: 'Com um cliente, só existem 0% e 100%. Mostrar o tamanho da coorte ao lado do percentual evita decisões tomadas sobre ruído.' },
    { prompt: 'Para calcular o intervalo em dias entre cada compra e a anterior do mesmo cliente, qual função de janela é usada?', options: ['LAG(sale_date) OVER (PARTITION BY customer_id ORDER BY sale_date)', 'LEAD(sale_date) OVER (ORDER BY sale_date)', 'ROW_NUMBER() OVER (PARTITION BY customer_id)', 'SUM(sale_date) OVER (PARTITION BY customer_id)'], correct: 0, skill: 'LAG por cliente', explanation: 'LAG traz o valor da linha anterior dentro da partição. Sem PARTITION BY, a linha anterior poderia ser de outro cliente. LEAD olha para a frente.' },
    { prompt: 'Uma janela de "últimos 30 dias, contando hoje" é escrita como sale_date > hoje - 30 e não como sale_date >= hoje - 30. Por quê?', options: ['Porque >= incluiria 31 datas (hoje - 30 até hoje)', 'Porque > é mais rápido que >=', 'Porque datas não aceitam >=', 'Porque hoje - 30 não é uma data válida'], correct: 0, skill: 'Janela de datas', explanation: 'Contando o dia de hoje, 30 dias vão de hoje - 29 até hoje. O erro de uma unidade é o mais comum em janelas e se evita escrevendo o limite explicitamente.' },
    { prompt: 'Um cliente tem intervalos entre compras de 10, 12, 11, 13 e 300 dias. Qual medida representa melhor o ritmo habitual?', options: ['A mediana, que quase não é afetada pelo intervalo de 300 dias', 'A média, porque usa todos os valores', 'O máximo, porque cobre todos os casos', 'A soma dos intervalos'], correct: 0, skill: 'Mediana x média', explanation: 'A média é puxada por valores extremos, e a mediana descreve o valor típico. Para intervalos de recompra, os extremos são comuns e a mediana é mais estável.' },
    { prompt: 'Por que contar clientes distintos por (cliente, mês) antes de classificar em "novos" e "recorrentes" é importante?', options: ['Para que um cliente com várias compras no mês seja contado uma única vez', 'Para que o SQL consiga usar FILTER', 'Para ordenar os meses corretamente', 'Para que os clientes sem compras apareçam'], correct: 0, skill: 'Granularidade cliente-mês', explanation: 'Sem reduzir a (cliente, mês), cada venda conta como um cliente. O DISTINCT leva a consulta para a granularidade certa antes de agregar.' },
    { prompt: 'Uma consulta divide os clientes ativos de cada coorte por SUM(clientes) OVER (PARTITION BY mes_indice). Qual métrica essa conta realmente calcula?', options: ['A participação da coorte entre as coortes no mesmo mês de idade', 'A retenção da coorte', 'A taxa de abandono da coorte', 'O tamanho da coorte'], correct: 0, skill: 'Partição da janela', explanation: 'Particionar por idade compara coortes entre si na mesma idade, que é participação. A retenção exige particionar por coorte e dividir pelo valor inicial.' },
    { prompt: 'Qual diferença existe entre clientes ativos de um mês e clientes novos do mês?', options: ['Ativos são todos que compraram no mês; novos são os que compraram pela primeira vez nele. Ativos = novos + recorrentes', 'Os dois são sempre iguais', 'Novos incluem todos os cadastrados no mês, comprando ou não', 'Ativos são só os que compraram acima da média'], correct: 0, skill: 'Ativos x novos', explanation: 'Ativos são quem comprou no mês. Entre eles, os novos fizeram a primeira compra naquele mês e os recorrentes já eram compradores antes.' },
  ],
  boss: {
    id: 'sql-cohorts-boss',
    name: 'A Astrônoma das Gerações',
    epithet: 'Cartógrafa das Curvas de Vida',
    theme: 'Coortes / retenção / recorrência',
    artKey: 'mask:sql:COH',
    dataset: 'kingdom',
    difficulty: 'hard',
    xpReward: 300,
    coinReward: 115,
    description: 'Uma astrônoma de cobre que lê gerações inteiras em constelações de pontos. Ela só responde a quem sabe dizer quando uma geração nasceu e quantos ainda brilham.',
    lore: 'A Astrônoma passou a vida registrando quando cada cliente do reino apareceu pela primeira vez. Ela recusa qualquer relatório em que o nascimento não seja a primeira compra e em que a retenção divida por outra coisa que não o tamanho da coorte.',
    problem: `A Astrônoma exige cinco leituras da base de vendas.

• Por cliente comprador (customer_id): a data da primeira compra.
• Por coorte (mês da primeira compra, AAAA-MM): quantos clientes nasceram nele.
• Por coorte e idade (coorte, mes_indice): quantos clientes distintos compraram naquele mês de idade.
• Por mês (AAAA-MM): quantos clientes recorrentes compraram, isto é, os que já tinham comprado em meses anteriores (cada cliente uma vez por mês).
• Por cliente com pelo menos 2 compras (customer_id): quantos dias passaram entre a primeira e a segunda compra (segunda = a de número 2 em ordem de data e sale_id).

Cada leitura correta causa dano.`,
    objectives: [
      { id: 'sql-cohorts-boss-first', label: 'Primeira compra', description: 'Data da primeira compra por customer_id.', damage: 20, mode: 'column', keyColumns: ['customer_id'], skill: 'MIN por cliente', recoveryStage: 'sql-cohorts', solution: 'SELECT customer_id, MIN(sale_date) AS v FROM sales GROUP BY customer_id', solutionColumn: 'v' },
      { id: 'sql-cohorts-boss-size', label: 'Tamanho das coortes', description: 'Clientes que nasceram em cada mês (AAAA-MM).', damage: 20, mode: 'column', keyColumns: ['coorte'], skill: 'Coorte mensal', recoveryStage: 'sql-cohorts', solution: "SELECT coorte, COUNT(*) AS v FROM (SELECT customer_id, to_char(MIN(sale_date), 'YYYY-MM') AS coorte FROM sales GROUP BY customer_id) t GROUP BY coorte", solutionColumn: 'v' },
      { id: 'sql-cohorts-boss-matrix', label: 'A matriz', description: 'Clientes distintos por coorte e mês de idade.', damage: 20, mode: 'column', keyColumns: ['coorte', 'mes_indice'], skill: 'Matriz coorte x idade', recoveryStage: 'sql-cohorts', solution: `WITH ${PRIM} SELECT p.coorte, ${IDX} AS mes_indice, COUNT(DISTINCT s.customer_id) AS v FROM sales s JOIN primeira p ON p.customer_id = s.customer_id GROUP BY p.coorte, mes_indice`, solutionColumn: 'v' },
      { id: 'sql-cohorts-boss-returning', label: 'Clientes recorrentes', description: 'Clientes recorrentes por mês (AAAA-MM).', damage: 20, mode: 'column', keyColumns: ['mes'], skill: 'Novos x recorrentes', recoveryStage: 'sql-cohorts', solution: `WITH ${PRIM}, ativos AS (SELECT DISTINCT customer_id, to_char(sale_date, 'YYYY-MM') AS mes FROM sales) SELECT a.mes, COUNT(*) FILTER (WHERE a.mes > p.coorte) AS v FROM ativos a JOIN primeira p ON p.customer_id = a.customer_id GROUP BY a.mes`, solutionColumn: 'v' },
      { id: 'sql-cohorts-boss-second', label: 'Dias até a segunda compra', description: 'Dias entre a primeira e a segunda compra, por cliente.', damage: 20, mode: 'column', keyColumns: ['customer_id'], skill: 'ROW_NUMBER e intervalos', recoveryStage: 'sql-cohorts', solution: 'WITH o AS (SELECT customer_id, sale_date, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS n FROM sales) SELECT b.customer_id, b.sale_date - a.sale_date AS v FROM o a JOIN o b ON b.customer_id = a.customer_id WHERE a.n = 1 AND b.n = 2', solutionColumn: 'v' },
    ],
    hints: [
      { title: 'Tudo nasce da primeira compra', cost: 10, body: 'Quase todas as leituras partem de uma CTE com uma linha por cliente: MIN(sale_date) e o mês dela como texto AAAA-MM.' },
      { title: 'Idade em meses de calendário', cost: 20, body: 'O mes_indice é (ano da venda - ano da primeira) x 12 + (mês da venda - mês da primeira). Não use dias divididos por 30.' },
      { title: 'Uma vez por mês', cost: 30, body: 'Para clientes recorrentes, reduza antes a pares (cliente, mês) com DISTINCT; senão um cliente com várias compras no mês é contado várias vezes.' },
      { title: 'Solução parcial', cost: 60, body: "SELECT customer_id, MIN(sale_date)\nFROM sales\nGROUP BY customer_id;\n\nFaltam o tamanho das coortes, a matriz por idade, os recorrentes por mês e os dias até a segunda compra." },
    ],
  },
}

export default stage
