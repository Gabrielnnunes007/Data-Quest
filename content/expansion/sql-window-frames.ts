import type { NewStage } from './helpers.ts'

const K = 'kingdom'

// Recurring building blocks (kept inline in each solution so every exercise stands alone).
const GRID =
  "WITH meses AS (SELECT generate_series(DATE '2026-01-01', DATE '2026-06-01', INTERVAL '1 month')::date AS m), " +
  'grade AS (SELECT st.store_id, meses.m FROM stores st CROSS JOIN meses), ' +
  "f AS (SELECT store_id, date_trunc('month', sale_date)::date AS m, SUM(total) AS fat FROM sales GROUP BY 1, 2), " +
  'g AS (SELECT grade.store_id, grade.m, COALESCE(f.fat, 0) AS fat FROM grade LEFT JOIN f ON f.store_id = grade.store_id AND f.m = grade.m)'
const MONTHS = "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1)"
const STORE_MONTHS = "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1, 2)"

const GRID_TEXT =
  "Para criar os meses que não têm vendas, gere um calendário: generate_series(DATE '2026-01-01', DATE '2026-06-01', INTERVAL '1 month') devolve uma linha por mês (use ::date para ficar com o tipo date). Cruze esse calendário com stores (CROSS JOIN) para ter todas as combinações loja x mês e só então junte as vendas com LEFT JOIN."

const MONTHLY_TABLE = {
  caption: 'Faturamento mensal do reino',
  columns: ['mes', 'faturamento'],
  rows: [['2026-01', 6474.8], ['2026-02', 5842.8], ['2026-03', 6940.0], ['2026-04', 5442.9], ['2026-05', 4735.2], ['2026-06', 6716.0]],
}

