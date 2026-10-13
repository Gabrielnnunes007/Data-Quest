import type { ContentExtra } from '../extra/apply.ts'
import { an, ch, code, sq } from './sql-kit.ts'

/** Sexto exercício de cada missão de JOIN, CASE e DATAS. */
const ext: ContentExtra = {
  exercises: {
    // ---------- JOIN ----------
    'sql-join-m1': [
      sq({
        p: 'O armazém vai separar as vendas de atacado. Para cada venda com 4 unidades ou mais, mostre sale_id, o nome do cliente (customer_name), o nome do produto (product_name) e o nome da loja (store_name).',
        cols: ['sale_id', 'customer_name', 'product_name', 'store_name'],
        sol: `SELECT s.sale_id, c.name AS customer_name, p.name AS product_name, st.name AS store_name
FROM sales s
JOIN customers c ON c.customer_id = s.customer_id
JOIN products p ON p.product_id = s.product_id
JOIN stores st ON st.store_id = s.store_id
WHERE s.quantity >= 4`,
        sk: ['sql.inner-join', 'sql.multi-join', 'sql.where'],
        h: [
          'Quatro nomes vêm de quatro tabelas diferentes, e sales guarda só os ids que levam a elas.',
          'Parta de sales e acrescente um JOIN por tabela, cada um ligando o id da venda ao id da tabela de nomes. O filtro de quantidade fica no WHERE.',
          'Como customers, products e stores têm uma coluna name, dê um alias a cada uma. "4 unidades ou mais" inclui o 4: use >= 4.',
        ],
        why: 'Cada JOIN traduz um id em um nome sem multiplicar linhas, porque cada venda aponta para exatamente um cliente, um produto e uma loja. O filtro fica no WHERE e a fronteira "4 ou mais" pede >=.',
        err: [
          [`SELECT s.sale_id, c.name AS customer_name, p.name AS product_name, st.name AS store_name FROM sales s JOIN customers c ON c.customer_id = s.customer_id JOIN products p ON p.product_id = s.product_id JOIN stores st ON st.store_id = s.store_id WHERE s.quantity > 4`, 'Com > 4 as vendas de exatamente 4 unidades ficam de fora. "4 unidades ou mais" inclui o 4.'],
        ],
      }),
    ],
    'sql-join-m2': [
      sq({
        p: 'O programa de fidelidade quer saber quanto cada nível de cliente rende. Mostre tier e o faturamento total (faturamento) das compras de cada nível, do maior para o menor.',
        cols: ['tier', 'faturamento'],
        ordered: true,
        sol: `SELECT c.tier, SUM(s.total) AS faturamento
FROM sales s
JOIN customers c ON c.customer_id = s.customer_id
GROUP BY c.tier
ORDER BY faturamento DESC`,
        sk: ['sql.inner-join', 'sql.group-by', 'sql.aggregate'],
        h: [
          'O nível (tier) mora em customers, mas o valor das compras mora em sales.',
          'Junte as duas tabelas pelo customer_id e agrupe pela coluna que vem de customers. Depois some o valor de cada venda.',
          'SUM(s.total) dá o faturamento de cada grupo. Para o pódio, ordene pelo alias da soma em ordem decrescente.',
        ],
        why: 'O JOIN leva o nível de cada cliente para a linha da venda; o GROUP BY então soma por nível. Somar a coluna total da venda (e não o preço de tabela do catálogo) mede o que realmente foi pago.',
        err: [
          [`SELECT c.tier, COUNT(*) AS faturamento FROM sales s JOIN customers c ON c.customer_id = s.customer_id GROUP BY c.tier ORDER BY faturamento DESC`, 'COUNT(*) conta vendas, não dinheiro. O faturamento é a soma da coluna total.'],
          [`SELECT c.tier, SUM(p.unit_price) AS faturamento FROM sales s JOIN customers c ON c.customer_id = s.customer_id JOIN products p ON p.product_id = s.product_id GROUP BY c.tier ORDER BY faturamento DESC`, 'O preço de tabela do catálogo ignora a quantidade vendida. Some o total de cada venda.'],
        ],
      }),
    ],
    'sql-join-m3': [
      sq({
        p: 'O gerente quer saber, para cada vendedor, quantas das suas vendas foram devolvidas. Mostre seller_id, o nome do vendedor (seller_name) e a quantidade de devoluções das suas vendas (devolucoes), com 0 para quem nunca teve devolução.',
        cols: ['seller_id', 'seller_name', 'devolucoes'],
        sol: `SELECT se.seller_id, se.name AS seller_name, COUNT(r.return_id) AS devolucoes
FROM sellers se
LEFT JOIN sales s ON s.seller_id = se.seller_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY se.seller_id, se.name`,
        sk: ['sql.left-join', 'sql.multi-join', 'sql.count-distinct'],
        h: [
          'Vendedores sem nenhuma devolução precisam continuar na lista, então o ponto de partida é a tabela de vendedores.',
          'Use LEFT JOIN nas duas pontes: de vendedores para vendas e de vendas para devoluções. A segunda tabela conhece o vendedor apenas pela primeira.',
          'COUNT(r.return_id) ignora os NULLs deixados pelo LEFT JOIN, então vendedores sem devolução ficam com 0. COUNT(*) contaria as vendas.',
        ],
        why: 'Os dois LEFT JOIN mantêm todos os vendedores. Contar a coluna da tabela da direita (r.return_id) dá 0 quando não há par; COUNT(*) contaria a linha única que o LEFT JOIN preserva.',
        err: [
          [`SELECT se.seller_id, se.name AS seller_name, COUNT(*) AS devolucoes FROM sellers se LEFT JOIN sales s ON s.seller_id = se.seller_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY se.seller_id, se.name`, 'COUNT(*) conta todas as vendas do vendedor, devolvidas ou não. Conte a chave da tabela returns.'],
          [`SELECT se.seller_id, se.name AS seller_name, COUNT(r.return_id) AS devolucoes FROM sellers se JOIN sales s ON s.seller_id = se.seller_id JOIN returns r ON r.sale_id = s.sale_id GROUP BY se.seller_id, se.name`, 'Com INNER JOIN os vendedores sem devolução desaparecem. Eles deveriam aparecer com 0.'],
        ],
      }),
    ],
    'sql-join-m4': [
      sq({
        p: 'O conselho quer medir o peso das devoluções em cada loja. Mostre o nome da loja (store_name), o faturamento total (faturamento), o total reembolsado (reembolsado, 0 se não houver) e o percentual do faturamento que foi reembolsado (pct_reembolsado, de 0 a 100, arredondado a 2 casas), da maior para a menor porcentagem.',
        cols: ['store_name', 'faturamento', 'reembolsado', 'pct_reembolsado'],
        ordered: true,
        sol: `SELECT st.name AS store_name,
       SUM(s.total) AS faturamento,
       COALESCE(SUM(r.refund), 0) AS reembolsado,
       ROUND(100.0 * COALESCE(SUM(r.refund), 0) / SUM(s.total), 2) AS pct_reembolsado
FROM stores st
JOIN sales s ON s.store_id = st.store_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY st.name
ORDER BY pct_reembolsado DESC`,
        sk: ['sql.left-join', 'sql.multi-join', 'sql.coalesce'],
        h: [
          'O denominador é o faturamento de TODAS as vendas da loja, inclusive as que nunca foram devolvidas.',
          'Parta das vendas e use LEFT JOIN com returns: a venda sem devolução tem de continuar contando no faturamento, só o reembolso fica NULL.',
          'Cada venda tem no máximo uma devolução, então somar total e refund na mesma consulta não duplica nada. Multiplique por 100.0 antes de dividir.',
        ],
        why: 'O LEFT JOIN preserva todas as vendas no denominador e só acrescenta o reembolso onde existe. Como cada venda tem no máximo uma devolução, as duas somas convivem na mesma consulta sem fan-out.',
        err: [
          [`SELECT st.name AS store_name, SUM(s.total) AS faturamento, COALESCE(SUM(r.refund), 0) AS reembolsado, ROUND(100.0 * COALESCE(SUM(r.refund), 0) / SUM(s.total), 2) AS pct_reembolsado FROM stores st JOIN sales s ON s.store_id = st.store_id JOIN returns r ON r.sale_id = s.sale_id GROUP BY st.name ORDER BY pct_reembolsado DESC`, 'O INNER JOIN com returns descarta as vendas sem devolução: o faturamento fica restrito às vendas devolvidas e a porcentagem explode.'],
        ],
      }),
    ],
    'sql-join-m5': [
      ch({
        p: 'Um analista viu o faturamento das lojas inflado pela consulta do contexto e tentou consertar trocando SUM(s.total) por SUM(DISTINCT s.total). O valor diminuiu, mas continua errado. Por quê?',
        ctx: code(`SELECT st.name, SUM(DISTINCT s.total) AS faturamento
FROM stores st
JOIN sellers se ON se.store_id = st.store_id
JOIN sales s ON s.store_id = st.store_id
GROUP BY st.name`),
        opts: [
          'DISTINCT descarta valores repetidos, não linhas repetidas: vendas diferentes com o mesmo total são descartadas e o resultado fica abaixo do real, enquanto a causa (vendedores e vendas ligados pela loja) continua.',
          'DISTINCT só pode ser usado dentro de COUNT, então o banco ignora o modificador e o valor inflado permanece.',
          'DISTINCT remove a loja do GROUP BY, o que agrupa o reino inteiro numa só linha.',
          'O valor só está errado porque falta um ORDER BY; com ele o DISTINCT passa a funcionar.',
        ],
        ok: 0,
        sk: ['sql.fan-out', 'sql.multi-join', 'sql.debug'],
        h: [
          'Conte quantas linhas existem por venda depois que stores, sellers e sales são ligadas só pelo store_id.',
          'SUM(DISTINCT x) deduplica o VALOR x, sem olhar de qual venda ele veio. Duas vendas de 280,00 virariam uma.',
          'O conserto certo ataca a causa: agregue cada lado separadamente antes de juntá-los, ou conte vendedores com COUNT(DISTINCT) e some as vendas sem o JOIN com sellers.',
        ],
        why: 'A multiplicação vem de ligar duas relações 1:N (vendedores e vendas) pela mesma loja: cada venda aparece uma vez por vendedor. SUM(DISTINCT) tenta esconder o sintoma deduplicando valores, e por isso apaga vendas legítimas de mesmo total. A correção é pré-agregar cada lado ou não juntar o que não precisa.',
        err: [[1, 'O DISTINCT dentro de SUM é válido no PostgreSQL; o problema é outro: ele deduplica valores, não vendas.']],
      }),
    ],

    // ---------- CASE ----------
    'sql-case-m1': [
      sq({
        p: 'Classifique a gravidade de cada devolução pelo valor reembolsado. Mostre return_id e a gravidade: "leve" abaixo de 100, "media" de 100 até 499,99 e "grave" a partir de 500.',
        cols: ['return_id', 'gravidade'],
        sol: `SELECT return_id,
       CASE
         WHEN refund >= 500 THEN 'grave'
         WHEN refund >= 100 THEN 'media'
         ELSE 'leve'
       END AS gravidade
FROM returns`,
        sk: ['sql.case', 'sql.expressions'],
        h: [
          'São três faixas sobre uma única coluna, refund. Quem decide a faixa é o valor do reembolso.',
          'Um CASE avalia as condições de cima para baixo e para na primeira verdadeira. Comece pela faixa mais alta.',
          'Escreva WHEN refund >= 500 primeiro, depois WHEN refund >= 100, e deixe o ELSE para o "leve".',
        ],
        why: 'Como o CASE para na primeira condição verdadeira, a ordem decide o resultado: começando pela faixa mais alta, cada WHEN seguinte só precisa do limite inferior. Se a ordem fosse invertida, todo reembolso acima de 100 cairia em "media".',
        err: [
          [`SELECT return_id, CASE WHEN refund >= 100 THEN 'media' WHEN refund >= 500 THEN 'grave' ELSE 'leve' END AS gravidade FROM returns`, 'Com a faixa de 100 na frente, todo reembolso de 100 ou mais vira "media" e a condição de 500 nunca é alcançada. Teste a faixa mais alta primeiro.'],
        ],
      }),
    ],
    'sql-case-m2': [
      an({
        p: 'Quanto vale a consulta do contexto? Existem 20 clientes na tabela e 3 deles não têm cidade registrada (NULL). Informe o número que ela devolve.',
        ctx: code(`SELECT COUNT(COALESCE(city, 'Não informada'))
FROM customers`),
        ans: [20],
        sk: ['sql.coalesce', 'sql.null-logic', 'sql.interpretation'],
        h: [
          'COUNT(coluna) conta apenas valores que não são NULL. Veja o que entra no COUNT depois do COALESCE.',
          'O COALESCE troca o NULL por um texto antes de o COUNT olhar o valor. Depois dele, ainda existe algum NULL?',
          'Sem NULLs na expressão, COUNT passa a contar todas as linhas da tabela.',
        ],
        why: 'COALESCE roda primeiro e transforma cada cidade vazia em "Não informada". Quando o COUNT recebe a expressão, não sobra nenhum NULL para ignorar, então ele conta os 20 clientes. COUNT(city) puro daria 17.',
        err: [[17, 'Esse é o resultado de COUNT(city). Aqui o COALESCE já trocou os NULLs por texto, então nenhum cliente é ignorado.']],
      }),
    ],
    'sql-case-m3': [
      sq({
        p: 'Para cada vendedor que fez vendas, mostre seller_id, quantas vendas dele foram devolvidas (devolvidas) e quantas não foram (sem_devolucao), numa só linha por vendedor.',
        cols: ['seller_id', 'devolvidas', 'sem_devolucao'],
        sol: `SELECT s.seller_id,
       SUM(CASE WHEN r.return_id IS NOT NULL THEN 1 ELSE 0 END) AS devolvidas,
       SUM(CASE WHEN r.return_id IS NULL THEN 1 ELSE 0 END) AS sem_devolucao
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY s.seller_id`,
        sk: ['sql.conditional-agg', 'sql.case', 'sql.left-join'],
        h: [
          'Cada venda cai em exatamente um dos dois grupos: tem ou não tem devolução.',
          'Para as vendas sem devolução existirem na consulta, o JOIN com returns precisa ser um LEFT JOIN.',
          'Use SUM(CASE WHEN r.return_id IS NOT NULL THEN 1 ELSE 0 END) para um grupo e o teste IS NULL para o outro.',
        ],
        why: 'O LEFT JOIN deixa r.return_id vazio nas vendas sem devolução, e esse vazio vira o critério do CASE. Cada SUM(CASE ...) funciona como um COUNT com condição e as duas colunas saem lado a lado.',
        err: [
          [`SELECT s.seller_id, COUNT(*) AS devolvidas, COUNT(*) AS sem_devolucao FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.seller_id`, 'COUNT(*) conta todas as vendas nas duas colunas. Cada coluna precisa de uma condição própria.'],
          [`SELECT s.seller_id, SUM(CASE WHEN r.return_id IS NOT NULL THEN 1 ELSE 0 END) AS devolvidas, SUM(CASE WHEN r.return_id IS NOT NULL THEN 0 ELSE 1 END) + 1 AS sem_devolucao FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.seller_id`, 'A segunda coluna soma 1 a mais em todos os vendedores. Confira os totais: devolvidas + sem_devolucao deve dar o número de vendas.'],
        ],
      }),
    ],
    'sql-case-m4': [
      sq({
        p: 'A vitrine do reino deve listar as lojas numa ordem política: primeiro as do Norte, depois as do Sul, depois as do Leste e por fim as do Oeste. Dentro de cada região, ordene pelo nome da loja. Mostre name e region.',
        cols: ['name', 'region'],
        ordered: true,
        sol: `SELECT name, region
FROM stores
ORDER BY CASE region
           WHEN 'Norte' THEN 1
           WHEN 'Sul' THEN 2
           WHEN 'Leste' THEN 3
           ELSE 4
         END,
         name`,
        sk: ['sql.case', 'sql.order-by'],
        h: [
          'A ordem pedida não é alfabética, então ORDER BY region sozinho não serve.',
          'Um CASE pode aparecer no ORDER BY e transformar cada região num número que carrega a prioridade.',
          'Ordene primeiro pelo CASE (Norte = 1, Sul = 2, Leste = 3, Oeste = 4) e depois por name para desempatar dentro da região.',
        ],
        why: 'O CASE no ORDER BY cria uma chave de ordenação sob medida: a posição de cada região é uma regra de negócio, não uma ordem do alfabeto. A segunda chave (name) organiza as lojas dentro de cada região.',
        err: [
          [`SELECT name, region FROM stores ORDER BY region, name`, 'A ordem alfabética coloca Leste primeiro e Sul por último. A prioridade Norte, Sul, Leste, Oeste precisa de um CASE no ORDER BY.'],
        ],
      }),
    ],
    'sql-case-m5': [
      sq({
        p: 'Para cada loja, mostre store_id e o valor médio das suas vendas de 1000 ou mais (ticket_grandes, arredondado a 2 casas). Lojas que não tiveram nenhuma venda desse porte devem aparecer com NULL, e não com 0.',
        cols: ['store_id', 'ticket_grandes'],
        sol: `SELECT store_id,
       ROUND(AVG(CASE WHEN total >= 1000 THEN total END), 2) AS ticket_grandes
FROM sales
GROUP BY store_id`,
        sk: ['sql.case', 'sql.null-logic', 'sql.conditional-agg'],
        h: [
          'Todas as lojas devem aparecer, mesmo as que nunca venderam 1000 ou mais.',
          'AVG ignora NULL. Um CASE sem ELSE devolve NULL para as vendas fora da faixa, e elas simplesmente não entram na média.',
          'Evite filtrar no WHERE (a loja sumiria) e evite ELSE 0 (o zero entraria na média e a puxaria para baixo).',
        ],
        why: 'CASE sem ELSE devolve NULL, e AVG ignora NULL: só as vendas grandes entram na média, e a loja que não tem nenhuma recebe NULL. Um ELSE 0 faria o zero participar do cálculo, e um WHERE tiraria a loja do resultado.',
        err: [
          [`SELECT store_id, ROUND(AVG(CASE WHEN total >= 1000 THEN total ELSE 0 END), 2) AS ticket_grandes FROM sales GROUP BY store_id`, 'O ELSE 0 coloca zeros na média e a encolhe: a média passa a ser a de todas as vendas com as pequenas valendo 0.'],
          [`SELECT store_id, ROUND(AVG(total), 2) AS ticket_grandes FROM sales WHERE total >= 1000 GROUP BY store_id`, 'O WHERE elimina as lojas sem venda grande do resultado. Elas deveriam aparecer com NULL.'],
        ],
      }),
    ],

    // ---------- DATAS ----------
    'sql-dates-m1': [
      sq({
        p: 'O cronista desconfia que as vendas se concentram em certos dias do mês. Considerando todos os meses juntos, mostre o dia do mês (dia_do_mes, de 1 a 31) e a quantidade de vendas (qtd) dos dias do mês que somam 7 vendas ou mais no semestre.',
        cols: ['dia_do_mes', 'qtd'],
        sol: `SELECT EXTRACT(DAY FROM sale_date) AS dia_do_mes, COUNT(*) AS qtd
FROM sales
GROUP BY EXTRACT(DAY FROM sale_date)
HAVING COUNT(*) >= 7`,
        sk: ['sql.dates', 'sql.group-by', 'sql.having'],
        h: [
          'Cada dia do mês (1 a 31) junta as vendas de todos os meses. Pense em qual parte da data vira o grupo.',
          'EXTRACT(DAY FROM sale_date) devolve o dia do mês. Agrupe por essa expressão e conte as linhas.',
          'O filtro sobre a contagem vai no HAVING, e "7 ou mais" inclui o 7.',
        ],
        why: 'EXTRACT(DAY ...) ignora mês e ano, então o grupo reúne o mesmo número de dia de todos os meses. Como o filtro é sobre um agregado, ele vai no HAVING, e a fronteira "7 ou mais" pede >=.',
        err: [
          [`SELECT EXTRACT(DAY FROM sale_date) AS dia_do_mes, COUNT(*) AS qtd FROM sales GROUP BY EXTRACT(DAY FROM sale_date) HAVING COUNT(*) > 7`, 'Com > 7 sobra só um dia. Os dias com exatamente 7 vendas também entram em "7 ou mais".'],
          [`SELECT EXTRACT(DOW FROM sale_date) AS dia_do_mes, COUNT(*) AS qtd FROM sales GROUP BY EXTRACT(DOW FROM sale_date) HAVING COUNT(*) >= 7`, 'DOW é o dia da semana (0 a 6), não o dia do mês. Use EXTRACT(DAY ...).'],
        ],
      }),
    ],
    'sql-dates-m2': [
      sq({
        p: 'A guilda quer homenagear os veteranos. Liste name e hired_on dos vendedores com pelo menos 2 anos de casa em 30/06/2026, ou seja, contratados em 30/06/2024 ou antes.',
        cols: ['name', 'hired_on'],
        sol: `SELECT name, hired_on
FROM sellers
WHERE hired_on <= DATE '2026-06-30' - INTERVAL '2 years'`,
        sk: ['sql.date-math', 'sql.where'],
        h: [
          'Em vez de calcular a duração de cada vendedor, compare a data de contratação com uma data de corte.',
          'A data de corte é 30/06/2026 menos 2 anos. Subtrair um INTERVAL de uma data é a forma natural de escrever isso.',
          'Como hired_on é a data mais antiga, use <= (contratados na data de corte ou antes) com DATE \'2026-06-30\' - INTERVAL \'2 years\'.',
        ],
        why: 'Calcular a data de corte uma vez e comparar com a coluna é mais claro (e mais rápido) do que calcular a idade de cada linha. Subtrair 2 anos do dia 30/06/2026 leva a 30/06/2024, e <= inclui quem foi contratado exatamente nesse dia.',
        err: [
          [`SELECT name, hired_on FROM sellers WHERE hired_on <= DATE '2026-06-30' - INTERVAL '1 year'`, 'Esse corte (1 ano) deixa passar todos os vendedores. A pergunta pede 2 anos de casa.'],
          [`SELECT name, hired_on FROM sellers WHERE hired_on >= DATE '2026-06-30' - INTERVAL '2 years'`, 'O sinal está invertido: >= devolve os mais recentes. Veteranos são os contratados na data de corte ou antes.'],
        ],
      }),
    ],
    'sql-dates-m3': [
      sq({
        p: 'Em quantos dias diferentes houve vendas em cada mês? Mostre o primeiro dia do mês como data (mes) e a quantidade de datas distintas com pelo menos uma venda (dias_com_venda).',
        cols: ['mes', 'dias_com_venda'],
        sol: `SELECT DATE_TRUNC('month', sale_date)::date AS mes,
       COUNT(DISTINCT sale_date) AS dias_com_venda
FROM sales
GROUP BY DATE_TRUNC('month', sale_date)::date`,
        sk: ['sql.date-trunc', 'sql.count-distinct', 'sql.group-by'],
        h: [
          'Vários dias do mesmo mês têm mais de uma venda, então contar linhas não responde à pergunta.',
          'Você precisa contar datas, não vendas: COUNT(DISTINCT ...) sobre a coluna da data.',
          'Agrupe pelo primeiro dia do mês e use COUNT(DISTINCT sale_date) como segunda coluna.',
        ],
        why: 'COUNT(*) mede o movimento; COUNT(DISTINCT sale_date) mede a cobertura do calendário, quantos dias tiveram pelo menos uma venda. É a métrica certa para perguntar se a loja "abre" todos os dias.',
        err: [
          [`SELECT DATE_TRUNC('month', sale_date)::date AS mes, COUNT(*) AS dias_com_venda FROM sales GROUP BY DATE_TRUNC('month', sale_date)::date`, 'COUNT(*) conta vendas. Dias com várias vendas seriam contados várias vezes; conte datas distintas.'],
          [`SELECT DATE_TRUNC('month', sale_date)::date AS mes, COUNT(DISTINCT store_id) AS dias_com_venda FROM sales GROUP BY DATE_TRUNC('month', sale_date)::date`, 'COUNT(DISTINCT store_id) conta lojas, não dias. O que se quer contar é a data.'],
        ],
      }),
    ],
    'sql-dates-m4': [
      sq({
        p: 'O gerente quer saber qual dia da semana mais fatura. Mostre uma linha com o dia da semana como número (dia_semana, 0 = domingo e 6 = sábado) e o faturamento acumulado desse dia da semana em todo o semestre (faturamento).',
        cols: ['dia_semana', 'faturamento'],
        sol: `SELECT EXTRACT(DOW FROM sale_date) AS dia_semana, SUM(total) AS faturamento
FROM sales
GROUP BY EXTRACT(DOW FROM sale_date)
ORDER BY faturamento DESC
LIMIT 1`,
        sk: ['sql.dates', 'sql.group-by', 'sql.limit'],
        h: [
          'A pergunta é sobre dinheiro (faturamento), não sobre quantidade de vendas. O dia mais movimentado pode não ser o que mais fatura.',
          'Agrupe pelo dia da semana, some o total e ordene pela soma em ordem decrescente.',
          'LIMIT 1 deixa só a primeira linha da lista ordenada.',
        ],
        why: 'Agrupar por EXTRACT(DOW ...) junta todas as segundas, todas as terças e assim por diante. O critério é a soma do total: o sábado tem mais vendas, mas o domingo fatura mais, porque suas vendas são maiores.',
        err: [
          [`SELECT EXTRACT(DOW FROM sale_date) AS dia_semana, SUM(total) AS faturamento FROM sales GROUP BY EXTRACT(DOW FROM sale_date) ORDER BY COUNT(*) DESC LIMIT 1`, 'Ordenar pela contagem de vendas escolhe o dia mais movimentado, que não é o que mais fatura. Ordene pela soma do total.'],
          [`SELECT EXTRACT(DOW FROM sale_date) AS dia_semana, SUM(total) AS faturamento FROM sales GROUP BY EXTRACT(DOW FROM sale_date) ORDER BY faturamento ASC LIMIT 1`, 'ASC devolve o dia que MENOS fatura. Para o campeão, use DESC.'],
        ],
      }),
    ],
    'sql-dates-m5': [
      an({
        p: 'O tesoureiro conta os dias entre duas datas com a subtração do contexto. Qual número a consulta devolve?',
        ctx: code(`SELECT DATE '2026-03-31' - DATE '2026-01-31' AS dias`),
        ans: [59],
        sk: ['sql.date-math', 'sql.interpretation'],
        h: [
          'Subtrair uma data de outra devolve um número de dias, não de meses.',
          'Janeiro tem 31 dias e fevereiro de 2026 tem 28. Conte quantos dias separam o dia 31 de janeiro do dia 31 de março.',
          'De 31/01 a 28/02 são 28 dias; de 28/02 a 31/03 são mais 31.',
        ],
        why: 'A diferença entre duas datas é o número de dias entre elas, sem contar o dia inicial: 28 (restantes de fevereiro) + 31 (março) = 59. Se o dia final também fosse contado (intervalo inclusivo) o resultado seria 60, e AGE responderia "2 meses", que é outra escala.',
        err: [
          [60, 'Esse número conta os dois extremos. A subtração de datas não conta o dia inicial: dá 59.'],
          [2, 'Dois é a distância em meses. A subtração de datas devolve dias.'],
        ],
      }),
    ],
  },
}

export default ext
