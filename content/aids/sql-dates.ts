import type { AidMap } from '../types.ts'

export default {
  // ---------- m1: O Calendário das Vendas ----------
  'sql-dates-m1-e1': {
    skills: ['sql.dates'],
    hints: [
      'A data de cada venda está em sale_date. Você precisa só de um pedaço dela: o mês.',
      'EXTRACT(parte FROM data) tira uma parte da data como número, por exemplo o ano, o mês ou o dia.',
      'SELECT sale_id, EXTRACT(MONTH FROM sale_date) AS mes FROM sales.',
    ],
    explanation: 'SELECT sale_id, EXTRACT(MONTH FROM sale_date) AS mes\nFROM sales\n\nEXTRACT(MONTH ...) devolve o número do mês, de 1 a 12, sem o ano e sem o dia.',
    commonErrors: [
      { solution: 'SELECT sale_id, EXTRACT(DAY FROM sale_date) AS mes FROM sales', message: 'EXTRACT(DAY ...) devolve o dia do mês, não o mês. A parte que você quer é MONTH.' },
    ],
  },
  'sql-dates-m1-e2': {
    skills: ['sql.dates', 'sql.group-by'],
    hints: [
      'O enunciado define a numeração: 0 é domingo e 6 é sábado. Essa é a convenção de uma parte específica do EXTRACT.',
      'EXTRACT(DOW FROM data) devolve o dia da semana de 0 (domingo) a 6 (sábado). ISODOW usa outra convenção, de 1 a 7.',
      'EXTRACT(DOW FROM sale_date) AS dia_semana, COUNT(*) AS qtd, agrupando por essa expressão (GROUP BY 1).',
    ],
    explanation: 'SELECT EXTRACT(DOW FROM sale_date) AS dia_semana, COUNT(*) AS qtd\nFROM sales\nGROUP BY 1\n\nDOW segue a convenção pedida, com domingo = 0. O GROUP BY 1 agrupa pela primeira coluna do SELECT, evitando repetir a expressão.',
    commonErrors: [
      { solution: 'SELECT EXTRACT(ISODOW FROM sale_date) AS dia_semana, COUNT(*) AS qtd FROM sales GROUP BY 1', message: 'ISODOW numera de 1 (segunda) a 7 (domingo). O enunciado usa 0 = domingo e 6 = sábado, que é a convenção de DOW.' },
    ],
  },
  'sql-dates-m1-e3': {
    skills: ['sql.dates', 'sql.group-by', 'sql.aggregate'],
    hints: [
      'O resultado tem uma linha por mês. O mês sai de sale_date e o valor sai de total.',
      'Agrupe pela expressão que extrai o mês e some o total em cada grupo.',
      'EXTRACT(MONTH FROM sale_date) AS mes, SUM(total) AS faturamento ... GROUP BY 1.',
    ],
    explanation: 'SELECT EXTRACT(MONTH FROM sale_date) AS mes, SUM(total) AS faturamento\nFROM sales\nGROUP BY 1\n\nAgrupar pela parte extraída junta todas as vendas do mesmo mês. Funciona aqui porque todas as vendas são de 2026; com vários anos, meses iguais de anos diferentes se misturariam.',
    commonErrors: [
      { solution: 'SELECT EXTRACT(MONTH FROM sale_date) AS mes, COUNT(*) AS faturamento FROM sales GROUP BY 1', message: 'COUNT(*) conta vendas. Faturamento é a soma da coluna total.' },
    ],
  },
  'sql-dates-m1-e4': {
    skills: ['sql.dates', 'sql.where', 'sql.in-between'],
    hints: [
      'Só as vendas de sábado ou domingo entram. O filtro vem antes da contagem por loja.',
      'Use EXTRACT(DOW ...) no WHERE. Nessa convenção domingo é 0 e sábado é 6.',
      'WHERE EXTRACT(DOW FROM sale_date) IN (0, 6), depois GROUP BY store_id com COUNT(*).',
    ],
    explanation: 'SELECT store_id, COUNT(*) AS vendas_fim_de_semana\nFROM sales\nWHERE EXTRACT(DOW FROM sale_date) IN (0, 6)\nGROUP BY store_id\n\nO WHERE deixa só sábados e domingos e o GROUP BY conta o que sobrou por loja. Em DOW o domingo é 0, não 7.',
    commonErrors: [
      { solution: 'SELECT store_id, COUNT(*) AS vendas_fim_de_semana FROM sales WHERE EXTRACT(DOW FROM sale_date) IN (6, 7) GROUP BY store_id', message: 'Em DOW o domingo é 0, e não existe dia 7. Com IN (6, 7) só os sábados são contados.' },
    ],
  },
  'sql-dates-m1-e5': {
    skills: ['sql.conditional-agg', 'sql.dates'],
    hints: [
      'Uma linha por mês, com duas contagens lado a lado: dias úteis e fim de semana.',
      'Combine EXTRACT(DOW ...) com contagem condicional: SUM de um CASE que vale 1 quando o dia da semana está na faixa.',
      'SUM(CASE WHEN EXTRACT(DOW FROM sale_date) BETWEEN 1 AND 5 THEN 1 ELSE 0 END) AS uteis, e o mesmo com IN (0, 6) para o fim de semana.',
    ],
    explanation: 'SELECT EXTRACT(MONTH FROM sale_date) AS mes,\n  SUM(CASE WHEN EXTRACT(DOW FROM sale_date) BETWEEN 1 AND 5 THEN 1 ELSE 0 END) AS uteis,\n  SUM(CASE WHEN EXTRACT(DOW FROM sale_date) IN (0, 6) THEN 1 ELSE 0 END) AS fim_de_semana\nFROM sales\nGROUP BY 1\n\nCada CASE marca a venda com 1 se ela cai no tipo de dia e o SUM conta as marcas por mês. Segunda a sexta é DOW de 1 a 5; sábado e domingo são 6 e 0.',
    commonErrors: [
      { solution: 'SELECT EXTRACT(MONTH FROM sale_date) AS mes, SUM(CASE WHEN EXTRACT(DOW FROM sale_date) BETWEEN 0 AND 4 THEN 1 ELSE 0 END) AS uteis, SUM(CASE WHEN EXTRACT(DOW FROM sale_date) IN (5, 6) THEN 1 ELSE 0 END) AS fim_de_semana FROM sales GROUP BY 1', message: 'Em DOW, 0 é domingo e 5 é sexta. Dias úteis são de 1 a 5 e o fim de semana é 0 e 6.' },
    ],
  },

  // ---------- m2: Tempo de Casa ----------
  'sql-dates-m2-e1': {
    skills: ['sql.date-math'],
    hints: [
      'A data de contratação está em hired_on. A data de referência é fixa: 30/06/2026.',
      'No PostgreSQL, subtrair uma data de outra dá o número de dias entre elas. Escreva a data fixa como DATE com o texto no formato AAAA-MM-DD.',
      "DATE '2026-06-30' - hired_on AS dias_de_casa, junto com name, de sellers.",
    ],
    explanation: "SELECT name, DATE '2026-06-30' - hired_on AS dias_de_casa\nFROM sellers\n\nDate menos date devolve um inteiro de dias. A data mais recente vem primeiro para o resultado ser positivo.",
    commonErrors: [
      { solution: "SELECT name, hired_on - DATE '2026-06-30' AS dias_de_casa FROM sellers", message: 'A ordem da subtração está invertida e os dias saem negativos. Subtraia a data de contratação da data de referência.' },
    ],
  },
  'sql-dates-m2-e2': {
    skills: ['sql.date-math', 'sql.inner-join'],
    hints: [
      'A data da devolução está em returns, mas a data da venda está em sales.',
      'Junte as tabelas pelo sale_id e subtraia uma data da outra: o resultado é um número de dias.',
      'FROM returns r JOIN sales s ON s.sale_id = r.sale_id, com r.returned_on - s.sale_date AS dias.',
    ],
    explanation: 'SELECT r.return_id, r.returned_on - s.sale_date AS dias\nFROM returns r\nJOIN sales s ON s.sale_id = r.sale_id\n\nO JOIN coloca as duas datas na mesma linha e a subtração devolve os dias entre elas. A devolução vem depois da venda, então ela fica na frente.',
    commonErrors: [
      { solution: 'SELECT r.return_id, s.sale_date - r.returned_on AS dias FROM returns r JOIN sales s ON s.sale_id = r.sale_id', message: 'A subtração está invertida e os dias saem negativos. A devolução é posterior: returned_on - sale_date.' },
    ],
  },
  'sql-dates-m2-e3': {
    skills: ['sql.date-math', 'sql.dates'],
    hints: [
      'Anos completos não são a diferença entre os anos: uma loja aberta em julho de 2020 ainda não fez 6 anos em junho de 2026.',
      'AGE(data_final, data_inicial) devolve um intervalo em anos, meses e dias. Depois é só extrair a parte dos anos.',
      "EXTRACT(YEAR FROM AGE(DATE '2026-06-30', opened_on)) AS anos, junto com name, de stores.",
    ],
    explanation: "SELECT name, EXTRACT(YEAR FROM AGE(DATE '2026-06-30', opened_on)) AS anos\nFROM stores\n\nAGE calcula o intervalo considerando mês e dia, então só conta um ano quando o aniversário já passou. Subtrair os anos das datas contaria um ano a mais para as lojas abertas no segundo semestre.",
    commonErrors: [
      { solution: 'SELECT name, 2026 - EXTRACT(YEAR FROM opened_on) AS anos FROM stores', message: 'A diferença entre os anos ignora o mês e o dia: uma loja aberta em julho ainda não completou o ano em 30/06. Use AGE e extraia os anos completos.' },
    ],
  },
  'sql-dates-m2-e4': {
    skills: ['sql.date-math', 'sql.where'],
    hints: [
      'As datas estão em tabelas diferentes, e o filtro é sobre a diferença entre elas.',
      'Calcule a diferença em dias e repita a mesma expressão no WHERE. Mais de 10 dias exclui exatamente 10.',
      'Depois do JOIN pelo sale_id, use WHERE r.returned_on - s.sale_date > 10.',
    ],
    explanation: 'SELECT r.return_id, r.returned_on - s.sale_date AS dias\nFROM returns r\nJOIN sales s ON s.sale_id = r.sale_id\nWHERE r.returned_on - s.sale_date > 10\n\nO WHERE não enxerga o alias do SELECT, então a expressão é repetida. "Mais de 10" pede > 10: a devolução feita em exatamente 10 dias fica fora.',
    commonErrors: [
      { solution: 'SELECT r.return_id, r.returned_on - s.sale_date AS dias FROM returns r JOIN sales s ON s.sale_id = r.sale_id WHERE r.returned_on - s.sale_date >= 10', message: 'Com >= 10, a devolução feita em exatamente 10 dias entra. O enunciado pede mais de 10 dias: use >.' },
    ],
  },
  'sql-dates-m2-e5': {
    skills: ['sql.date-math', 'sql.aggregate', 'sql.group-by'],
    hints: [
      'A primeira compra é a menor sale_date de cada cliente. O cadastro está em customers.',
      'Agrupe por cliente, pegue MIN(sale_date) e subtraia joined_on. Só os clientes que compraram entram, então INNER JOIN basta.',
      'MIN(s.sale_date) - c.joined_on AS dias_ate_primeira_compra, com GROUP BY c.customer_id, c.joined_on.',
    ],
    explanation: 'SELECT c.customer_id, MIN(s.sale_date) - c.joined_on AS dias_ate_primeira_compra\nFROM customers c\nJOIN sales s ON s.customer_id = c.customer_id\nGROUP BY c.customer_id, c.joined_on\n\nMIN encontra a data da primeira compra de cada cliente. A coluna joined_on entra no GROUP BY para poder ser usada fora da agregação.',
    commonErrors: [
      { solution: 'SELECT c.customer_id, MAX(s.sale_date) - c.joined_on AS dias_ate_primeira_compra FROM customers c JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.customer_id, c.joined_on', message: 'MAX pega a última compra. A primeira compra é a menor data: MIN(s.sale_date).' },
      { solution: 'SELECT c.customer_id, MIN(s.sale_date) - c.joined_on AS dias_ate_primeira_compra FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.customer_id, c.joined_on', message: 'O LEFT JOIN traz também quem nunca comprou, com resultado NULL. O enunciado pede só os clientes que compraram: use INNER JOIN.' },
    ],
  },

  // ---------- m3: Fechamentos ----------
  'sql-dates-m3-e1': {
    skills: ['sql.dates', 'sql.date-trunc', 'sql.group-by'],
    hints: [
      'O trimestre deve aparecer como número de 1 a 4, e ele sai de sale_date.',
      'EXTRACT também tem a parte QUARTER, que devolve o trimestre do ano.',
      'EXTRACT(QUARTER FROM sale_date) AS trimestre, SUM(total) AS faturamento ... GROUP BY 1.',
    ],
    explanation: 'SELECT EXTRACT(QUARTER FROM sale_date) AS trimestre, SUM(total) AS faturamento\nFROM sales\nGROUP BY 1\n\nQUARTER devolve 1 para janeiro a março, 2 para abril a junho e assim por diante. Agrupando por ele, cada trimestre vira uma linha.',
    commonErrors: [
      { solution: "SELECT date_trunc('quarter', sale_date)::date AS trimestre, SUM(total) AS faturamento FROM sales GROUP BY 1", message: 'date_trunc devolve a data de início do trimestre, como 2026-01-01. O enunciado pede o número do trimestre, de 1 a 4: use EXTRACT(QUARTER ...).' },
    ],
  },
  'sql-dates-m3-e2': {
    skills: ['sql.date-trunc', 'sql.count-distinct'],
    hints: [
      'O mês deve aparecer como data (o primeiro dia do mês). E o mesmo cliente pode comprar várias vezes no mês.',
      "date_trunc('month', data) arredonda a data para o primeiro dia do mês. Para contar clientes diferentes, use COUNT(DISTINCT ...).",
      "date_trunc('month', sale_date)::date AS mes, COUNT(DISTINCT customer_id) AS clientes ... GROUP BY 1.",
    ],
    explanation: "SELECT date_trunc('month', sale_date)::date AS mes, COUNT(DISTINCT customer_id) AS clientes\nFROM sales\nGROUP BY 1\n\ndate_trunc devolve um timestamp no início do mês e o ::date o converte em data. COUNT(DISTINCT) conta cada cliente uma vez por mês, mesmo que ele tenha comprado várias vezes.",
    commonErrors: [
      { solution: "SELECT date_trunc('month', sale_date)::date AS mes, COUNT(customer_id) AS clientes FROM sales GROUP BY 1", message: 'COUNT(customer_id) conta compras: um cliente que comprou três vezes no mês vale 3. Use COUNT(DISTINCT customer_id).' },
    ],
  },
  'sql-dates-m3-e3': {
    skills: ['sql.dates', 'sql.aggregate', 'sql.cast'],
    hints: [
      'Uma linha por trimestre, com a quantidade de vendas e o valor médio de cada venda.',
      'Agrupe pelo trimestre extraído da data. O ticket médio é a média de total, arredondada com ROUND.',
      'EXTRACT(QUARTER FROM sale_date) AS trimestre, COUNT(*) AS vendas, ROUND(AVG(total), 2) AS ticket_medio ... GROUP BY 1.',
    ],
    explanation: 'SELECT EXTRACT(QUARTER FROM sale_date) AS trimestre, COUNT(*) AS vendas, ROUND(AVG(total), 2) AS ticket_medio\nFROM sales\nGROUP BY 1\n\nO ticket médio é o faturamento dividido pelo número de vendas, que é exatamente o AVG(total) dentro de cada trimestre.',
    commonErrors: [
      { solution: 'SELECT EXTRACT(QUARTER FROM sale_date) AS trimestre, COUNT(*) AS vendas, ROUND(AVG(unit_price), 2) AS ticket_medio FROM sales GROUP BY 1', message: 'O ticket médio é o valor médio de cada venda, que está em total. unit_price ignora a quantidade comprada.' },
    ],
  },
  'sql-dates-m3-e4': {
    skills: ['sql.dates', 'sql.group-by'],
    hints: [
      'Cada linha é uma combinação de loja e trimestre.',
      'Agrupe por duas colunas: store_id e o trimestre extraído de sale_date.',
      'SELECT store_id, EXTRACT(QUARTER FROM sale_date) AS trimestre, SUM(total) ... GROUP BY 1, 2.',
    ],
    explanation: 'SELECT store_id, EXTRACT(QUARTER FROM sale_date) AS trimestre, SUM(total) AS faturamento\nFROM sales\nGROUP BY 1, 2\n\nGROUP BY 1, 2 agrupa pelas duas primeiras colunas do SELECT, criando uma linha para cada loja em cada trimestre.',
    commonErrors: [
      { solution: 'SELECT store_id, EXTRACT(MONTH FROM sale_date) AS trimestre, SUM(total) AS faturamento FROM sales GROUP BY 1, 2', message: 'EXTRACT(MONTH ...) quebra por mês, não por trimestre. A parte certa é QUARTER.' },
    ],
  },
  'sql-dates-m3-e5': {
    skills: ['sql.conditional-agg', 'sql.date-trunc', 'sql.dates'],
    hints: [
      'Uma linha por mês, e o dia do mês decide em qual quinzena o total entra. O dia 15 pertence à primeira.',
      "Agrupe com date_trunc('month', ...) e use EXTRACT(DAY ...) dentro de um CASE para somar o total só nos dias certos.",
      'SUM(CASE WHEN EXTRACT(DAY FROM sale_date) <= 15 THEN total ELSE 0 END) AS primeira_quinzena, e o complemento com > 15.',
    ],
    explanation: "SELECT date_trunc('month', sale_date)::date AS mes,\n  SUM(CASE WHEN EXTRACT(DAY FROM sale_date) <= 15 THEN total ELSE 0 END) AS primeira_quinzena,\n  SUM(CASE WHEN EXTRACT(DAY FROM sale_date) > 15 THEN total ELSE 0 END) AS segunda_quinzena\nFROM sales\nGROUP BY 1\n\nEXTRACT(DAY ...) dá o dia do mês e o CASE dentro do SUM separa o total por quinzena. O limite 15 vai com <= para a primeira e com > para a segunda, sem sobreposição.",
    commonErrors: [
      { solution: "SELECT date_trunc('month', sale_date)::date AS mes, SUM(CASE WHEN EXTRACT(DAY FROM sale_date) < 15 THEN total ELSE 0 END) AS primeira_quinzena, SUM(CASE WHEN EXTRACT(DAY FROM sale_date) >= 15 THEN total ELSE 0 END) AS segunda_quinzena FROM sales GROUP BY 1", message: 'O dia 15 foi parar na segunda quinzena. A primeira vai do dia 1 ao 15, inclusive: use <= 15 e > 15.' },
    ],
  },

  // ---------- m4: A Vigília do Mercador ----------
  'sql-dates-m4-e1': {
    skills: ['sql.date-trunc', 'sql.aggregate'],
    hints: [
      'A semana deve aparecer como a data da segunda-feira que a abre, não como um número de semana.',
      "date_trunc('week', data) leva a data para a segunda-feira da sua semana. Converta para data com ::date.",
      "date_trunc('week', sale_date)::date AS semana, COUNT(*) AS vendas, SUM(total) AS faturamento ... GROUP BY 1.",
    ],
    explanation: "SELECT date_trunc('week', sale_date)::date AS semana, COUNT(*) AS vendas, SUM(total) AS faturamento\nFROM sales\nGROUP BY 1\n\ndate_trunc('week') arredonda cada data para a segunda-feira da semana, e todas as vendas da mesma semana caem no mesmo grupo.",
    commonErrors: [
      { solution: 'SELECT EXTRACT(WEEK FROM sale_date) AS semana, COUNT(*) AS vendas, SUM(total) AS faturamento FROM sales GROUP BY 1', message: 'EXTRACT(WEEK ...) devolve o número da semana no ano. O gerente quer a data da segunda-feira que abre a semana: use date_trunc.' },
    ],
  },
  'sql-dates-m4-e2': {
    skills: ['sql.date-math', 'sql.aggregate'],
    hints: [
      'A última venda de cada loja é a maior sale_date dela. O nome da loja está em stores.',
      'Agrupe por loja e use MAX(sale_date). A mesma agregação pode entrar numa subtração de datas.',
      "MAX(s.sale_date) AS ultima_venda e DATE '2026-06-30' - MAX(s.sale_date) AS dias_sem_vender, agrupando por st.store_id, st.name.",
    ],
    explanation: "SELECT st.name, MAX(s.sale_date) AS ultima_venda,\n  DATE '2026-06-30' - MAX(s.sale_date) AS dias_sem_vender\nFROM stores st\nJOIN sales s ON s.store_id = st.store_id\nGROUP BY st.store_id, st.name\n\nMAX encontra a venda mais recente da loja e a subtração mede os dias até 30/06. Agrupar também por store_id evita juntar duas lojas que tivessem o mesmo nome.",
    commonErrors: [
      { solution: "SELECT st.name, MIN(s.sale_date) AS ultima_venda, DATE '2026-06-30' - MIN(s.sale_date) AS dias_sem_vender FROM stores st JOIN sales s ON s.store_id = st.store_id GROUP BY st.store_id, st.name", message: 'MIN pega a primeira venda da loja. A última venda é a data mais recente: MAX(s.sale_date).' },
    ],
  },
  'sql-dates-m4-e3': {
    skills: ['sql.having', 'sql.date-math', 'sql.aggregate'],
    hints: [
      'O critério é sobre a ÚLTIMA compra do cliente, não sobre uma compra qualquer.',
      'A última compra é um MAX, e um filtro sobre agregação vai no HAVING, não no WHERE.',
      "Agrupe por c.customer_id, c.name, c.tier e use HAVING DATE '2026-06-30' - MAX(s.sale_date) > 45.",
    ],
    explanation: "SELECT c.name, c.tier, MAX(s.sale_date) AS ultima_compra\nFROM customers c\nJOIN sales s ON s.customer_id = c.customer_id\nGROUP BY c.customer_id, c.name, c.tier\nHAVING DATE '2026-06-30' - MAX(s.sale_date) > 45\n\nO HAVING testa a data da última compra depois de agrupar. Um filtro no WHERE olharia cada compra isolada e deixaria passar quem comprou há muito tempo E também recentemente.",
    commonErrors: [
      { solution: "SELECT c.name, c.tier, MAX(s.sale_date) AS ultima_compra FROM customers c JOIN sales s ON s.customer_id = c.customer_id WHERE DATE '2026-06-30' - s.sale_date > 45 GROUP BY c.customer_id, c.name, c.tier", message: 'O WHERE filtra compras antes de agrupar: um cliente que comprou ontem ainda aparece, com a última compra antiga que sobrou. O teste é sobre MAX(s.sale_date) e vai no HAVING.' },
    ],
  },
  'sql-dates-m4-e4': {
    skills: ['sql.conditional-agg', 'sql.date-math', 'sql.multi-join'],
    hints: [
      'O prazo é a diferença entre returned_on e a data da venda. A loja vem de stores, ligada pela venda.',
      'Junte returns, sales e stores e conte com SUM de CASE, comparando a diferença em dias com 10. Até 10 inclui o 10.',
      'SUM(CASE WHEN r.returned_on - s.sale_date <= 10 THEN 1 ELSE 0 END) AS no_prazo, e o complemento com > 10.',
    ],
    explanation: 'SELECT st.name,\n  SUM(CASE WHEN r.returned_on - s.sale_date <= 10 THEN 1 ELSE 0 END) AS no_prazo,\n  SUM(CASE WHEN r.returned_on - s.sale_date > 10 THEN 1 ELSE 0 END) AS fora_do_prazo\nFROM returns r\nJOIN sales s ON s.sale_id = r.sale_id\nJOIN stores st ON st.store_id = s.store_id\nGROUP BY st.store_id, st.name\n\nPartindo de returns, só aparecem lojas com devolução. A devolução no 10º dia ainda está no prazo, por isso <= 10.',
    commonErrors: [
      { solution: 'SELECT st.name, SUM(CASE WHEN r.returned_on - s.sale_date < 10 THEN 1 ELSE 0 END) AS no_prazo, SUM(CASE WHEN r.returned_on - s.sale_date >= 10 THEN 1 ELSE 0 END) AS fora_do_prazo FROM returns r JOIN sales s ON s.sale_id = r.sale_id JOIN stores st ON st.store_id = s.store_id GROUP BY st.store_id, st.name', message: 'A política aceita até 10 dias, inclusive. Com < 10, a devolução feita no 10º dia é contada como fora do prazo.' },
    ],
  },
  'sql-dates-m4-e5': {
    skills: ['sql.date-math', 'sql.date-trunc', 'sql.conditional-agg'],
    hints: [
      'Os meses têm tamanhos diferentes, então "últimos 7 dias" não começa sempre no mesmo dia do mês.',
      "O primeiro dia do mês seguinte é date_trunc('month', data) + interval '1 month'. A partir dele dá para voltar 7 dias.",
      "SUM(CASE WHEN sale_date >= (date_trunc('month', sale_date) + interval '1 month')::date - 7 THEN total ELSE 0 END), agrupando por mês.",
    ],
    explanation: "SELECT date_trunc('month', sale_date)::date AS mes, SUM(total) AS faturamento,\n  SUM(CASE WHEN sale_date >= (date_trunc('month', sale_date) + interval '1 month')::date - 7\n           THEN total ELSE 0 END) AS ultimos_7_dias\nFROM sales\nGROUP BY 1\n\nO início do mês seguinte menos 7 dias é o primeiro dos últimos 7 dias do mês, seja ele de 28, 30 ou 31 dias. Um corte fixo como dia >= 25 só funciona para meses de 31 dias.",
    commonErrors: [
      { solution: "SELECT date_trunc('month', sale_date)::date AS mes, SUM(total) AS faturamento, SUM(CASE WHEN EXTRACT(DAY FROM sale_date) >= 25 THEN total ELSE 0 END) AS ultimos_7_dias FROM sales GROUP BY 1", message: 'O corte fixo no dia 25 só vale para meses de 31 dias. Em fevereiro os últimos 7 dias começam no dia 22 e em meses de 30 dias, no dia 24. Calcule o limite a partir do fim de cada mês.' },
    ],
  },

  // ---------- m5: Os Paradoxos de Chronos ----------
  'sql-dates-m5-e1': {
    skills: ['sql.date-trunc', 'sql.group-by'],
    hints: [
      'Os cadastros vão de 2024 a 2025, então o mesmo mês aparece em anos diferentes.',
      'Agrupar pelo número do mês juntaria novembro de 2024 com novembro de 2025. Use uma função que mantenha o ano junto.',
      "date_trunc('month', joined_on)::date AS mes, COUNT(*) AS cadastros ... GROUP BY 1.",
    ],
    explanation: "SELECT date_trunc('month', joined_on)::date AS mes, COUNT(*) AS cadastros\nFROM customers\nGROUP BY 1\n\ndate_trunc preserva o ano, então cada mês de cada ano vira seu próprio grupo. EXTRACT(MONTH ...) misturaria meses iguais de anos diferentes.",
    commonErrors: [
      { solution: 'SELECT EXTRACT(MONTH FROM joined_on) AS mes, COUNT(*) AS cadastros FROM customers GROUP BY 1', message: 'EXTRACT(MONTH ...) descarta o ano e soma novembro de 2024 com novembro de 2025. Agrupe pelo primeiro dia do mês, que mantém o ano.' },
    ],
  },
  'sql-dates-m5-e2': {
    skills: ['sql.dates', 'sql.where', 'sql.aggregate'],
    hints: [
      'O enunciado avisa qual data vale para o caixa: a da devolução, que está na própria tabela returns.',
      'Filtre returned_on com um intervalo meio aberto: maior ou igual ao primeiro dia de junho e menor que o primeiro dia de julho.',
      "SELECT SUM(refund) AS reembolsos FROM returns WHERE returned_on >= DATE '2026-06-01' AND returned_on < ...",
    ],
    explanation: "SELECT SUM(refund) AS reembolsos\nFROM returns\nWHERE returned_on >= DATE '2026-06-01' AND returned_on < DATE '2026-07-01'\n\nO período é o da devolução, não o da venda: uma venda de junho devolvida em julho não sai do caixa em junho. O intervalo meio aberto pega o mês inteiro.",
    commonErrors: [
      { solution: "SELECT SUM(r.refund) AS reembolsos FROM returns r JOIN sales s ON s.sale_id = r.sale_id WHERE s.sale_date >= DATE '2026-06-01' AND s.sale_date < DATE '2026-07-01'", message: 'Esse filtro usa a data da venda. O caixa registra o reembolso no dia da devolução: filtre returned_on.' },
    ],
  },
  'sql-dates-m5-e3': {
    skills: ['sql.date-math', 'sql.in-between', 'sql.cast'],
    hints: [
      'Contando o primeiro e o último dia, de 10 a 20 de março são 11 dias, não 10.',
      'Subtrair datas dá a distância entre elas; para contar os dois extremos, some 1. BETWEEN inclui as duas pontas, o que serve bem para colunas date.',
      "Filtre com sale_date BETWEEN DATE '2026-03-10' AND DATE '2026-03-20' e use 1.0 * COUNT(*) / (DATE '2026-03-20' - DATE '2026-03-10' + 1).",
    ],
    explanation: "SELECT COUNT(*) AS vendas,\n  DATE '2026-03-20' - DATE '2026-03-10' + 1 AS dias,\n  1.0 * COUNT(*) / (DATE '2026-03-20' - DATE '2026-03-10' + 1) AS vendas_por_dia\nFROM sales\nWHERE sale_date BETWEEN DATE '2026-03-10' AND DATE '2026-03-20'\n\nA subtração mede o intervalo (10), mas o festival tem 11 dias contando as duas pontas, daí o + 1. O 1.0 evita que a média seja uma divisão inteira.",
    commonErrors: [
      { solution: "SELECT COUNT(*) AS vendas, DATE '2026-03-20' - DATE '2026-03-10' AS dias, 1.0 * COUNT(*) / (DATE '2026-03-20' - DATE '2026-03-10') AS vendas_por_dia FROM sales WHERE sale_date BETWEEN DATE '2026-03-10' AND DATE '2026-03-20'", message: 'A subtração das datas dá 10, mas o festival tem 11 dias contando o primeiro e o último. Some 1 à diferença.' },
      { solution: "SELECT COUNT(*) AS vendas, DATE '2026-03-20' - DATE '2026-03-10' + 1 AS dias, COUNT(*) / (DATE '2026-03-20' - DATE '2026-03-10' + 1) AS vendas_por_dia FROM sales WHERE sale_date BETWEEN DATE '2026-03-10' AND DATE '2026-03-20'", message: 'Contagem dividida por número de dias é divisão inteira e perde as casas decimais. Multiplique por 1.0 antes de dividir.' },
    ],
  },
  'sql-dates-m5-e4': {
    skills: ['sql.date-math', 'sql.date-trunc'],
    hints: [
      'Fevereiro termina no dia 28 e abril e junho no dia 30. Testar só o dia 31 perde esses meses.',
      'O último dia do mês é o primeiro dia do mês seguinte menos 1 dia. O primeiro dia do mês seguinte sai de date_trunc mais um intervalo de 1 mês.',
      "WHERE sale_date = (date_trunc('month', sale_date) + interval '1 month')::date - 1.",
    ],
    explanation: "SELECT sale_id, sale_date\nFROM sales\nWHERE sale_date = (date_trunc('month', sale_date) + interval '1 month')::date - 1\n\nIr ao início do mês seguinte e voltar 1 dia funciona para qualquer tamanho de mês. O ::date transforma o timestamp em data, e date - 1 recua um dia.",
    commonErrors: [
      { solution: 'SELECT sale_id, sale_date FROM sales WHERE EXTRACT(DAY FROM sale_date) = 31', message: 'Nem todo mês tem 31 dias: assim as vendas de 28/02 e de 30/04, por exemplo, ficam de fora. Calcule o último dia de cada mês a partir do início do mês seguinte.' },
    ],
  },
  'sql-dates-m5-e5': {
    skills: ['sql.date-math', 'sql.granularity', 'sql.aggregate'],
    hints: [
      'A média é mensal e o semestre tem 6 meses, mesmo que alguma loja tenha passado um mês sem vender.',
      'Média mensal com mês vazio valendo zero é o faturamento do semestre dividido pelo número de meses do período, não pelo número de meses com venda.',
      "Filtre o semestre com sale_date >= DATE '2026-01-01' AND sale_date < DATE '2026-07-01' e use ROUND(SUM(total) / 6, 2), agrupando por store_id.",
    ],
    explanation: "SELECT store_id, ROUND(SUM(total) / 6, 2) AS media_mensal\nFROM sales\nWHERE sale_date >= DATE '2026-01-01' AND sale_date < DATE '2026-07-01'\nGROUP BY store_id\n\nUm mês sem vendas não gera linha, então uma média dos totais mensais dividiria só pelos meses com venda e inflaria o resultado. Dividir por 6 conta os meses vazios como zero.",
    commonErrors: [
      { solution: "SELECT store_id, ROUND(AVG(fat), 2) AS media_mensal FROM (SELECT store_id, date_trunc('month', sale_date) AS mes, SUM(total) AS fat FROM sales WHERE sale_date >= DATE '2026-01-01' AND sale_date < DATE '2026-07-01' GROUP BY 1, 2) m GROUP BY store_id", message: 'A média dos totais mensais ignora os meses em que a loja não vendeu, porque eles nem geram linha. O enunciado conta esses meses como zero: divida o semestre por 6.' },
      { solution: "SELECT store_id, ROUND(AVG(total), 2) AS media_mensal FROM sales WHERE sale_date >= DATE '2026-01-01' AND sale_date < DATE '2026-07-01' GROUP BY store_id", message: 'AVG(total) é a média por venda, não por mês. O faturamento médio mensal é o faturamento do semestre dividido pelos 6 meses.' },
    ],
  },
} satisfies AidMap