const stage: NewStage = {
  id: 'sql-window-frames',
  name: 'MOLDURAS DE JANELA',
  subtitle: 'A Ampulheta de Eldoria',
  description: 'Molduras (ROWS e RANGE BETWEEN), acumulados, médias móveis, LAG e LEAD com deslocamento e variação período a período, com meses vazios, empates e janelas incompletas.',
  narrative: 'No alto da torre do Observatório gira a Ampulheta de Eldoria. Cada grão é uma venda, e quem domina a moldura escolhe quantos grãos enxergar: os de ontem, os da semana, os do trimestre. Quem não escolhe, deixa a ampulheta escolher por ele.',
  artKey: 'hourglass',
  published: true,
  xpReward: 170,
  coinReward: 60,
  missions: [
    // ------------------------------------------------------------------ M1 integração
    {
      title: 'O Relógio das Molduras',
      briefing: 'O tesoureiro da torre quer o livro-caixa do reino com acumulados e médias que respeitem cada grupo. Junte o que você já sabe de agregação, CTE e JOIN com molduras explícitas.',
      difficulty: 'hard',
      exercises: [
        {
          dataset: K, difficulty: 'medium',
          prompt: 'O tesoureiro quer o livro-caixa diário do reino. Para cada dia com vendas, mostre dia (a data), faturamento_dia (soma das vendas do dia) e acumulado (soma do faturamento de todos os dias até aquele, inclusive).',
          expectedColumns: ['dia', 'faturamento_dia', 'acumulado'],
          solution: 'WITH d AS (SELECT sale_date AS dia, SUM(total) AS faturamento_dia FROM sales GROUP BY sale_date) SELECT dia, faturamento_dia, SUM(faturamento_dia) OVER (ORDER BY dia ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado FROM d',
          skills: ['sql.window-frame', 'sql.granularity', 'sql.cte'],
          hints: [
            'O resultado tem uma linha por dia, mas sales tem uma linha por venda e há dias com várias vendas.',
            'Primeiro reduza as vendas ao grão de dia (GROUP BY numa CTE). Só depois aplique a janela sobre esses totais diários.',
            'Sobre a CTE com dia e faturamento_dia, use SUM(faturamento_dia) OVER (ORDER BY dia ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW).',
          ],
          explanation: 'WITH d AS (SELECT sale_date AS dia, SUM(total) AS faturamento_dia FROM sales GROUP BY sale_date)\nSELECT dia, faturamento_dia,\n       SUM(faturamento_dia) OVER (ORDER BY dia ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado\nFROM d\n\nA janela roda depois do GROUP BY, por isso agregar por dia numa CTE e acumular por cima dá exatamente uma linha por dia. Aplicar a janela direto em sales devolveria uma linha por venda.',
          commonErrors: [
            { solution: 'SELECT sale_date AS dia, total AS faturamento_dia, SUM(total) OVER (ORDER BY sale_date) AS acumulado FROM sales', message: 'A janela foi aplicada direto nas vendas: o resultado tem uma linha por venda, não por dia, e o faturamento_dia mostra o valor de uma venda só. Agregue por dia antes de acumular.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Cada categoria quer saber em que ritmo chegou ao seu faturamento do semestre. Para cada categoria e cada mês em que ela vendeu, mostre category, mes (YYYY-MM), faturamento do mês e pct_acumulado: o faturamento acumulado da categoria até aquele mês como percentual do faturamento da categoria no semestre (0 a 100, arredondado a 2 casas).',
          expectedColumns: ['category', 'mes', 'faturamento', 'pct_acumulado'],
          solution: "WITH m AS (SELECT p.category, to_char(s.sale_date, 'YYYY-MM') AS mes, SUM(s.total) AS faturamento FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY 1, 2) SELECT category, mes, faturamento, ROUND(100.0 * SUM(faturamento) OVER (PARTITION BY category ORDER BY mes ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) / SUM(faturamento) OVER (PARTITION BY category), 2) AS pct_acumulado FROM m",
          skills: ['sql.window-frame', 'sql.window-partition', 'sql.share-of-total'],
          hints: [
            'A categoria vem de products, os valores e datas vêm de sales. São duas contas na mesma linha: o acumulado até o mês e o total do semestre.',
            'As duas somas usam janelas diferentes: uma com ORDER BY e moldura até a linha atual, outra só com PARTITION BY, que enxerga a partição inteira.',
            'Agregue por categoria e mês numa CTE e divida SUM(faturamento) OVER (PARTITION BY category ORDER BY mes ROWS ...) por SUM(faturamento) OVER (PARTITION BY category), multiplicando por 100.0.',
          ],
          explanation: "WITH m AS (SELECT p.category, to_char(s.sale_date, 'YYYY-MM') AS mes, SUM(s.total) AS faturamento\n           FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY 1, 2)\nSELECT category, mes, faturamento,\n       ROUND(100.0 * SUM(faturamento) OVER (PARTITION BY category ORDER BY mes ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)\n             / SUM(faturamento) OVER (PARTITION BY category), 2) AS pct_acumulado\nFROM m\n\nO numerador tem moldura até a linha atual; o denominador, sem ORDER BY, vale para a partição inteira. No último mês de cada categoria o percentual fecha em 100.",
          commonErrors: [
            { solution: "WITH m AS (SELECT p.category, to_char(s.sale_date, 'YYYY-MM') AS mes, SUM(s.total) AS faturamento FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY 1, 2) SELECT category, mes, faturamento, ROUND(100.0 * SUM(faturamento) OVER (PARTITION BY category ORDER BY mes) / SUM(faturamento) OVER (), 2) AS pct_acumulado FROM m", message: 'O denominador é o faturamento do reino inteiro (OVER () sem partição). O pedido é o percentual do semestre da própria categoria: use PARTITION BY category também no denominador.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O mestre de vendas quer suavizar a oscilação de cada vendedor. Para cada venda, mostre sale_id e media_3: a média do total das 3 últimas vendas do mesmo vendedor, contando a atual (ou das que existirem, nas primeiras vendas), na ordem de sale_date e sale_id, arredondada a 2 casas.',
          expectedColumns: ['sale_id', 'media_3'],
          solution: 'SELECT sale_id, ROUND(AVG(total) OVER (PARTITION BY seller_id ORDER BY sale_date, sale_id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_3 FROM sales',
          skills: ['sql.moving-average', 'sql.window-frame', 'sql.window-partition'],
          hints: [
            'A janela é por vendedor e conta vendas, não dias: o que importa é quantas linhas entram na média.',
            'Uma moldura ROWS conta linhas físicas. "As 3 últimas contando a atual" são a linha atual e as 2 anteriores.',
            'Use AVG(total) OVER (PARTITION BY seller_id ORDER BY sale_date, sale_id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) e arredonde.',
          ],
          explanation: 'SELECT sale_id,\n       ROUND(AVG(total) OVER (PARTITION BY seller_id ORDER BY sale_date, sale_id\n                              ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_3\nFROM sales\n\n2 PRECEDING mais a linha atual formam 3 linhas. Nas duas primeiras vendas de cada vendedor a moldura tem menos linhas e o AVG usa só as que existem, como o enunciado permite.',
          commonErrors: [
            { solution: 'SELECT sale_id, ROUND(AVG(total) OVER (PARTITION BY seller_id ORDER BY sale_date, sale_id ROWS BETWEEN 3 PRECEDING AND CURRENT ROW), 2) AS media_3 FROM sales', message: '3 PRECEDING mais a linha atual são 4 vendas. Para as 3 últimas contando a atual, a moldura é ROWS BETWEEN 2 PRECEDING AND CURRENT ROW.' },
            { solution: 'SELECT sale_id, ROUND(AVG(total) OVER (ORDER BY sale_date, sale_id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_3 FROM sales', message: 'Sem PARTITION BY seller_id, a média mistura vendas de vendedores diferentes que aconteceram em sequência no reino.' },
          ],
        },
        {
          kind: 'answer', format: 'number',
          prompt: 'Um analista rodou AVG(faturamento) OVER (ORDER BY mes ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING) sobre a tabela abaixo. Qual valor aparece na linha de 2026-01? Responda com 2 casas decimais.',
          context: { table: MONTHLY_TABLE },
          answers: [6158.8, '6158,80'],
          explanation: 'Em janeiro não existe linha anterior, então a moldura tem só 2 linhas: janeiro e fevereiro. AVG divide pela quantidade de linhas presentes: (6474,80 + 5842,80) / 2 = 6158,80. A moldura centrada só tem 3 linhas a partir de fevereiro.',
          skills: ['sql.window-frame', 'sql.moving-average', 'sql.interpretation'],
          hints: [
            'Olhe quais linhas cabem na moldura quando a linha atual é a primeira da tabela.',
            '1 PRECEDING não existe para janeiro. A moldura não inventa uma linha vazia: ela simplesmente fica menor.',
            'Some janeiro e fevereiro e divida pelo número de linhas que realmente estão na moldura.',
          ],
          commonErrors: [
            { answer: 4105.87, message: 'Você dividiu por 3, como se houvesse uma linha vazia antes de janeiro. AVG divide só pelas linhas presentes na moldura, que em janeiro são 2.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Para cada loja e cada mês em que ela vendeu, mostre store_id, mes (YYYY-MM), faturamento e media_anteriores: a média do faturamento da loja nos meses anteriores em que ela vendeu, sem contar o mês atual (arredondada a 2 casas). No primeiro mês de cada loja, media_anteriores fica NULL.',
          expectedColumns: ['store_id', 'mes', 'faturamento', 'media_anteriores'],
          solution: `${STORE_MONTHS} SELECT store_id, mes, faturamento, ROUND(AVG(faturamento) OVER (PARTITION BY store_id ORDER BY mes ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 2) AS media_anteriores FROM m`,
          skills: ['sql.window-frame', 'sql.window-agg', 'sql.window-partition'],
          hints: [
            'A comparação é de cada mês contra o histórico da própria loja, excluindo o mês que está sendo comparado.',
            'A moldura pode terminar antes da linha atual: o fim não precisa ser CURRENT ROW. Uma moldura vazia faz o AVG devolver NULL.',
            'Depois de agregar loja e mês, use AVG(faturamento) OVER (PARTITION BY store_id ORDER BY mes ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING).',
          ],
          explanation: `${STORE_MONTHS}\nSELECT store_id, mes, faturamento,\n       ROUND(AVG(faturamento) OVER (PARTITION BY store_id ORDER BY mes\n                                    ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 2) AS media_anteriores\nFROM m\n\nA moldura termina em 1 PRECEDING, então o mês atual nunca entra na própria média. No primeiro mês a moldura está vazia e o AVG devolve NULL, exatamente o pedido.`,
          commonErrors: [
            { solution: `${STORE_MONTHS} SELECT store_id, mes, faturamento, ROUND(AVG(faturamento) OVER (PARTITION BY store_id ORDER BY mes), 2) AS media_anteriores FROM m`, message: 'A moldura padrão vai até a linha atual, então o mês atual entra na média com que ele mesmo é comparado. Termine a moldura em 1 PRECEDING.' },
          ],
        },
        {
          dataset: K, ordered: true,
          prompt: 'O cronista registra cada venda recorde do reino: uma venda é recorde quando seu total é estritamente maior que o de todas as vendas anteriores (a primeira venda do semestre conta como recorde). Mostre sale_id, sale_date e total das vendas recorde, em ordem cronológica por sale_date e sale_id, que também define quem veio antes em dias com várias vendas.',
          expectedColumns: ['sale_id', 'sale_date', 'total'],
          solution: 'WITH r AS (SELECT sale_id, sale_date, total, MAX(total) OVER (ORDER BY sale_date, sale_id ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS recorde_anterior FROM sales) SELECT sale_id, sale_date, total FROM r WHERE recorde_anterior IS NULL OR total > recorde_anterior ORDER BY sale_date, sale_id',
          skills: ['sql.window-frame', 'sql.null-logic', 'sql.cte'],
          hints: [
            'Para cada venda, você precisa do maior total entre todas as vendas que vieram antes dela, sem contar ela mesma.',
            'MAX com uma moldura que termina em 1 PRECEDING devolve o recorde anterior. Na primeira venda essa moldura está vazia e o resultado é NULL.',
            'Calcule o recorde anterior numa CTE e filtre fora dela: WHERE recorde_anterior IS NULL OR total > recorde_anterior, ordenando por sale_date, sale_id.',
          ],
          explanation: 'WITH r AS (SELECT sale_id, sale_date, total,\n                  MAX(total) OVER (ORDER BY sale_date, sale_id\n                                   ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS recorde_anterior\n           FROM sales)\nSELECT sale_id, sale_date, total FROM r\nWHERE recorde_anterior IS NULL OR total > recorde_anterior\nORDER BY sale_date, sale_id\n\nA venda 95 empata com o recorde de 1500 e não entra: o critério é estritamente maior. Sem o IS NULL, a primeira venda some, porque comparar com NULL nunca é verdadeiro.',
          commonErrors: [
            { solution: 'WITH r AS (SELECT sale_id, sale_date, total, MAX(total) OVER (ORDER BY sale_date, sale_id ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS recorde_anterior FROM sales) SELECT sale_id, sale_date, total FROM r WHERE recorde_anterior IS NULL OR total >= recorde_anterior ORDER BY sale_date, sale_id', message: 'Com >=, uma venda que só iguala o recorde (a 95, de 1500) também entra. O enunciado pede estritamente maior.' },
            { solution: 'WITH r AS (SELECT sale_id, sale_date, total, MAX(total) OVER (ORDER BY sale_date, sale_id ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS recorde_anterior FROM sales) SELECT sale_id, sale_date, total FROM r WHERE total > recorde_anterior ORDER BY sale_date, sale_id', message: 'A primeira venda tem recorde_anterior NULL, e total > NULL não é verdadeiro. Trate o NULL explicitamente para que ela conte como recorde.' },
          ],
        },
      ],
    },
    // ------------------------------------------------------------------ M2 dados problemáticos
    {
      title: 'Buracos na Linha do Tempo',
      briefing: 'A ampulheta tem grãos faltando: meses em que uma loja não vendeu nada, dias com várias vendas, devoluções registradas depois do fim do semestre. LAG e molduras confiam cegamente nas linhas que existem.',
      difficulty: 'hard',
      exercises: [
        {
          dataset: K,
          prompt: 'O conselho quer comparar cada loja com o mês imediatamente anterior do calendário, inclusive quando a loja não vendeu. Para todas as 6 lojas e todos os meses de janeiro a junho de 2026 (36 linhas), mostre store_id, mes (YYYY-MM), faturamento (0 se não houve venda) e mes_anterior (o faturamento do mês anterior, também 0 se não houve venda; NULL em janeiro).',
          context: { text: GRID_TEXT },
          expectedColumns: ['store_id', 'mes', 'faturamento', 'mes_anterior'],
          solution: `${GRID} SELECT store_id, to_char(m, 'YYYY-MM') AS mes, fat AS faturamento, LAG(fat) OVER (PARTITION BY store_id ORDER BY m) AS mes_anterior FROM g`,
          skills: ['sql.lag-lead', 'sql.left-join', 'sql.coalesce'],
          hints: [
            'Algumas lojas pulam meses. Se o mês não existe como linha, LAG pega o último mês que existe, que pode estar dois meses atrás.',
            'Monte primeiro a grade completa loja x mês, preencha com 0 o que não teve venda e só então aplique LAG.',
            'Use as CTEs: meses (generate_series), grade (stores CROSS JOIN meses), f (soma por loja e mês) e g (grade LEFT JOIN f com COALESCE). Depois LAG(fat) OVER (PARTITION BY store_id ORDER BY m).',
          ],
          explanation: `${GRID}\nSELECT store_id, to_char(m, 'YYYY-MM') AS mes, fat AS faturamento,\n       LAG(fat) OVER (PARTITION BY store_id ORDER BY m) AS mes_anterior\nFROM g\n\nCom a grade, a loja 6 tem uma linha de março com 0 e abril passa a ser comparado com março, não com fevereiro. LAG anda por linhas, então quem garante que a linha anterior é o mês anterior é a grade.`,
          commonErrors: [
            { solution: `${STORE_MONTHS} SELECT store_id, mes, faturamento, LAG(faturamento) OVER (PARTITION BY store_id ORDER BY mes) AS mes_anterior FROM m`, message: 'Sem a grade de meses, os meses sem venda não existem: faltam linhas e a loja 6 compara abril com fevereiro. Gere o calendário e junte as vendas com LEFT JOIN.' },
          ],
        },
        {
          dataset: K,
          prompt: 'A média móvel de 3 meses do reino só deve ser publicada quando houver 3 meses na janela. Para cada mês, mostre mes (YYYY-MM) e media_movel_3: a média do faturamento do mês e dos 2 anteriores, arredondada a 2 casas, ou NULL quando a janela tiver menos de 3 meses.',
          expectedColumns: ['mes', 'media_movel_3'],
          solution: `${MONTHS} SELECT mes, CASE WHEN COUNT(*) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) = 3 THEN ROUND(AVG(faturamento) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) END AS media_movel_3 FROM m`,
          skills: ['sql.moving-average', 'sql.window-frame', 'sql.case'],
          hints: [
            'Nos dois primeiros meses a moldura de 3 linhas está incompleta, e o AVG calcula do mesmo jeito com o que tiver.',
            'Você pode medir o tamanho da moldura com COUNT(*) usando exatamente a mesma janela da média.',
            'CASE WHEN COUNT(*) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) = 3 THEN ROUND(AVG(...) OVER (mesma janela), 2) END.',
          ],
          explanation: `${MONTHS}\nSELECT mes,\n       CASE WHEN COUNT(*) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) = 3\n            THEN ROUND(AVG(faturamento) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2)\n       END AS media_movel_3\nFROM m\n\nO COUNT na mesma moldura diz quantas linhas a média usou. Sem essa verificação, janeiro e fevereiro aparecem com médias de 1 e 2 meses, que não são comparáveis com as demais. Uma alternativa equivalente é ROW_NUMBER() >= 3.`,
          commonErrors: [
            { solution: `${MONTHS} SELECT mes, ROUND(AVG(faturamento) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_movel_3 FROM m`, message: 'Janeiro e fevereiro saíram com médias de 1 e 2 meses. O requisito é NULL quando a janela não tem 3 meses: confira o tamanho da moldura com COUNT(*).' },
          ],
        },
        {
          dataset: K,
          prompt: 'Agora a variação mensal de cada loja, mês a mês do calendário. Para as 36 combinações loja x mês de janeiro a junho, mostre store_id, mes (YYYY-MM) e variacao_pct = 100 * (atual - anterior) / anterior, arredondada a 2 casas, onde meses sem venda valem 0. Deixe NULL em janeiro e quando o mês anterior for 0, pois não existe variação percentual sobre zero.',
          context: { text: GRID_TEXT },
          expectedColumns: ['store_id', 'mes', 'variacao_pct'],
          solution: `${GRID}, v AS (SELECT store_id, m, fat, LAG(fat) OVER (PARTITION BY store_id ORDER BY m) AS ant FROM g) SELECT store_id, to_char(m, 'YYYY-MM') AS mes, ROUND(100.0 * (fat - ant) / NULLIF(ant, 0), 2) AS variacao_pct FROM v`,
          skills: ['sql.growth', 'sql.coalesce', 'sql.lag-lead'],
          hints: [
            'Dois problemas aparecem juntos: meses que não existem como linha e meses com faturamento 0 no denominador.',
            'A grade completa resolve os meses ausentes. NULLIF(valor, 0) transforma o zero em NULL, e qualquer divisão por NULL dá NULL em vez de erro.',
            'Calcule ant = LAG(fat) OVER (PARTITION BY store_id ORDER BY m) sobre a grade e use ROUND(100.0 * (fat - ant) / NULLIF(ant, 0), 2).',
          ],
          explanation: `${GRID},\nv AS (SELECT store_id, m, fat, LAG(fat) OVER (PARTITION BY store_id ORDER BY m) AS ant FROM g)\nSELECT store_id, to_char(m, 'YYYY-MM') AS mes,\n       ROUND(100.0 * (fat - ant) / NULLIF(ant, 0), 2) AS variacao_pct\nFROM v\n\nA loja 6 em abril compara com um março zerado: NULLIF evita a divisão por zero e devolve NULL. A loja 5 em junho cai para 0 e mostra -100%, uma queda real que só aparece com a grade.`,
          commonErrors: [
            { solution: `${STORE_MONTHS}, v AS (SELECT store_id, mes, faturamento, LAG(faturamento) OVER (PARTITION BY store_id ORDER BY mes) AS ant FROM m) SELECT store_id, mes, ROUND(100.0 * (faturamento - ant) / NULLIF(ant, 0), 2) AS variacao_pct FROM v`, message: 'Sem a grade, os meses sem venda somem: a loja 6 compara abril com fevereiro e a queda de 100% da loja 5 em junho não aparece. Monte a grade loja x mês antes do LAG.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'A consulta SELECT sale_id, sale_date, SUM(total) OVER (ORDER BY sale_date) AS acumulado FROM sales mostra o mesmo acumulado, 895.50, para as vendas 2 e 3, ambas de 2026-01-04 (a venda 1, de 136.50, foi em 2026-01-03). Por quê?',
          options: [
            'Com ORDER BY e sem moldura explícita, a moldura padrão é RANGE até a linha atual, que inclui todas as linhas com a mesma sale_date (os pares). As duas vendas do dia veem o dia inteiro.',
            'O PostgreSQL ordena linhas empatadas de forma aleatória e, por coincidência, somou as duas na mesma ordem.',
            'SUM em janela sempre soma a partição inteira quando não há PARTITION BY.',
            'As vendas 2 e 3 têm o mesmo total, por isso o acumulado não mudou.',
          ],
          correct: 0,
          explanation: 'A moldura padrão com ORDER BY é RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, e RANGE trata linhas com o mesmo valor de ordenação como pares: todas entram juntas. Por isso 136,50 + 294,00 + 465,00 = 895,50 nas duas. Para um acumulado venda a venda, use ROWS ou desempate com sale_id.',
          skills: ['sql.window-frame', 'sql.ties'],
          hints: [
            'Compare o valor 895.50 com a soma das três primeiras vendas do semestre.',
            'Quando a consulta não declara a moldura, existe uma moldura padrão. Pense em como ela trata linhas com a mesma data.',
            'RANGE agrupa pares, ou seja, linhas com o mesmo valor no ORDER BY da janela. ROWS conta linha a linha.',
          ],
          commonErrors: [
            { option: 1, message: 'A ordem entre empatados até pode variar, mas o valor igual não é coincidência: a moldura padrão RANGE inclui de propósito todos os pares da mesma data.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O caixa fecha no fim do dia. Para cada venda, mostre sale_id e acumulado_fim_dia: o faturamento acumulado do reino até o fim do dia daquela venda, ou seja, incluindo todas as vendas do mesmo dia, mesmo as de sale_id maior.',
          expectedColumns: ['sale_id', 'acumulado_fim_dia'],
          solution: 'SELECT sale_id, SUM(total) OVER (ORDER BY sale_date RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado_fim_dia FROM sales',
          skills: ['sql.window-frame', 'sql.ties'],
          hints: [
            'Duas vendas do mesmo dia devem mostrar o mesmo valor: o fechamento daquele dia.',
            'Aqui o comportamento de pares do RANGE é exatamente o que você quer. Desempatar por sale_id estragaria o requisito.',
            'Ordene a janela só por sale_date e use RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW (que também é a moldura padrão).',
          ],
          explanation: 'SELECT sale_id,\n       SUM(total) OVER (ORDER BY sale_date RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado_fim_dia\nFROM sales\n\nCom RANGE, todas as vendas da mesma data são pares e entram juntas na moldura, então cada venda vê o dia inteiro. Escrever a moldura explicitamente deixa claro que o empate é intencional.',
          commonErrors: [
            { solution: 'SELECT sale_id, SUM(total) OVER (ORDER BY sale_date, sale_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado_fim_dia FROM sales', message: 'Com desempate por sale_id e ROWS, a primeira venda de um dia não enxerga as seguintes do mesmo dia. O pedido é o acumulado até o fim do dia: deixe os pares do RANGE entrarem juntos.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O caixa líquido do reino: reembolsos saem do caixa no mês da devolução (returned_on), e uma devolução foi registrada em julho, depois da última venda. Para cada mês de janeiro a julho de 2026 (7 linhas), mostre mes (YYYY-MM), liquido_mes (vendas do mês menos reembolsos do mês, tratando ausência como 0) e liquido_acumulado (soma do liquido_mes até aquele mês).',
          context: { text: "generate_series(DATE '2026-01-01', DATE '2026-07-01', INTERVAL '1 month') gera os 7 meses. Agregue vendas e reembolsos separadamente por mês antes de juntar." },
          expectedColumns: ['mes', 'liquido_mes', 'liquido_acumulado'],
          solution: "WITH meses AS (SELECT generate_series(DATE '2026-01-01', DATE '2026-07-01', INTERVAL '1 month')::date AS m), v AS (SELECT date_trunc('month', sale_date)::date AS m, SUM(total) AS vendas FROM sales GROUP BY 1), r AS (SELECT date_trunc('month', returned_on)::date AS m, SUM(refund) AS reembolsos FROM returns GROUP BY 1), l AS (SELECT meses.m, COALESCE(v.vendas, 0) - COALESCE(r.reembolsos, 0) AS liquido_mes FROM meses LEFT JOIN v ON v.m = meses.m LEFT JOIN r ON r.m = meses.m) SELECT to_char(m, 'YYYY-MM') AS mes, liquido_mes, SUM(liquido_mes) OVER (ORDER BY m ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS liquido_acumulado FROM l",
          skills: ['sql.window-frame', 'sql.cte-chain', 'sql.coalesce'],
          hints: [
            'Julho não tem vendas, só um reembolso. Uma consulta que parte das vendas nunca vai gerar a linha de julho.',
            'Parta de um calendário de 7 meses e junte vendas e reembolsos, cada um já agregado por mês, com LEFT JOIN. COALESCE transforma ausência em 0.',
            'Com uma CTE l (mês, liquido_mes), finalize com SUM(liquido_mes) OVER (ORDER BY m ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW).',
          ],
          explanation: "WITH meses AS (SELECT generate_series(DATE '2026-01-01', DATE '2026-07-01', INTERVAL '1 month')::date AS m),\nv AS (SELECT date_trunc('month', sale_date)::date AS m, SUM(total) AS vendas FROM sales GROUP BY 1),\nr AS (SELECT date_trunc('month', returned_on)::date AS m, SUM(refund) AS reembolsos FROM returns GROUP BY 1),\nl AS (SELECT meses.m, COALESCE(v.vendas, 0) - COALESCE(r.reembolsos, 0) AS liquido_mes\n      FROM meses LEFT JOIN v ON v.m = meses.m LEFT JOIN r ON r.m = meses.m)\nSELECT to_char(m, 'YYYY-MM') AS mes, liquido_mes,\n       SUM(liquido_mes) OVER (ORDER BY m ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS liquido_acumulado\nFROM l\n\nO calendário garante a linha de julho, cujo líquido é negativo (-54,60). Partindo das vendas, julho some e o acumulado final fica maior do que o caixa real.",
          commonErrors: [
            { solution: "WITH v AS (SELECT date_trunc('month', sale_date)::date AS m, SUM(total) AS vendas FROM sales GROUP BY 1), r AS (SELECT date_trunc('month', returned_on)::date AS m, SUM(refund) AS reembolsos FROM returns GROUP BY 1), l AS (SELECT v.m, v.vendas - COALESCE(r.reembolsos, 0) AS liquido_mes FROM v LEFT JOIN r ON r.m = v.m) SELECT to_char(m, 'YYYY-MM') AS mes, liquido_mes, SUM(liquido_mes) OVER (ORDER BY m) AS liquido_acumulado FROM l", message: 'Partindo dos meses com venda, julho desaparece e o reembolso registrado nele nunca sai do caixa. Comece de um calendário de janeiro a julho.' },
          ],
        },
      ],
    },
    // ------------------------------------------------------------------ M3 erro não óbvio
    {
      title: 'Lentes Rachadas',
      briefing: 'Os aprendizes do observatório entregaram consultas que rodam sem erro e mostram números plausíveis. Mesmo assim, estão erradas. Encontre a rachadura em cada lente e corrija.',
      difficulty: 'hard',
      exercises: [
        {
          dataset: K,
          prompt: 'Um aprendiz quis numerar as vendas de cada loja em ordem cronológica (n_venda: 1, 2, 3...) com a consulta abaixo, mas duas lojas mostram números repetidos. Corrija para que cada venda tenha um número único dentro da loja, desempatando vendas do mesmo dia por sale_id. Mostre sale_id e n_venda.',
          context: { code: { language: 'sql', source: 'SELECT sale_id,\n       COUNT(*) OVER (PARTITION BY store_id ORDER BY sale_date) AS n_venda\nFROM sales' } },
          expectedColumns: ['sale_id', 'n_venda'],
          solution: 'SELECT sale_id, COUNT(*) OVER (PARTITION BY store_id ORDER BY sale_date, sale_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS n_venda FROM sales',
          skills: ['sql.debug', 'sql.window-frame', 'sql.ties'],
          hints: [
            'Procure lojas com duas vendas na mesma data: são elas que recebem o número repetido.',
            'Sem moldura explícita, COUNT usa RANGE, que coloca as vendas do mesmo dia juntas na moldura. As duas contam uma à outra.',
            'Acrescente sale_id ao ORDER BY da janela e declare ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW (ROW_NUMBER com o mesmo ORDER BY também resolve).',
          ],
          explanation: 'SELECT sale_id,\n       COUNT(*) OVER (PARTITION BY store_id ORDER BY sale_date, sale_id\n                      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS n_venda\nFROM sales\n\nNa loja 6, as vendas 31 e 32 são de 2026-02-14 e o COUNT original deu o mesmo número às duas, porque RANGE inclui os pares. Com sale_id no ORDER BY e ROWS, a contagem avança uma linha por vez.',
          commonErrors: [
            { solution: 'SELECT sale_id, COUNT(*) OVER (PARTITION BY store_id ORDER BY sale_date) AS n_venda FROM sales', message: 'Esta é a consulta original: vendas da mesma loja no mesmo dia continuam com o mesmo número, porque a moldura padrão RANGE inclui os pares.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O tesoureiro pediu a soma do faturamento do reino nos últimos 7 dias corridos (o dia e os 6 anteriores) para cada dia com vendas. O aprendiz entregou a consulta abaixo, mas como há dias sem venda, "6 linhas antes" muitas vezes alcança semanas atrás. Corrija. Mostre dia e soma_7_dias.',
          context: {
            code: { language: 'sql', source: 'WITH d AS (SELECT sale_date AS dia, SUM(total) AS fat FROM sales GROUP BY sale_date)\nSELECT dia,\n       SUM(fat) OVER (ORDER BY dia ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS soma_7_dias\nFROM d' },
            text: "Em PostgreSQL, uma moldura RANGE sobre uma coluna date aceita deslocamentos em tempo, como RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW.",
          },
          expectedColumns: ['dia', 'soma_7_dias'],
          solution: "WITH d AS (SELECT sale_date AS dia, SUM(total) AS fat FROM sales GROUP BY sale_date) SELECT dia, SUM(fat) OVER (ORDER BY dia RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW) AS soma_7_dias FROM d",
          skills: ['sql.debug', 'sql.window-frame', 'sql.date-math'],
          hints: [
            'Compare em uma data qualquer quais dias entram na moldura: são 7 linhas ou 7 dias do calendário?',
            'ROWS conta linhas; RANGE com deslocamento mede distância no valor do ORDER BY, que aqui é uma data.',
            "Troque a moldura por RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW, mantendo a agregação diária.",
          ],
          explanation: "WITH d AS (SELECT sale_date AS dia, SUM(total) AS fat FROM sales GROUP BY sale_date)\nSELECT dia,\n       SUM(fat) OVER (ORDER BY dia RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW) AS soma_7_dias\nFROM d\n\nRANGE com intervalo inclui só os dias entre dia - 6 e dia, existam quantas linhas existirem. Em 2026-01-10, por exemplo, ROWS somava desde 2026-01-03, mas a janela de 7 dias começa em 2026-01-04.",
          commonErrors: [
            { solution: 'WITH d AS (SELECT sale_date AS dia, SUM(total) AS fat FROM sales GROUP BY sale_date) SELECT dia, SUM(fat) OVER (ORDER BY dia ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS soma_7_dias FROM d', message: 'Esta é a consulta original: ROWS BETWEEN 6 PRECEDING pega as 6 linhas anteriores, que podem estar a semanas de distância quando há dias sem venda.' },
            { solution: "SELECT sale_date AS dia, SUM(total) OVER (ORDER BY sale_date RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW) AS soma_7_dias FROM sales", message: 'A moldura está certa, mas sem agregar por dia o resultado tem uma linha por venda, com dias repetidos. Mantenha a CTE diária.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Para comparar cada loja com o mês anterior em que ela vendeu, o aprendiz escreveu a consulta abaixo. Os números parecem razoáveis, mas o primeiro mês de cada loja (a partir da loja 2) mostra um valor que não é dela. Corrija. Mostre store_id, mes, faturamento e anterior (NULL no primeiro mês de cada loja).',
          context: { code: { language: 'sql', source: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento\n           FROM sales GROUP BY 1, 2)\nSELECT store_id, mes, faturamento,\n       LAG(faturamento) OVER (ORDER BY store_id, mes) AS anterior\nFROM m" } },
          expectedColumns: ['store_id', 'mes', 'faturamento', 'anterior'],
          solution: `${STORE_MONTHS} SELECT store_id, mes, faturamento, LAG(faturamento) OVER (PARTITION BY store_id ORDER BY mes) AS anterior FROM m`,
          skills: ['sql.debug', 'sql.lag-lead', 'sql.window-partition'],
          hints: [
            'Olhe a linha de janeiro da loja 2: de onde vem o valor de anterior?',
            'Ordenar por store_id não separa as lojas: a janela continua sendo uma só, e LAG atravessa a fronteira entre elas.',
            'Troque ORDER BY store_id, mes por PARTITION BY store_id ORDER BY mes dentro do OVER.',
          ],
          explanation: `${STORE_MONTHS}\nSELECT store_id, mes, faturamento,\n       LAG(faturamento) OVER (PARTITION BY store_id ORDER BY mes) AS anterior\nFROM m\n\nNa versão original, janeiro da loja 2 recebia junho da loja 1, porque as lojas estavam só ordenadas, não separadas. PARTITION BY reinicia a janela e deixa o primeiro mês de cada loja com NULL.`,
          commonErrors: [
            { solution: `${STORE_MONTHS} SELECT store_id, mes, faturamento, LAG(faturamento) OVER (ORDER BY store_id, mes) AS anterior FROM m`, message: 'Esta é a consulta original: sem PARTITION BY, o LAG do primeiro mês de uma loja pega o último mês da loja anterior.' },
          ],
        },
        {
          kind: 'choice',
          prompt: "Um relatório agrupa as vendas por to_char(sale_date, 'Mon') (Jan, Feb, Mar...) e calcula AVG(faturamento) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW). A média móvel de junho (Jun) saiu calculada com abril, fevereiro e junho. O que aconteceu?",
          options: [
            'O ORDER BY da janela ordena o texto do nome do mês em ordem alfabética (Apr, Feb, Jan, Jun, Mar, May), então as "2 linhas anteriores" não são os meses anteriores.',
            'ROWS BETWEEN 2 PRECEDING ignora os meses com faturamento menor.',
            'A média móvel precisa de PARTITION BY mes para respeitar o calendário.',
            "to_char com 'Mon' devolve meses em inglês, e o PostgreSQL não consegue ordenar texto em inglês.",
          ],
          correct: 0,
          explanation: "A janela ordena pelo valor da coluna, e o nome do mês é texto: Apr < Feb < Jan < Jun < Mar < May. Junho fica depois de Feb e Jan na ordem alfabética, e a moldura pega vizinhos errados. Ordene por uma data (date_trunc) ou por 'YYYY-MM', que é ordenável como texto.",
          skills: ['sql.debug', 'sql.window-frame', 'sql.date-trunc'],
          hints: [
            'Escreva os nomes Jan a Jun e coloque-os em ordem alfabética.',
            'A moldura ROWS pega as linhas anteriores na ordem definida pelo ORDER BY da janela, qualquer que seja essa ordem.',
            "Pense em qual formato de mês ordena igual ao calendário: 'Mon' ou 'YYYY-MM'.",
          ],
          commonErrors: [
            { option: 2, message: 'PARTITION BY mes criaria uma janela por mês, com uma linha só em cada. O problema está na ordenação textual do nome do mês.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O aprendiz quis o faturamento acumulado do reino mês a mês, com uma linha por mês, e entregou a consulta abaixo. O resultado tem dezenas de linhas por mês. Corrija para que saiam 6 linhas: mes (YYYY-MM) e acumulado (faturamento de janeiro até o fim daquele mês).',
          context: { code: { language: 'sql', source: "SELECT DISTINCT to_char(sale_date, 'YYYY-MM') AS mes,\n       SUM(total) OVER (ORDER BY to_char(sale_date, 'YYYY-MM')\n                        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado\nFROM sales" } },
          expectedColumns: ['mes', 'acumulado'],
          solution: `${MONTHS} SELECT mes, SUM(faturamento) OVER (ORDER BY mes ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado FROM m`,
          skills: ['sql.debug', 'sql.granularity', 'sql.window-frame'],
          hints: [
            'O DISTINCT só remove linhas idênticas. Cada venda tem um acumulado diferente, então nada é removido.',
            'A janela foi aplicada no grão de venda. Para uma linha por mês, o grão precisa mudar antes da janela.',
            'Agregue o faturamento por mês numa CTE e acumule sobre ela com SUM(faturamento) OVER (ORDER BY mes ...).',
          ],
          explanation: `${MONTHS}\nSELECT mes, SUM(faturamento) OVER (ORDER BY mes ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado\nFROM m\n\nCom ROWS sobre as vendas, cada venda tem um acumulado próprio e o DISTINCT não junta nada. Mudar o grão para mês antes da janela é a correção robusta; não dependa do DISTINCT para consertar granularidade.`,
          commonErrors: [
            { solution: "SELECT DISTINCT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) OVER (ORDER BY to_char(sale_date, 'YYYY-MM') ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado FROM sales", message: 'Esta é a consulta original: com ROWS no grão de venda, cada venda gera um acumulado diferente e o DISTINCT não reduz a uma linha por mês.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O conselho quer ver que percentual do faturamento do semestre o reino já tinha alcançado ao fim de cada mês. A consulta abaixo mostra 100 em todas as linhas. Corrija. Mostre mes (YYYY-MM) e pct_acumulado (0 a 100, arredondado a 2 casas).',
          context: { code: { language: 'sql', source: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1)\nSELECT mes,\n       ROUND(100.0 * SUM(faturamento) OVER (ORDER BY mes)\n             / SUM(faturamento) OVER (ORDER BY mes), 2) AS pct_acumulado\nFROM m" } },
          expectedColumns: ['mes', 'pct_acumulado'],
          solution: `${MONTHS} SELECT mes, ROUND(100.0 * SUM(faturamento) OVER (ORDER BY mes) / SUM(faturamento) OVER (), 2) AS pct_acumulado FROM m`,
          skills: ['sql.debug', 'sql.share-of-total', 'sql.window-frame'],
          hints: [
            'Numerador e denominador estão usando exatamente a mesma janela. O que acontece com qualquer número dividido por ele mesmo?',
            'O denominador deve ser o total do semestre, igual em todas as linhas. Uma janela sem ORDER BY enxerga todas as linhas.',
            'Mantenha o numerador e troque o denominador por SUM(faturamento) OVER ().',
          ],
          explanation: `${MONTHS}\nSELECT mes,\n       ROUND(100.0 * SUM(faturamento) OVER (ORDER BY mes) / SUM(faturamento) OVER (), 2) AS pct_acumulado\nFROM m\n\nCom ORDER BY nas duas janelas, numerador e denominador eram o mesmo acumulado e a razão era sempre 1. O ORDER BY transforma a soma em acumulado; sem ele, OVER () dá o total fixo.`,
          commonErrors: [
            { solution: `${MONTHS} SELECT mes, ROUND(100.0 * faturamento / SUM(faturamento) OVER (), 2) AS pct_acumulado FROM m`, message: 'Este é o percentual de cada mês isolado, não o acumulado. O numerador precisa somar de janeiro até o mês atual.' },
          ],
        },
      ],
    },
    // ------------------------------------------------------------------ M4 decisão técnica
    {
      title: 'A Escolha do Relojoeiro',
      briefing: 'O relojoeiro da torre impõe restrições: sem criar linhas novas, sem auto-joins, uma passada só. Cada pedido tem mais de um caminho, e só alguns respeitam as regras dele.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'choice',
          prompt: 'Você tem uma linha por loja e mês com vendas (m é o primeiro dia do mês, tipo date), e algumas lojas pulam meses. O relojoeiro quer a soma dos últimos 3 meses do calendário (o mês e os 2 anteriores) sem criar linhas para os meses vazios. Qual moldura atende?',
          options: [
            "SUM(fat) OVER (PARTITION BY store_id ORDER BY m RANGE BETWEEN INTERVAL '2 months' PRECEDING AND CURRENT ROW)",
            'SUM(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)',
            'SUM(fat) OVER (PARTITION BY store_id ORDER BY m)',
            "SUM(fat) OVER (PARTITION BY store_id, m RANGE BETWEEN INTERVAL '2 months' PRECEDING AND CURRENT ROW)",
          ],
          correct: 0,
          explanation: 'RANGE com intervalo mede a distância no calendário: entram só os meses entre m - 2 meses e m, mesmo que algum deles não exista como linha. ROWS 2 PRECEDING pegaria as duas linhas anteriores, que podem estar mais longe. Sem moldura, a soma acumula desde o início, e PARTITION BY m isola cada mês.',
          skills: ['sql.window-frame', 'sql.date-math'],
          hints: [
            'A restrição proíbe a grade de meses. Então a moldura precisa saber medir distância em tempo.',
            'ROWS conta linhas presentes; RANGE com deslocamento compara valores do ORDER BY.',
            'Procure a opção cuja moldura usa um intervalo de calendário e cuja partição é só a loja.',
          ],
          commonErrors: [
            { option: 1, message: 'ROWS BETWEEN 2 PRECEDING pega as duas linhas anteriores. Se a loja pulou um mês, uma delas está 3 meses atrás. Sem a grade, só RANGE com intervalo respeita o calendário.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Implemente a decisão anterior. Para cada loja e cada mês em que ela vendeu, mostre store_id, mes (YYYY-MM) e soma_3_meses: o faturamento da loja no mês e nos 2 meses anteriores do calendário, sem criar linhas para meses sem venda.',
          expectedColumns: ['store_id', 'mes', 'soma_3_meses'],
          solution: "WITH m AS (SELECT store_id, date_trunc('month', sale_date)::date AS m, SUM(total) AS fat FROM sales GROUP BY 1, 2) SELECT store_id, to_char(m, 'YYYY-MM') AS mes, SUM(fat) OVER (PARTITION BY store_id ORDER BY m RANGE BETWEEN INTERVAL '2 months' PRECEDING AND CURRENT ROW) AS soma_3_meses FROM m",
          skills: ['sql.window-frame', 'sql.date-trunc', 'sql.date-math'],
          hints: [
            'Para medir distância em meses, a coluna do ORDER BY precisa ser uma data, não o texto YYYY-MM.',
            "Agregue por loja e date_trunc('month', sale_date)::date. A moldura RANGE com INTERVAL '2 months' faz o resto.",
            "SUM(fat) OVER (PARTITION BY store_id ORDER BY m RANGE BETWEEN INTERVAL '2 months' PRECEDING AND CURRENT ROW), formatando m com to_char só no SELECT final.",
          ],
          explanation: "WITH m AS (SELECT store_id, date_trunc('month', sale_date)::date AS m, SUM(total) AS fat FROM sales GROUP BY 1, 2)\nSELECT store_id, to_char(m, 'YYYY-MM') AS mes,\n       SUM(fat) OVER (PARTITION BY store_id ORDER BY m\n                      RANGE BETWEEN INTERVAL '2 months' PRECEDING AND CURRENT ROW) AS soma_3_meses\nFROM m\n\nNa loja 6, abril soma só fevereiro e abril (março não existe), e janeiro fica de fora por estar a 3 meses. Com ROWS, janeiro entraria indevidamente. RANGE com intervalo só funciona com ORDER BY em data, não em texto.",
          commonErrors: [
            { solution: `${STORE_MONTHS} SELECT store_id, mes, SUM(faturamento) OVER (PARTITION BY store_id ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS soma_3_meses FROM m`, message: 'ROWS pega as 2 linhas anteriores. Na loja 6, abril soma janeiro, que está fora da janela de 3 meses porque março não teve venda. Use RANGE com INTERVAL sobre uma data.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Cada venda deve ser comparada com o desempenho típico do seu vendedor, sem que ela mesma puxe a média. Para cada venda, mostre sale_id, total e media_outras: a média do total de todas as outras vendas do mesmo vendedor no semestre (antes e depois dela), arredondada a 2 casas. Restrição: uma única consulta sobre sales, sem auto-join.',
          context: { text: 'Molduras aceitam uma cláusula de exclusão no fim: EXCLUDE CURRENT ROW tira a linha atual da moldura, mantendo todas as outras.' },
          expectedColumns: ['sale_id', 'total', 'media_outras'],
          solution: 'SELECT sale_id, total, ROUND(AVG(total) OVER (PARTITION BY seller_id ORDER BY sale_date, sale_id ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING EXCLUDE CURRENT ROW), 2) AS media_outras FROM sales',
          skills: ['sql.window-frame', 'sql.window-agg', 'sql.window-partition'],
          hints: [
            'A moldura precisa cobrir o semestre inteiro do vendedor, antes e depois da venda, menos ela mesma.',
            'Uma moldura de UNBOUNDED PRECEDING a UNBOUNDED FOLLOWING cobre a partição toda; EXCLUDE CURRENT ROW retira a linha atual.',
            'AVG(total) OVER (PARTITION BY seller_id ORDER BY sale_date, sale_id ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING EXCLUDE CURRENT ROW). A conta (soma - total) / (contagem - 1) chega no mesmo valor.',
          ],
          explanation: 'SELECT sale_id, total,\n       ROUND(AVG(total) OVER (PARTITION BY seller_id ORDER BY sale_date, sale_id\n                              ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING\n                              EXCLUDE CURRENT ROW), 2) AS media_outras\nFROM sales\n\nA moldura cobre todas as vendas do vendedor e EXCLUDE CURRENT ROW tira a própria venda, então uma venda muito alta não infla a média com que ela é comparada.',
          commonErrors: [
            { solution: 'SELECT sale_id, total, ROUND(AVG(total) OVER (PARTITION BY seller_id), 2) AS media_outras FROM sales', message: 'Esta média inclui a própria venda. O requisito é a média das outras vendas do vendedor: exclua a linha atual da moldura.' },
            { solution: 'SELECT sale_id, total, ROUND(AVG(total) OVER (PARTITION BY seller_id ORDER BY sale_date, sale_id ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 2) AS media_outras FROM sales', message: 'Esta moldura só olha para trás. O pedido inclui as vendas antes e depois, exceto a atual.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'Para comparar cada loja com o mês anterior do calendário, a equipe tem duas propostas sobre a tabela m (store_id, m date, fat), que só tem linhas para meses com venda. A: LAG(fat) OVER (PARTITION BY store_id ORDER BY m). B: m a LEFT JOIN m b ON b.store_id = a.store_id AND b.m = a.m - INTERVAL \'1 month\'. Qual afirmação é correta?',
          options: [
            'B compara sempre com o mês anterior do calendário (NULL quando ele não teve venda); A compara com o último mês que existe na tabela, que pode estar 2 ou mais meses atrás.',
            'A e B dão sempre o mesmo resultado, porque LAG também respeita o calendário.',
            'A está correta e B está errada, porque JOIN não pode comparar datas com intervalos.',
            'B duplica as linhas de cada loja e por isso não serve.',
          ],
          correct: 0,
          explanation: 'LAG anda por linhas, não por datas: se março não existe, abril é comparado com fevereiro. O self-join pela data menos 1 mês procura exatamente o mês anterior e devolve NULL quando ele não existe. Para usar LAG com segurança, crie antes a grade completa de meses.',
          skills: ['sql.lag-lead', 'sql.self-join', 'sql.date-math'],
          hints: [
            'Pense na loja 6, que vendeu em fevereiro e abril, mas não em março.',
            'LAG olha a linha anterior da partição; o JOIN da proposta B procura uma data específica.',
            'Qual das duas devolve NULL para abril da loja 6, e qual devolve o valor de fevereiro?',
          ],
          commonErrors: [
            { option: 1, message: 'LAG não conhece o calendário: ele pega a linha anterior que existe. Com meses faltando, A e B divergem.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O conselho quer, ao lado de cada venda, a segunda maior venda do mesmo vendedor no semestre, para ver o quanto a campeã se destaca. Para cada venda, mostre sale_id, total e segunda_maior (o segundo maior total do vendedor, igual em todas as linhas dele). Nenhum vendedor tem duas vendas com o mesmo total.',
          context: { text: 'NTH_VALUE(expressão, n) devolve o valor da n-ésima linha da moldura, na ordem da janela.' },
          expectedColumns: ['sale_id', 'total', 'segunda_maior'],
          solution: 'SELECT sale_id, total, NTH_VALUE(total, 2) OVER (PARTITION BY seller_id ORDER BY total DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS segunda_maior FROM sales',
          skills: ['sql.window-frame', 'sql.window-rank', 'sql.top-n-group'],
          hints: [
            'O valor é o mesmo para todas as vendas do vendedor, inclusive para a maior venda, que vem antes da segunda na ordem decrescente.',
            'NTH_VALUE só enxerga o que está na moldura. Com a moldura padrão, a primeira linha ainda não "viu" a segunda.',
            'Use NTH_VALUE(total, 2) OVER (PARTITION BY seller_id ORDER BY total DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING).',
          ],
          explanation: 'SELECT sale_id, total,\n       NTH_VALUE(total, 2) OVER (PARTITION BY seller_id ORDER BY total DESC\n                                 ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS segunda_maior\nFROM sales\n\nCom a moldura padrão (até a linha atual), a maior venda de cada vendedor teria segunda_maior NULL, porque a moldura dela só contém ela mesma. A moldura completa resolve. Um ROW_NUMBER = 2 numa CTE com JOIN de volta também funciona, mas exige mais etapas.',
          commonErrors: [
            { solution: 'SELECT sale_id, total, NTH_VALUE(total, 2) OVER (PARTITION BY seller_id ORDER BY total DESC) AS segunda_maior FROM sales', message: 'Com a moldura padrão, a maior venda de cada vendedor fica com NULL: a moldura dela termina nela mesma e ainda não tem segunda linha. Estenda a moldura até UNBOUNDED FOLLOWING.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O tesoureiro quer comparar cada mês com o mesmo mês do trimestre anterior (abril com janeiro, maio com fevereiro, junho com março). Para abril, maio e junho, mostre mes (YYYY-MM), faturamento, tri_anterior (faturamento do mês 3 meses antes) e variacao_pct (100 * (faturamento - tri_anterior) / tri_anterior, arredondada a 2 casas). Todos os meses têm vendas.',
          expectedColumns: ['mes', 'faturamento', 'tri_anterior', 'variacao_pct'],
          solution: `${MONTHS}, l AS (SELECT mes, faturamento, LAG(faturamento, 3) OVER (ORDER BY mes) AS tri_anterior FROM m) SELECT mes, faturamento, tri_anterior, ROUND(100.0 * (faturamento - tri_anterior) / tri_anterior, 2) AS variacao_pct FROM l WHERE mes >= '2026-04'`,
          skills: ['sql.lag-lead', 'sql.growth', 'sql.cte'],
          hints: [
            'Abril precisa enxergar janeiro, que está 3 linhas antes na série mensal. E o filtro de meses não pode apagar janeiro antes do cálculo.',
            'LAG aceita um segundo argumento: quantas linhas voltar. Filtre abril a junho só depois de calcular o LAG, numa etapa externa.',
            "Numa CTE, LAG(faturamento, 3) OVER (ORDER BY mes) AS tri_anterior; fora dela, calcule a variação e filtre WHERE mes >= '2026-04'.",
          ],
          explanation: `${MONTHS},\nl AS (SELECT mes, faturamento, LAG(faturamento, 3) OVER (ORDER BY mes) AS tri_anterior FROM m)\nSELECT mes, faturamento, tri_anterior,\n       ROUND(100.0 * (faturamento - tri_anterior) / tri_anterior, 2) AS variacao_pct\nFROM l\nWHERE mes >= '2026-04'\n\nLAG(x, 3) volta 3 linhas, o que aqui equivale a 3 meses porque todos os meses existem. Se o WHERE ficasse na mesma consulta do LAG, janeiro a março seriam removidos antes da janela e tri_anterior viraria NULL.`,
          commonErrors: [
            { solution: `${MONTHS}, l AS (SELECT mes, faturamento, LAG(faturamento) OVER (ORDER BY mes) AS tri_anterior FROM m) SELECT mes, faturamento, tri_anterior, ROUND(100.0 * (faturamento - tri_anterior) / tri_anterior, 2) AS variacao_pct FROM l WHERE mes >= '2026-04'`, message: 'LAG sem o segundo argumento volta só 1 linha: você comparou com o mês anterior, não com o mesmo mês do trimestre anterior. Use LAG(faturamento, 3).' },
            { solution: `${MONTHS} SELECT mes, faturamento, LAG(faturamento, 3) OVER (ORDER BY mes) AS tri_anterior, ROUND(100.0 * (faturamento - LAG(faturamento, 3) OVER (ORDER BY mes)) / LAG(faturamento, 3) OVER (ORDER BY mes), 2) AS variacao_pct FROM m WHERE mes >= '2026-04'`, message: 'O WHERE roda antes da janela: janeiro a março foram removidos e o LAG não tem para onde voltar, ficando NULL. Calcule o LAG numa CTE e filtre depois.' },
          ],
        },
      ],
    },
    // ------------------------------------------------------------------ M5 interpretar resultados
    {
      title: 'Leitura das Sombras',
      briefing: 'Os números da ampulheta projetam sombras na parede da torre. O conselho não quer só as sombras: quer saber o que elas dizem sobre o reino e o que fazer com isso.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'answer', format: 'text',
          prompt: 'Com a tabela abaixo, calcule a média móvel de 3 meses (o mês e os 2 anteriores) considerando só janelas completas. Qual mês tem a maior média móvel? Responda no formato YYYY-MM.',
          context: { table: MONTHLY_TABLE },
          answers: ['2026-03', '03/2026', 'março de 2026', 'marco de 2026'],
          explanation: 'As janelas completas terminam de março a junho: março (6474,80 + 5842,80 + 6940,00) / 3 = 6419,20; abril 6075,23; maio 5706,03; junho 5631,37. Março é a maior. Janeiro teria 6474,80 se você aceitasse a janela de 1 mês, que não é comparável.',
          skills: ['sql.moving-average', 'sql.interpretation'],
          hints: [
            'Janelas completas de 3 meses só existem a partir do terceiro mês da tabela.',
            'Calcule as quatro médias que terminam em março, abril, maio e junho.',
            'Março soma janeiro, fevereiro e março; cada mês seguinte troca o mais antigo pelo novo.',
          ],
          commonErrors: [
            { answer: '2026-01', message: 'Janeiro só tem 1 mês na janela, então a "média" é o próprio faturamento. O enunciado pede apenas janelas completas de 3 meses.' },
            { answer: '2026-06', message: 'Junho tem o segundo maior faturamento isolado, mas sua janela inclui abril e maio, os meses mais fracos. A média móvel de junho é a menor das quatro.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'Junho faturou 6716,00, 41,83% acima de maio (4735,20). A média móvel de 3 meses de junho (5631,37) é a menor das janelas completas do semestre. Qual leitura é a mais adequada para o conselho?',
          options: [
            'Junho foi uma boa recuperação pontual, mas a tendência de 3 meses ainda está abaixo do primeiro trimestre; é cedo para dizer que a queda acabou.',
            'O reino voltou a crescer de forma sustentada, porque o último mês subiu mais de 40%.',
            'A média móvel está errada, pois deveria subir quando o último mês sobe.',
            'A variação de 41,83% não significa nada, porque maio foi um mês ruim.',
          ],
          correct: 0,
          explanation: 'A variação mês a mês mede um salto pontual sobre uma base fraca (maio). A média móvel suaviza e mostra que a média de abril a junho ainda é a menor do semestre. As duas leituras juntas dizem: houve recuperação, mas ainda não há tendência de alta confirmada.',
          skills: ['sql.interpretation', 'sql.moving-average', 'sql.growth'],
          hints: [
            'Uma variação percentual alta pode vir de um denominador baixo.',
            'A média móvel de junho inclui abril e maio. O que ela diz sobre o trimestre recente?',
            'Procure a opção que combina as duas medidas em vez de descartar uma delas.',
          ],
          commonErrors: [
            { option: 1, message: 'Um único mês forte sobre uma base fraca não confirma tendência. A média móvel de junho, a menor do semestre, mostra que o trimestre ainda está abaixo do anterior.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Qual foi o pior tombo de cada loja? Considerando o calendário completo de janeiro a junho (mês sem venda vale 0), mostre para cada loja store_id, mes (YYYY-MM) do mês em que ocorreu a maior queda de faturamento em relação ao mês anterior, e queda (o valor da queda, positivo).',
          context: { text: GRID_TEXT },
          expectedColumns: ['store_id', 'mes', 'queda'],
          solution: `${GRID}, v AS (SELECT store_id, m, LAG(fat) OVER (PARTITION BY store_id ORDER BY m) - fat AS queda FROM g), r AS (SELECT store_id, m, queda, ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY queda DESC) AS rn FROM v WHERE queda > 0) SELECT store_id, to_char(m, 'YYYY-MM') AS mes, queda FROM r WHERE rn = 1`,
          skills: ['sql.lag-lead', 'sql.top-n-group', 'sql.cte-chain'],
          hints: [
            'São três etapas: a série completa de cada loja, a queda de cada mês em relação ao anterior e, por fim, a maior queda por loja.',
            'Queda = mês anterior - mês atual (positiva quando caiu). Meses sem venda precisam existir como 0, senão a comparação pula meses.',
            'Sobre a grade, calcule LAG(fat) OVER (PARTITION BY store_id ORDER BY m) - fat; depois ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY queda DESC) e fique com rn = 1.',
          ],
          explanation: `${GRID},\nv AS (SELECT store_id, m, LAG(fat) OVER (PARTITION BY store_id ORDER BY m) - fat AS queda FROM g),\nr AS (SELECT store_id, m, queda, ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY queda DESC) AS rn\n      FROM v WHERE queda > 0)\nSELECT store_id, to_char(m, 'YYYY-MM') AS mes, queda FROM r WHERE rn = 1\n\nO filtro queda > 0 também descarta o NULL de janeiro, que ficaria em primeiro no DESC. Com a grade, o pior tombo da loja 6 é março (de 1164,30 para 0); sem ela, março nem existe e a resposta muda para maio.`,
          commonErrors: [
            { solution: `${STORE_MONTHS}, v AS (SELECT store_id, mes, LAG(faturamento) OVER (PARTITION BY store_id ORDER BY mes) - faturamento AS queda FROM m), r AS (SELECT store_id, mes, queda, ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY queda DESC) AS rn FROM v WHERE queda > 0) SELECT store_id, mes, queda FROM r WHERE rn = 1`, message: 'Sem a grade, o mês de março da loja 6 (sem vendas) não existe, e a queda para zero desaparece. Use o calendário completo com 0 nos meses vazios.' },
            { solution: `${GRID}, v AS (SELECT store_id, m, LAG(fat) OVER (PARTITION BY store_id ORDER BY m) - fat AS queda FROM g), r AS (SELECT store_id, m, queda, ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY queda DESC) AS rn FROM v) SELECT store_id, to_char(m, 'YYYY-MM') AS mes, queda FROM r WHERE rn = 1`, message: 'Em ordem decrescente, o PostgreSQL coloca NULL primeiro: janeiro, que não tem mês anterior, venceu em todas as lojas. Descarte as quedas NULL antes de ranquear.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O conselho quer um sinal simples de tendência. Para os meses com janela completa de 3 meses (março a junho), mostre mes (YYYY-MM), media_movel (média do faturamento do reino no mês e nos 2 anteriores, arredondada a 2 casas) e tendencia: \'alta\' se a média móvel do mês for maior que a do mês anterior, \'queda\' se for menor, e NULL em março (o primeiro mês com janela completa não tem com quem comparar).',
          expectedColumns: ['mes', 'media_movel', 'tendencia'],
          solution: `${MONTHS}, a AS (SELECT mes, AVG(faturamento) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS mm, ROW_NUMBER() OVER (ORDER BY mes) AS n FROM m), c AS (SELECT mes, mm, LAG(mm) OVER (ORDER BY mes) AS mm_ant FROM a WHERE n >= 3) SELECT mes, ROUND(mm, 2) AS media_movel, CASE WHEN mm > mm_ant THEN 'alta' WHEN mm < mm_ant THEN 'queda' END AS tendencia FROM c`,
          skills: ['sql.moving-average', 'sql.lag-lead', 'sql.cte-chain'],
          hints: [
            'Uma window function não pode ser aninhada dentro de outra na mesma expressão. A comparação de médias precisa de uma etapa a mais.',
            'Calcule a média móvel numa CTE, descarte os meses com janela incompleta e, numa segunda etapa, aplique LAG sobre a média.',
            'Na segunda CTE, LAG(mm) OVER (ORDER BY mes) só sobre março a junho faz março ficar NULL; depois use CASE para alta ou queda.',
          ],
          explanation: `${MONTHS},\na AS (SELECT mes, AVG(faturamento) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS mm,\n             ROW_NUMBER() OVER (ORDER BY mes) AS n FROM m),\nc AS (SELECT mes, mm, LAG(mm) OVER (ORDER BY mes) AS mm_ant FROM a WHERE n >= 3)\nSELECT mes, ROUND(mm, 2) AS media_movel,\n       CASE WHEN mm > mm_ant THEN 'alta' WHEN mm < mm_ant THEN 'queda' END AS tendencia\nFROM c\n\nFiltrar n >= 3 antes do LAG faz março não ter anterior. A leitura: depois de março, a média de 3 meses só cai, apesar do bom junho.`,
          commonErrors: [
            { solution: `${MONTHS}, a AS (SELECT mes, AVG(faturamento) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS mm, ROW_NUMBER() OVER (ORDER BY mes) AS n FROM m), c AS (SELECT mes, mm, n, LAG(mm) OVER (ORDER BY mes) AS mm_ant FROM a) SELECT mes, ROUND(mm, 2) AS media_movel, CASE WHEN mm > mm_ant THEN 'alta' WHEN mm < mm_ant THEN 'queda' END AS tendencia FROM c WHERE n >= 3`, message: 'O LAG foi calculado antes de descartar fevereiro, então março foi comparado com uma média de 2 meses e recebeu tendência. Filtre as janelas incompletas antes do LAG.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'O gráfico do faturamento acumulado do vendedor 3 sobe em todos os meses do semestre. O gerente conclui: "as vendas dele estão crescendo mês a mês". O que você responde?',
          options: [
            'Um acumulado de valores positivos sempre sobe; para saber se as vendas crescem, olhe o faturamento de cada mês ou a inclinação da curva, que pode estar diminuindo.',
            'Está certo: se o acumulado sobe todo mês, o faturamento mensal também sobe todo mês.',
            'Está certo apenas se a curva acumulada terminar acima da de outros vendedores.',
            'O acumulado sobe porque a moldura padrão é RANGE; com ROWS ele poderia cair.',
          ],
          correct: 0,
          explanation: 'Enquanto houver venda, o acumulado cresce, mesmo que cada mês venda menos que o anterior. A pergunta "está crescendo?" é respondida pelo valor de cada período ou pela inclinação do acumulado. O vendedor 3, por exemplo, faturou bem menos em maio e junho do que em fevereiro.',
          skills: ['sql.interpretation', 'sql.window-frame'],
          hints: [
            'O que precisaria acontecer para um acumulado de vendas cair?',
            'A curva acumulada mostra o total até cada ponto; o ritmo aparece na distância entre um ponto e o seguinte.',
            'Compare a afirmação do gerente com o que um acumulado consegue e não consegue mostrar.',
          ],
          commonErrors: [
            { option: 1, message: 'O acumulado sobe com qualquer venda positiva, mesmo que cada mês venda menos. Crescimento se mede no valor de cada período, não no acumulado.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Que percentual do faturamento do semestre cada loja já tinha feito até o fim de março? Para as 6 lojas, mostre store_id e pct_ate_marco (0 a 100, arredondado a 2 casas). Atenção: há loja que não vendeu em março.',
          expectedColumns: ['store_id', 'pct_ate_marco'],
          solution: "WITH m AS (SELECT store_id, date_trunc('month', sale_date)::date AS m, SUM(total) AS fat FROM sales GROUP BY 1, 2), a AS (SELECT store_id, m, SUM(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acum, SUM(fat) OVER (PARTITION BY store_id) AS total_loja FROM m) SELECT store_id, ROUND(100.0 * MAX(acum) / MAX(total_loja), 2) AS pct_ate_marco FROM a WHERE m <= DATE '2026-03-01' GROUP BY store_id",
          skills: ['sql.window-frame', 'sql.share-of-total', 'sql.interpretation'],
          hints: [
            'A loja 6 não tem linha de março. Se você procurar o acumulado exatamente em março, ela some do resultado.',
            'O acumulado até março é o acumulado do último mês com venda até março, ou simplesmente a soma das vendas até 31/03. O denominador é o semestre inteiro da loja.',
            "Calcule acumulado e total da loja com janelas, filtre m <= DATE '2026-03-01' e pegue o maior acumulado por loja (ou use SUM(total) FILTER (WHERE sale_date < DATE '2026-04-01') / SUM(total)).",
          ],
          explanation: "WITH m AS (SELECT store_id, date_trunc('month', sale_date)::date AS m, SUM(total) AS fat FROM sales GROUP BY 1, 2),\na AS (SELECT store_id, m,\n             SUM(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acum,\n             SUM(fat) OVER (PARTITION BY store_id) AS total_loja FROM m)\nSELECT store_id, ROUND(100.0 * MAX(acum) / MAX(total_loja), 2) AS pct_ate_marco\nFROM a WHERE m <= DATE '2026-03-01' GROUP BY store_id\n\nO total da loja é calculado antes do WHERE, sobre o semestre inteiro. Pegar o maior acumulado até março mantém a loja 6, que parou em fevereiro (59%). Uma agregação condicional chega ao mesmo resultado.",
          commonErrors: [
            { solution: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS fat FROM sales GROUP BY 1, 2), a AS (SELECT store_id, mes, SUM(fat) OVER (PARTITION BY store_id ORDER BY mes) AS acum, SUM(fat) OVER (PARTITION BY store_id) AS total_loja FROM m) SELECT store_id, ROUND(100.0 * acum / total_loja, 2) AS pct_ate_marco FROM a WHERE mes = '2026-03'", message: 'Filtrar a linha de março exclui a loja 6, que não vendeu em março. O acumulado até março dela existe: é o de fevereiro.' },
            { solution: "SELECT store_id, ROUND(100.0 * SUM(total) / (SELECT SUM(total) FROM sales), 2) AS pct_ate_marco FROM sales WHERE sale_date < DATE '2026-04-01' GROUP BY store_id", message: 'O denominador virou o faturamento do reino. O pedido é o percentual do semestre da própria loja.' },
          ],
        },
      ],
    },
    // ------------------------------------------------------------------ M6 armadilhas
    {
      title: 'Armadilhas da Ampulheta',
      briefing: 'A ampulheta guarda armadilhas para quem confia na moldura padrão: somas que contam a mais, máximos que não são máximos, NULLs que encolhem médias e janelas que medem a coisa errada.',
      difficulty: 'hard',
      exercises: [
        {
          dataset: K,
          prompt: 'O alarme da torre dispara quando as últimas 5 vendas do reino somam muito. Para cada venda, mostre sale_id e soma_5: a soma do total das 5 últimas vendas do reino, contando a atual, na ordem de sale_date e sale_id.',
          expectedColumns: ['sale_id', 'soma_5'],
          solution: 'SELECT sale_id, SUM(total) OVER (ORDER BY sale_date, sale_id ROWS BETWEEN 4 PRECEDING AND CURRENT ROW) AS soma_5 FROM sales',
          skills: ['sql.window-frame', 'sql.ties'],
          hints: [
            'Há dias com várias vendas. A ordem precisa ser completa, senão "as 5 últimas" muda de uma execução para outra.',
            'Desempate a ordem com sale_id e conte linhas, não datas: 5 vendas são a atual e 4 anteriores.',
            'SUM(total) OVER (ORDER BY sale_date, sale_id ROWS BETWEEN 4 PRECEDING AND CURRENT ROW).',
          ],
          explanation: 'SELECT sale_id,\n       SUM(total) OVER (ORDER BY sale_date, sale_id ROWS BETWEEN 4 PRECEDING AND CURRENT ROW) AS soma_5\nFROM sales\n\nCom ORDER BY só em sale_date, vendas do mesmo dia ficariam em ordem indefinida e a moldura ROWS poderia pegar linhas diferentes a cada execução. O sale_id torna a ordem determinística.',
          commonErrors: [
            { solution: 'SELECT sale_id, SUM(total) OVER (ORDER BY sale_date, sale_id ROWS BETWEEN 5 PRECEDING AND CURRENT ROW) AS soma_5 FROM sales', message: '5 PRECEDING mais a atual são 6 vendas. Para 5 contando a atual, use 4 PRECEDING.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'Uma analista montou a grade loja x mês com LEFT JOIN, mas esqueceu o COALESCE: março da loja 6 ficou NULL em vez de 0. Ela calculou AVG(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN 2 PRECEDING AND CURRENT ROW). O que acontece com a média de abril da loja 6 (fevereiro 1164,30, março NULL, abril 1230,90)?',
          options: [
            'AVG ignora o NULL e divide por 2, resultando 1197,60, como se março não existisse; com 0, a média seria 798,40.',
            'O resultado de abril fica NULL, porque qualquer conta com NULL dá NULL.',
            'AVG trata NULL como 0 e o resultado é 798,40.',
            'A consulta dá erro, porque janelas não aceitam valores NULL.',
          ],
          correct: 0,
          explanation: 'Funções de agregação, também em janela, ignoram NULL: a média de abril usa só fevereiro e abril e fica inflada. Se a ausência de venda significa faturamento zero, transforme NULL em 0 com COALESCE antes da janela.',
          skills: ['sql.null-logic', 'sql.moving-average', 'sql.coalesce'],
          hints: [
            'Lembre como AVG trata NULL em um GROUP BY comum. Em janela é igual.',
            'Conte quantos valores entram de fato no denominador da média.',
            'Compare (1164,30 + 1230,90) / 2 com (1164,30 + 0 + 1230,90) / 3.',
          ],
          commonErrors: [
            { option: 1, message: 'Operações aritméticas com NULL dão NULL, mas funções de agregação como AVG ignoram NULL e calculam com os demais valores.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Quantos clientes diferentes o reino já tinha conquistado até cada mês? Para cada mês, mostre mes (YYYY-MM) e clientes_acumulados: o número de clientes distintos que compraram de janeiro até aquele mês, inclusive.',
          context: { text: 'No PostgreSQL, COUNT(DISTINCT ...) não é permitido como window function.' },
          expectedColumns: ['mes', 'clientes_acumulados'],
          solution: "WITH p AS (SELECT customer_id, MIN(sale_date) AS primeira FROM sales GROUP BY customer_id), n AS (SELECT to_char(primeira, 'YYYY-MM') AS mes, COUNT(*) AS novos FROM p GROUP BY 1), meses AS (SELECT DISTINCT to_char(sale_date, 'YYYY-MM') AS mes FROM sales) SELECT meses.mes, SUM(COALESCE(n.novos, 0)) OVER (ORDER BY meses.mes ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS clientes_acumulados FROM meses LEFT JOIN n ON n.mes = meses.mes",
          skills: ['sql.window-frame', 'sql.count-distinct', 'sql.cte-chain'],
          hints: [
            'Somar os clientes distintos de cada mês conta duas vezes quem comprou em mais de um mês.',
            'Cada cliente deve ser contado uma única vez: no mês da sua primeira compra. Depois é só acumular esses novos clientes.',
            'MIN(sale_date) por cliente, conte os clientes por mês dessa primeira compra e acumule com SUM OVER. Lembre que há meses sem cliente novo: parta da lista de meses com vendas e use COALESCE.',
          ],
          explanation: "WITH p AS (SELECT customer_id, MIN(sale_date) AS primeira FROM sales GROUP BY customer_id),\nn AS (SELECT to_char(primeira, 'YYYY-MM') AS mes, COUNT(*) AS novos FROM p GROUP BY 1),\nmeses AS (SELECT DISTINCT to_char(sale_date, 'YYYY-MM') AS mes FROM sales)\nSELECT meses.mes,\n       SUM(COALESCE(n.novos, 0)) OVER (ORDER BY meses.mes ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS clientes_acumulados\nFROM meses LEFT JOIN n ON n.mes = meses.mes\n\nContar cada cliente só no mês de estreia transforma um COUNT(DISTINCT) acumulado numa soma acumulada simples. Março, maio e junho não têm clientes novos, mas precisam aparecer com o mesmo acumulado do mês anterior.",
          commonErrors: [
            { solution: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(DISTINCT customer_id) AS clientes FROM sales GROUP BY 1) SELECT mes, SUM(clientes) OVER (ORDER BY mes) AS clientes_acumulados FROM m", message: 'Somar os distintos de cada mês conta o mesmo cliente em todos os meses em que ele comprou. O reino tem só 17 compradores, e essa soma passa de 70.' },
            { solution: "WITH p AS (SELECT customer_id, MIN(sale_date) AS primeira FROM sales GROUP BY customer_id), n AS (SELECT to_char(primeira, 'YYYY-MM') AS mes, COUNT(*) AS novos FROM p GROUP BY 1) SELECT mes, SUM(novos) OVER (ORDER BY mes) AS clientes_acumulados FROM n", message: 'A lógica de contar a estreia está certa, mas meses sem cliente novo (março, maio, junho) sumiram. Parta da lista de meses e use COALESCE.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Quanto ainda faltava? Para cada loja e cada mês em que ela vendeu, mostre store_id, mes (YYYY-MM) e restante: o faturamento da loja daquele mês até o fim do semestre, incluindo o próprio mês.',
          expectedColumns: ['store_id', 'mes', 'restante'],
          solution: `${STORE_MONTHS} SELECT store_id, mes, SUM(faturamento) OVER (PARTITION BY store_id ORDER BY mes ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING) AS restante FROM m`,
          skills: ['sql.window-frame', 'sql.window-partition'],
          hints: [
            'É um acumulado ao contrário: começa no mês atual e vai até o último mês da loja.',
            'Molduras podem apontar para a frente: CURRENT ROW até UNBOUNDED FOLLOWING. Ordenar a janela de forma decrescente é outra saída.',
            'SUM(faturamento) OVER (PARTITION BY store_id ORDER BY mes ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING).',
          ],
          explanation: `${STORE_MONTHS}\nSELECT store_id, mes,\n       SUM(faturamento) OVER (PARTITION BY store_id ORDER BY mes\n                              ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING) AS restante\nFROM m\n\nA moldura começa na linha atual e vai até o fim da partição. No primeiro mês, restante é o semestre inteiro da loja; no último, só o próprio mês.`,
          commonErrors: [
            { solution: `${STORE_MONTHS} SELECT store_id, mes, SUM(faturamento) OVER (PARTITION BY store_id) - SUM(faturamento) OVER (PARTITION BY store_id ORDER BY mes) AS restante FROM m`, message: 'Total menos acumulado deixa de fora o próprio mês: no último mês o restante dá 0. O enunciado inclui o mês atual.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Cada venda deve ser medida contra a melhor venda do seu vendedor no semestre. Para cada venda, mostre sale_id e pct_do_maximo: 100 * total / (maior total do vendedor no semestre), arredondado a 2 casas.',
          expectedColumns: ['sale_id', 'pct_do_maximo'],
          solution: 'SELECT sale_id, ROUND(100.0 * total / MAX(total) OVER (PARTITION BY seller_id), 2) AS pct_do_maximo FROM sales',
          skills: ['sql.window-agg', 'sql.window-frame', 'sql.window-partition'],
          hints: [
            'O máximo é do semestre inteiro do vendedor, igual em todas as linhas dele, e não o máximo até a data da venda.',
            'Colocar ORDER BY dentro do OVER muda a moldura para "até a linha atual" e transforma MAX num máximo corrente.',
            'Use MAX(total) OVER (PARTITION BY seller_id), sem ORDER BY, como denominador.',
          ],
          explanation: 'SELECT sale_id, ROUND(100.0 * total / MAX(total) OVER (PARTITION BY seller_id), 2) AS pct_do_maximo\nFROM sales\n\nSem ORDER BY, a moldura é a partição inteira e o MAX é o do semestre. Com ORDER BY sale_date, cada venda seria comparada só com o máximo até ela, e a primeira venda de cada vendedor teria sempre 100%.',
          commonErrors: [
            { solution: 'SELECT sale_id, ROUND(100.0 * total / MAX(total) OVER (PARTITION BY seller_id ORDER BY sale_date), 2) AS pct_do_maximo FROM sales', message: 'Com ORDER BY no OVER, o MAX vira máximo até a data da venda: a primeira venda de cada vendedor sempre dá 100%. Tire o ORDER BY para enxergar o semestre todo.' },
          ],
        },
        {
          kind: 'answer', format: 'number',
          prompt: "Sobre a tabela sales (uma linha por venda), a janela SUM(total) OVER (ORDER BY sale_date RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW) é calculada. Quantas vendas entram na moldura de uma venda de 2026-02-14? Consulte o dataset para responder.",
          answers: [10],
          explanation: 'A moldura RANGE inclui todas as vendas com sale_date entre 2026-02-08 e 2026-02-14, inclusive, e todas as vendas de 2026-02-14 são pares entre si. São as vendas 23 a 32: 10 vendas. Com ROWS BETWEEN 6 PRECEDING seriam sempre 7 linhas, independentemente das datas.',
          skills: ['sql.window-frame', 'sql.date-math', 'sql.ties'],
          hints: [
            'A moldura mede tempo, não linhas: descubra a data mais antiga que ainda cabe nela.',
            '6 dias antes de 2026-02-14 é 2026-02-08. Todas as vendas desse intervalo entram, inclusive as outras do dia 14.',
            "Conte as vendas com SELECT COUNT(*) FROM sales WHERE sale_date BETWEEN DATE '2026-02-08' AND DATE '2026-02-14'.",
          ],
          commonErrors: [
            { answer: 7, message: '7 seria o tamanho de uma moldura ROWS BETWEEN 6 PRECEDING AND CURRENT ROW. RANGE com INTERVAL inclui todas as vendas dos últimos 7 dias, sejam quantas forem.' },
          ],
        },
      ],
    },
    // ------------------------------------------------------------------ M7 desafio final
    {
      title: 'O Painel da Ampulheta',
      briefing: 'O conselho vai decidir onde investir no segundo semestre. Ele quer um painel de tendência por loja montado em camadas: calendário completo, acumulados, médias móveis, quedas e um retrato de junho. Nada pode faltar, nada pode sobrar.',
      difficulty: 'hard',
      exercises: [
        {
          dataset: K,
          prompt: 'Camada 1 do painel. Para as 6 lojas e todos os meses de janeiro a junho (36 linhas), mostre store_id, mes (YYYY-MM), faturamento (0 nos meses sem venda) e acumulado (faturamento da loja de janeiro até aquele mês).',
          context: { text: GRID_TEXT },
          expectedColumns: ['store_id', 'mes', 'faturamento', 'acumulado'],
          solution: `${GRID} SELECT store_id, to_char(m, 'YYYY-MM') AS mes, fat AS faturamento, SUM(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado FROM g`,
          skills: ['sql.window-frame', 'sql.left-join', 'sql.cte-chain'],
          hints: [
            'O painel precisa de uma linha para cada loja em cada mês, inclusive os meses em que a loja não vendeu.',
            'Calendário com generate_series, CROSS JOIN com stores, LEFT JOIN com o faturamento agregado e COALESCE para 0. Depois, o acumulado por loja.',
            'Sobre a grade g, use SUM(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW).',
          ],
          explanation: `${GRID}\nSELECT store_id, to_char(m, 'YYYY-MM') AS mes, fat AS faturamento,\n       SUM(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado\nFROM g\n\nCom a grade, a loja 5 em junho e a loja 6 em março aparecem com faturamento 0 e o acumulado repetido do mês anterior, o que deixa o painel completo e comparável entre lojas.`,
          commonErrors: [
            { solution: `${STORE_MONTHS} SELECT store_id, mes, faturamento, SUM(faturamento) OVER (PARTITION BY store_id ORDER BY mes) AS acumulado FROM m`, message: 'Faltam as linhas dos meses sem venda (loja 5 em junho e loja 6 em março). O painel exige as 36 combinações: monte a grade.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Camada 2. Sobre o mesmo calendário completo (mês sem venda vale 0), mostre store_id, mes (YYYY-MM) e media_movel_3: a média do faturamento da loja no mês e nos 2 meses anteriores (ou dos que existirem em janeiro e fevereiro), arredondada a 2 casas.',
          context: { text: GRID_TEXT },
          expectedColumns: ['store_id', 'mes', 'media_movel_3'],
          solution: `${GRID} SELECT store_id, to_char(m, 'YYYY-MM') AS mes, ROUND(AVG(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_movel_3 FROM g`,
          skills: ['sql.moving-average', 'sql.window-frame', 'sql.coalesce'],
          hints: [
            'Meses sem venda entram na média como 0. Isso só acontece se eles existirem como linha com valor 0, não NULL.',
            'Na grade completa, ROWS conta meses de verdade, porque cada linha é um mês. COALESCE garante o 0.',
            'AVG(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) sobre a grade g, com ROUND.',
          ],
          explanation: `${GRID}\nSELECT store_id, to_char(m, 'YYYY-MM') AS mes,\n       ROUND(AVG(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_movel_3\nFROM g\n\nCom uma linha por mês, ROWS BETWEEN 2 PRECEDING equivale a 3 meses do calendário. O 0 de março da loja 6 puxa a média para baixo, como deve ser: a loja realmente não vendeu.`,
          commonErrors: [
            { solution: `${STORE_MONTHS} SELECT store_id, mes, ROUND(AVG(faturamento) OVER (PARTITION BY store_id ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_movel_3 FROM m`, message: 'Sem a grade, os meses sem venda não entram como 0 e as 3 linhas anteriores podem cobrir mais de 3 meses. Use o calendário completo.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Camada 3. Qual foi o melhor trimestre móvel de cada loja? Considerando só janelas completas de 3 meses do calendário (terminando de março a junho, mês sem venda vale 0), mostre store_id, mes_fim (YYYY-MM do último mês da janela) e soma_3 (faturamento da loja nos 3 meses) da janela de maior soma.',
          context: { text: GRID_TEXT },
          expectedColumns: ['store_id', 'mes_fim', 'soma_3'],
          solution: `${GRID}, s AS (SELECT store_id, m, SUM(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS soma_3 FROM g), r AS (SELECT store_id, m, soma_3, ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY soma_3 DESC) AS rn FROM s WHERE m >= DATE '2026-03-01') SELECT store_id, to_char(m, 'YYYY-MM') AS mes_fim, soma_3 FROM r WHERE rn = 1`,
          skills: ['sql.window-frame', 'sql.top-n-group', 'sql.cte-chain'],
          hints: [
            'Duas janelas em sequência: primeiro a soma móvel de 3 meses, depois um ranking dessas somas por loja.',
            'As janelas que terminam em janeiro e fevereiro têm menos de 3 meses e precisam ser descartadas antes do ranking, mas depois do cálculo da soma.',
            "Calcule soma_3 com ROWS BETWEEN 2 PRECEDING numa CTE; noutra, filtre m >= DATE '2026-03-01' e aplique ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY soma_3 DESC).",
          ],
          explanation: `${GRID},\ns AS (SELECT store_id, m, SUM(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS soma_3 FROM g),\nr AS (SELECT store_id, m, soma_3, ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY soma_3 DESC) AS rn\n      FROM s WHERE m >= DATE '2026-03-01')\nSELECT store_id, to_char(m, 'YYYY-MM') AS mes_fim, soma_3 FROM r WHERE rn = 1\n\nO filtro por março fica depois da soma: se viesse antes, janeiro e fevereiro sairiam da moldura de março. Na loja 6, a melhor janela é a que termina em março (janeiro a março), mesmo com março zerado.`,
          commonErrors: [
            { solution: `${GRID}, s AS (SELECT store_id, m, SUM(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS soma_3 FROM g WHERE m >= DATE '2026-03-01'), r AS (SELECT store_id, m, soma_3, ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY soma_3 DESC) AS rn FROM s) SELECT store_id, to_char(m, 'YYYY-MM') AS mes_fim, soma_3 FROM r WHERE rn = 1`, message: 'O filtro de março entrou antes da janela: janeiro e fevereiro sumiram e as somas de março e abril ficaram com menos de 3 meses. Filtre depois de calcular a soma móvel.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Camada 4. Em quantos meses cada loja faturou menos que no mês anterior do calendário? Considere fevereiro a junho, com mês sem venda valendo 0. Mostre store_id e meses_em_queda.',
          context: { text: GRID_TEXT },
          expectedColumns: ['store_id', 'meses_em_queda'],
          solution: `${GRID}, v AS (SELECT store_id, fat, LAG(fat) OVER (PARTITION BY store_id ORDER BY m) AS ant FROM g) SELECT store_id, COUNT(*) FILTER (WHERE fat < ant) AS meses_em_queda FROM v GROUP BY store_id`,
          skills: ['sql.lag-lead', 'sql.conditional-agg', 'sql.cte-chain'],
          hints: [
            'Primeiro compare cada mês com o anterior; depois conte, por loja, quantas comparações deram queda.',
            'A comparação precisa da grade completa: um mês zerado é uma queda, e o mês seguinte a ele é uma alta.',
            'Com ant = LAG(fat) OVER (PARTITION BY store_id ORDER BY m) numa CTE, agrupe por loja com COUNT(*) FILTER (WHERE fat < ant).',
          ],
          explanation: `${GRID},\nv AS (SELECT store_id, fat, LAG(fat) OVER (PARTITION BY store_id ORDER BY m) AS ant FROM g)\nSELECT store_id, COUNT(*) FILTER (WHERE fat < ant) AS meses_em_queda\nFROM v GROUP BY store_id\n\nJaneiro tem ant NULL e a comparação não é verdadeira, então ele não conta. Sem a grade, os zeros da loja 5 em junho e da loja 6 em março não seriam contados como queda.`,
          commonErrors: [
            { solution: `${STORE_MONTHS}, v AS (SELECT store_id, faturamento, LAG(faturamento) OVER (PARTITION BY store_id ORDER BY mes) AS ant FROM m) SELECT store_id, COUNT(*) FILTER (WHERE faturamento < ant) AS meses_em_queda FROM v GROUP BY store_id`, message: 'Sem a grade, um mês sem venda não existe e não conta como queda: as lojas 5 e 6 ficam com menos quedas do que tiveram.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Camada 5, o retrato de junho. Para as 6 lojas, mostre store_id, faturamento_junho (0 se não vendeu), acumulado (semestre inteiro), media_3m (média de abril a junho, mês sem venda vale 0, arredondada a 2 casas) e variacao_pct (junho contra maio, 100 * (junho - maio) / maio, arredondada a 2 casas, NULL se maio for 0).',
          context: { text: GRID_TEXT },
          expectedColumns: ['store_id', 'faturamento_junho', 'acumulado', 'media_3m', 'variacao_pct'],
          solution: `${GRID}, p AS (SELECT store_id, m, fat, SUM(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado, AVG(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS mm, LAG(fat) OVER (PARTITION BY store_id ORDER BY m) AS ant FROM g) SELECT store_id, fat AS faturamento_junho, acumulado, ROUND(mm, 2) AS media_3m, ROUND(100.0 * (fat - ant) / NULLIF(ant, 0), 2) AS variacao_pct FROM p WHERE m = DATE '2026-06-01'`,
          skills: ['sql.window-frame', 'sql.growth', 'sql.cte-chain'],
          hints: [
            'Todas as métricas pedidas dependem dos meses anteriores a junho. O filtro de junho só pode vir no fim.',
            'Calcule acumulado, média móvel e LAG na grade completa numa CTE, cada um com sua moldura. NULLIF protege a divisão.',
            "Na CTE p, junte SUM ... ROWS UNBOUNDED PRECEDING, AVG ... ROWS 2 PRECEDING e LAG(fat); fora dela, WHERE m = DATE '2026-06-01'.",
          ],
          explanation: `${GRID},\np AS (SELECT store_id, m, fat,\n             SUM(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acumulado,\n             AVG(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS mm,\n             LAG(fat) OVER (PARTITION BY store_id ORDER BY m) AS ant\n      FROM g)\nSELECT store_id, fat AS faturamento_junho, acumulado, ROUND(mm, 2) AS media_3m,\n       ROUND(100.0 * (fat - ant) / NULLIF(ant, 0), 2) AS variacao_pct\nFROM p WHERE m = DATE '2026-06-01'\n\nAs janelas enxergam o semestre porque o filtro de junho vem depois delas. A loja 5 aparece com faturamento 0 e variação de -100% graças à grade.`,
          commonErrors: [
            { solution: `${GRID}, p AS (SELECT store_id, m, fat, SUM(fat) OVER (PARTITION BY store_id ORDER BY m) AS acumulado, AVG(fat) OVER (PARTITION BY store_id ORDER BY m ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS mm, LAG(fat) OVER (PARTITION BY store_id ORDER BY m) AS ant FROM g WHERE m = DATE '2026-06-01') SELECT store_id, fat AS faturamento_junho, acumulado, ROUND(mm, 2) AS media_3m, ROUND(100.0 * (fat - ant) / NULLIF(ant, 0), 2) AS variacao_pct FROM p`, message: 'O filtro de junho entrou antes das janelas: o acumulado virou só junho, a média tem 1 mês e o LAG ficou NULL. Calcule tudo na grade completa e filtre no fim.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'O retrato de junho do painel ficou assim. Com base nele, qual recomendação é a mais bem fundamentada?',
          context: {
            table: {
              caption: 'Retrato de junho por loja',
              columns: ['store_id', 'faturamento_junho', 'acumulado', 'media_3m', 'variacao_pct'],
              rows: [
                [1, 2024.0, 5358.8, 1217.83, 155.26],
                [2, 517.9, 6070.9, 475.97, 47.97],
                [3, 1842.6, 8723.3, 1711.03, -30.32],
                [4, 2041.0, 6922.6, 858.13, 1395.24],
                [5, 0, 4950.6, 804.6, -100.0],
                [6, 290.5, 4125.5, 563.8, 70.88],
              ],
            },
          },
          options: [
            'Investigar a loja 5 primeiro: não vendeu nada em junho, algo que nenhuma outra loja mostra; a queda de 30% da loja 3 preocupa menos, pois ela segue com a maior média de 3 meses e o maior acumulado.',
            'Investigar a loja 3 primeiro, porque é a única com variação negativa relevante e uma queda de 30% é grave para a maior loja.',
            'Premiar a loja 4, que cresceu 1395% e por isso tem a melhor tendência do reino.',
            'Não é possível concluir nada, porque as lojas têm tamanhos diferentes.',
          ],
          correct: 0,
          explanation: 'Zero de faturamento num mês inteiro é o sinal mais forte de problema operacional. A loja 3 caiu sobre um maio excepcional, mas mantém a maior média de 3 meses. Os 1395% da loja 4 vêm de uma base de 136,50 em maio, e sua média de 3 meses (858,13) é mediana. Variações grandes sobre bases pequenas pedem a média móvel ao lado.',
          skills: ['sql.interpretation', 'sql.growth', 'sql.moving-average'],
          hints: [
            'Olhe as colunas juntas, não só a variação percentual.',
            'Uma variação enorme pode vir de um mês anterior muito fraco. Compare com a média de 3 meses.',
            'Qual loja tem um sinal que nenhuma métrica suavizada consegue explicar?',
          ],
          commonErrors: [
            { option: 1, message: 'A loja 5 tem -100%: não vendeu nada. A queda da loja 3 é sobre um maio excepcional, e ela ainda tem a maior média de 3 meses. A prioridade é a loja 5.' },
            { option: 2, message: 'Os 1395% vêm de um maio de apenas 136,50. A média de 3 meses da loja 4 é mediana: um mês forte sobre uma base fraca não é tendência.' },
          ],
        },
      ],
    },
  ],
  exam: [
    { prompt: 'Qual é a moldura padrão de SUM(total) OVER (ORDER BY sale_date) no PostgreSQL?', options: ['RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW', 'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW', 'ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING', 'Só a linha atual'], correct: 0, skill: 'Moldura padrão', explanation: 'Com ORDER BY e sem moldura explícita, a moldura é RANGE do início até a linha atual, incluindo os pares (linhas com o mesmo valor de ordenação).' },
    { prompt: 'Quatro vendas foram feitas no mesmo dia. Numa janela ORDER BY sale_date, qual a diferença entre ROWS e RANGE ... AND CURRENT ROW para essas vendas?', options: ['ROWS avança linha a linha e dá acumulados diferentes; RANGE dá o mesmo acumulado às quatro, incluindo o dia inteiro', 'Nenhuma diferença', 'RANGE dá erro com datas repetidas', 'ROWS inclui o dia inteiro e RANGE avança linha a linha'], correct: 0, skill: 'ROWS x RANGE', explanation: 'RANGE trata linhas de mesmo valor como pares e inclui todas. ROWS conta linhas físicas, e a ordem entre empatados deve ser definida com um desempate.' },
    { prompt: 'Qual moldura soma o dia atual e os 6 dias anteriores do calendário, mesmo com dias sem venda?', options: ["RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW, ordenando por uma coluna date", 'ROWS BETWEEN 6 PRECEDING AND CURRENT ROW', 'ROWS BETWEEN 7 PRECEDING AND CURRENT ROW', 'RANGE BETWEEN 6 PRECEDING AND 6 FOLLOWING'], correct: 0, skill: 'RANGE com intervalo', explanation: 'RANGE com deslocamento compara valores do ORDER BY; sobre uma data, aceita INTERVAL. ROWS conta linhas e ignora os dias que faltam.' },
    { prompt: 'Para calcular a média de uma loja nos meses anteriores, sem o mês atual, qual moldura usar?', options: ['ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING', 'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW', 'ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING', 'RANGE BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING'], correct: 0, skill: 'Moldura sem a linha atual', explanation: 'A moldura pode terminar antes da linha atual. No primeiro mês ela fica vazia e o AVG devolve NULL.' },
    { prompt: 'LAG(faturamento, 3, 0) OVER (ORDER BY mes) devolve:', options: ['O faturamento de 3 linhas antes, ou 0 quando essa linha não existe', 'A soma dos 3 meses anteriores', 'O faturamento de 3 meses do calendário antes, mesmo que falte um mês na tabela', 'O faturamento de 3 linhas depois'], correct: 0, skill: 'LAG com deslocamento', explanation: 'O segundo argumento é quantas linhas voltar e o terceiro é o valor padrão. LAG conta linhas, não meses: se faltar um mês, ele volta mais longe no calendário.' },
    { prompt: 'Por que a média de uma loja com março NULL (sem COALESCE) fica diferente da média com março 0?', options: ['AVG ignora NULL e divide só pelos valores presentes', 'AVG trata NULL como 0', 'NULL faz a janela inteira virar NULL', 'Não há diferença'], correct: 0, skill: 'NULL em médias', explanation: 'Agregações ignoram NULL. Se a ausência de venda é faturamento zero, use COALESCE antes da janela para que o mês entre na média.' },
    { prompt: 'MAX(total) OVER (PARTITION BY seller_id ORDER BY sale_date) devolve, em cada linha:', options: ['O maior total do vendedor até aquela data (máximo corrente)', 'O maior total do vendedor no semestre', 'O total da venda anterior', 'O maior total do reino'], correct: 0, skill: 'ORDER BY muda a moldura', explanation: 'O ORDER BY ativa a moldura até a linha atual. Para o máximo do semestre, tire o ORDER BY ou estenda a moldura até UNBOUNDED FOLLOWING.' },
    { prompt: 'Uma loja não vendeu em março. Para comparar abril com o mês anterior do calendário usando LAG, o que fazer antes?', options: ['Gerar a grade completa de meses (por exemplo, com generate_series) e preencher o mês vazio com 0', 'Ordenar por store_id', 'Usar LEAD em vez de LAG', 'Nada, LAG já respeita o calendário'], correct: 0, skill: 'Meses ausentes', explanation: 'LAG anda por linhas. Sem a linha de março, abril seria comparado com fevereiro.' },
    { prompt: 'COUNT(DISTINCT customer_id) OVER (ORDER BY mes) no PostgreSQL:', options: ['Dá erro: DISTINCT não é suportado em window functions; conte cada cliente no mês da primeira compra e acumule', 'Funciona e dá o acumulado de clientes distintos', 'Funciona, mas ignora o ORDER BY', 'Devolve sempre 1'], correct: 0, skill: 'Distintos acumulados', explanation: 'O PostgreSQL não implementa DISTINCT em agregações de janela. A saída clássica é contar a estreia de cada cliente e fazer uma soma acumulada.' },
    { prompt: 'Junho subiu 40% sobre maio, mas a média móvel de 3 meses de junho é a menor do semestre. A leitura correta é:', options: ['Houve recuperação pontual sobre uma base fraca, mas a tendência do trimestre ainda é de queda', 'O reino está em crescimento sustentado', 'A média móvel está errada', 'A variação mensal está errada'], correct: 0, skill: 'Interpretar tendência', explanation: 'A variação mês a mês mede saltos pontuais; a média móvel mostra a tendência. As duas juntas contam a história completa.' },
  ],
  boss: {
    id: 'sql-window-frames-boss',
    name: 'O Relojoeiro Partido',
    epithet: 'Autômato da Ampulheta',
    theme: 'Molduras ROWS e RANGE, médias móveis, LAG e variação entre períodos',
    artKey: 'automaton:sql:RNG',
    dataset: K,
    difficulty: 'hard',
    xpReward: 310,
    coinReward: 120,
    description: 'Um autômato feito de engrenagens e areia que mede o tempo do reino. Uma de suas molduras rachou, e agora ele mistura dias, meses e vendas.',
    lore: 'O Relojoeiro construiu a Ampulheta de Eldoria e conhece cada moldura de cor. Quando uma engrenagem rachou, ele passou a ver meses que não existem e a esquecer dias inteiros. Só quem escolhe a moldura certa para cada pergunta consegue pará-lo.',
    problem: `O Relojoeiro exige cinco medições do tempo do reino. Escolha a moldura certa para cada uma.

• Por mês (mes, 'YYYY-MM'): a média móvel de 3 meses do faturamento do reino (o mês e os 2 anteriores, ou os que existirem).
• Por dia com vendas (dia, a data): a soma do faturamento do reino nos últimos 7 dias corridos (o dia e os 6 anteriores).
• Por loja e mês (store_id e mes, 'YYYY-MM'), nas 36 combinações de janeiro a junho com mês sem venda valendo 0: a variação percentual sobre o mês anterior (NULL ou 0 em janeiro e quando o anterior for 0).
• Por venda (sale_id): a média do total das outras vendas do mesmo vendedor no semestre, sem a própria venda.
• Por mês (mes, 'YYYY-MM'): quantos clientes distintos o reino já tinha conquistado até aquele mês.`,
    objectives: [
      { id: 'sql-window-frames-boss-moving', label: 'Média móvel do reino', description: 'Média de 3 meses do faturamento, por mês.', damage: 20, mode: 'column', keyColumns: ['mes'], skill: 'Média móvel', recoveryStage: 'sql-window-frames', solution: `${MONTHS} SELECT mes, AVG(faturamento) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS v FROM m`, solutionColumn: 'v' },
      { id: 'sql-window-frames-boss-seven-days', label: 'Sete dias corridos', description: 'Soma dos últimos 7 dias do calendário, por dia.', damage: 20, mode: 'column', keyColumns: ['dia'], skill: 'RANGE com intervalo', recoveryStage: 'sql-window-frames', solution: "WITH d AS (SELECT sale_date AS dia, SUM(total) AS fat FROM sales GROUP BY 1) SELECT dia, SUM(fat) OVER (ORDER BY dia RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW) AS v FROM d", solutionColumn: 'v' },
      { id: 'sql-window-frames-boss-growth', label: 'Variação no calendário', description: 'Variação % sobre o mês anterior, por loja e mês.', damage: 20, mode: 'column', keyColumns: ['store_id', 'mes'], skill: 'Variação com meses ausentes', recoveryStage: 'sql-window-frames', solution: `${GRID}, v AS (SELECT store_id, m, fat, LAG(fat) OVER (PARTITION BY store_id ORDER BY m) AS ant FROM g) SELECT store_id, to_char(m, 'YYYY-MM') AS mes, 100.0 * (fat - ant) / NULLIF(ant, 0) AS v FROM v`, solutionColumn: 'v' },
      { id: 'sql-window-frames-boss-others', label: 'As outras vendas', description: 'Média das outras vendas do vendedor, por venda.', damage: 20, mode: 'column', keyColumns: ['sale_id'], skill: 'Moldura com exclusão', recoveryStage: 'sql-window-frames', solution: 'SELECT sale_id, AVG(total) OVER (PARTITION BY seller_id ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING EXCLUDE CURRENT ROW) AS v FROM sales', solutionColumn: 'v' },
      { id: 'sql-window-frames-boss-customers', label: 'Clientes conquistados', description: 'Clientes distintos acumulados, por mês.', damage: 20, mode: 'column', keyColumns: ['mes'], skill: 'Distintos acumulados', recoveryStage: 'sql-window-frames', solution: "WITH p AS (SELECT customer_id, MIN(sale_date) AS d FROM sales GROUP BY 1), n AS (SELECT to_char(d, 'YYYY-MM') AS mes, COUNT(*) AS novos FROM p GROUP BY 1), meses AS (SELECT DISTINCT to_char(sale_date, 'YYYY-MM') AS mes FROM sales) SELECT meses.mes, SUM(COALESCE(n.novos, 0)) OVER (ORDER BY meses.mes) AS v FROM meses LEFT JOIN n ON n.mes = meses.mes", solutionColumn: 'v' },
    ],
    hints: [
      { title: 'Uma moldura por pergunta', cost: 10, body: 'Antes de escrever, decida para cada medição: a moldura conta linhas (ROWS), mede tempo (RANGE com INTERVAL) ou cobre a partição inteira?' },
      { title: 'O calendário manda', cost: 20, body: "Para comparar com o mês anterior do calendário, gere todos os meses com generate_series, cruze com stores e use COALESCE para 0 antes do LAG. Para 7 dias corridos, RANGE BETWEEN INTERVAL '6 days' PRECEDING sobre o total diário." },
      { title: 'Distintos sem DISTINCT', cost: 30, body: 'COUNT(DISTINCT) não funciona em janela. Conte cada cliente no mês da primeira compra e faça uma soma acumulada, sem esquecer os meses sem cliente novo.' },
      { title: 'Solução parcial', cost: 60, body: "SELECT sale_id,\n       AVG(total) OVER (PARTITION BY seller_id\n                        ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING\n                        EXCLUDE CURRENT ROW) AS media_outras\nFROM sales;" },
    ],
  },
}

export default stage
