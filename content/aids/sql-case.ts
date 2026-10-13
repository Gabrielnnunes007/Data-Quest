import type { AidMap } from '../types.ts'

export default {
  // ---------- m1: Rótulos de Preço ----------
  'sql-case-m1-e1': {
    skills: ['sql.case'],
    hints: [
      'A faixa depende só de unit_price. Repare nos limites: 50 e 150 entram na faixa de baixo.',
      'CASE WHEN testa as condições em ordem e devolve o THEN da primeira verdadeira. O ELSE cobre o que sobrou.',
      "Comece com CASE WHEN unit_price <= 50 THEN 'barato' WHEN unit_price <= 150 THEN ... ELSE ... END AS faixa.",
    ],
    explanation: "SELECT name,\n  CASE WHEN unit_price <= 50 THEN 'barato'\n       WHEN unit_price <= 150 THEN 'medio'\n       ELSE 'caro' END AS faixa\nFROM products\n\nO CASE para na primeira condição verdadeira, então o segundo WHEN só vê preços acima de 50 e não precisa repetir esse limite. O <= garante que 50 e 150 fiquem nas faixas de baixo, como pede o enunciado.",
    commonErrors: [
      { solution: "SELECT name, CASE WHEN unit_price <= 150 THEN 'medio' WHEN unit_price <= 50 THEN 'barato' ELSE 'caro' END AS faixa FROM products", message: "A ordem dos WHEN importa: todo preço até 50 também é até 150 e para no primeiro teste como 'medio'. Teste a faixa mais restrita ('barato') primeiro." },
    ],
  },
  'sql-case-m1-e2': {
    skills: ['sql.case'],
    hints: [
      'O porte depende do total de cada venda, com uma única linha de corte em 500.',
      'Com apenas duas categorias, basta um WHEN e um ELSE.',
      "CASE WHEN total >= 500 THEN 'grande' ELSE ... END AS porte, junto com sale_id, de sales.",
    ],
    explanation: "SELECT sale_id,\n  CASE WHEN total >= 500 THEN 'grande' ELSE 'pequena' END AS porte\nFROM sales\n\nO WHEN captura as vendas de 500 ou mais e o ELSE fica com todas as outras. O >= é importante: uma venda de exatamente 500 é grande.",
    commonErrors: [
      { solution: "SELECT sale_id, CASE WHEN total >= 500 THEN 'grande' END AS porte FROM sales", message: "Sem ELSE, o CASE devolve NULL para as vendas que não passam no WHEN. As vendas abaixo de 500 precisam do rótulo 'pequena'." },
    ],
  },
  'sql-case-m1-e3': {
    skills: ['sql.case'],
    hints: [
      'A etiqueta depende só da coluna tier de customers.',
      'Use CASE WHEN comparando o texto do tier, que vai entre aspas simples, e um ELSE para os demais.',
      "CASE WHEN tier = 'ouro' THEN 'VIP' ELSE ... END AS status.",
    ],
    explanation: "SELECT name,\n  CASE WHEN tier = 'ouro' THEN 'VIP' ELSE 'regular' END AS status\nFROM customers\n\nO CASE compara o texto exatamente como está gravado, em minúsculas. Tudo que não for 'ouro' cai no ELSE.",
    commonErrors: [
      { solution: "SELECT name, CASE WHEN tier = 'Ouro' THEN 'VIP' ELSE 'regular' END AS status FROM customers", message: "A comparação de texto diferencia maiúsculas de minúsculas. No dataset o nível está gravado como 'ouro', em minúsculas." },
    ],
  },
  'sql-case-m1-e4': {
    skills: ['sql.case'],
    hints: [
      'São três tipos de pedido definidos pela coluna quantity.',
      'Encadeie WHENs do caso mais restrito para o mais amplo: o CASE para no primeiro verdadeiro.',
      "CASE WHEN quantity = 1 THEN 'unitario' WHEN quantity <= 3 THEN 'pequeno' ELSE ... END AS tipo.",
    ],
    explanation: "SELECT sale_id, quantity,\n  CASE WHEN quantity = 1 THEN 'unitario'\n       WHEN quantity <= 3 THEN 'pequeno'\n       ELSE 'atacado' END AS tipo\nFROM sales\n\nComo a quantidade 1 já foi capturada no primeiro WHEN, o segundo só vê 2 e 3. O ELSE fica com 4 ou mais.",
    commonErrors: [
      { solution: "SELECT sale_id, quantity, CASE WHEN quantity <= 3 THEN 'pequeno' WHEN quantity = 1 THEN 'unitario' ELSE 'atacado' END AS tipo FROM sales", message: "A ordem dos WHEN importa: quantity = 1 também satisfaz <= 3 e cai em 'pequeno' antes de chegar ao teste de 'unitario'. Teste o caso mais restrito primeiro." },
    ],
  },
  'sql-case-m1-e5': {
    skills: ['sql.case', 'sql.expressions', 'sql.cast'],
    hints: [
      'O desconto depende da categoria. O preço final é o unit_price multiplicado por um fator diferente em cada caso.',
      'O CASE pode devolver um número calculado, não só um texto. Depois envolva o resultado com ROUND para fixar as casas.',
      "ROUND(CASE WHEN category = 'Armas' THEN unit_price * 0.90 WHEN category = 'Poções' THEN ... ELSE unit_price END, 2).",
    ],
    explanation: "SELECT name, category, unit_price,\n  ROUND(CASE WHEN category = 'Armas' THEN unit_price * 0.90\n             WHEN category = 'Poções' THEN unit_price * 0.95\n             ELSE unit_price END, 2) AS preco_final\nFROM products\n\nCada THEN calcula o preço com o seu desconto e o ELSE devolve o preço cheio. Dar 10% de desconto é multiplicar por 0.90, não por 0.10.",
    commonErrors: [
      { solution: "SELECT name, category, unit_price, ROUND(CASE WHEN category = 'Armas' THEN unit_price * 0.10 WHEN category = 'Poções' THEN unit_price * 0.05 ELSE unit_price END, 2) AS preco_final FROM products", message: 'Multiplicar por 0.10 dá o valor do desconto, não o preço final. Com 10% de desconto o cliente paga 90% do preço: multiplique por 0.90.' },
      { solution: "SELECT name, category, unit_price, ROUND(CASE WHEN category = 'Armas' THEN unit_price * 0.90 WHEN category = 'Poções' THEN unit_price * 0.95 END, 2) AS preco_final FROM products", message: 'Sem ELSE, o CASE devolve NULL para as categorias sem desconto. Elas devem manter o unit_price original.' },
    ],
  },

  // ---------- m2: Cidades Desconhecidas ----------
  'sql-case-m2-e1': {
    skills: ['sql.coalesce'],
    hints: [
      'Alguns clientes têm a coluna city vazia (NULL). É ela que precisa de um valor substituto.',
      'COALESCE devolve o primeiro argumento que não for NULL. Serve para trocar NULL por um texto padrão.',
      "COALESCE(city, 'Não informada') AS cidade, junto com name, de customers.",
    ],
    explanation: "SELECT name, COALESCE(city, 'Não informada') AS cidade\nFROM customers\n\nCOALESCE devolve city quando ela existe e o texto padrão quando ela é NULL. É um atalho para CASE WHEN city IS NULL THEN ... ELSE city END.",
    commonErrors: [
      { solution: 'SELECT name, city AS cidade FROM customers', message: "Os clientes sem cidade aparecem com NULL. O carteiro quer ver 'Não informada' no lugar: use COALESCE." },
    ],
  },
  'sql-case-m2-e2': {
    skills: ['sql.coalesce'],
    hints: [
      'Nem toda devolução tem o motivo (reason) registrado.',
      'Use a mesma ideia do exercício anterior: uma função que troca NULL por um valor padrão.',
      "COALESCE(reason, 'Sem motivo') AS motivo, junto com return_id, de returns.",
    ],
    explanation: "SELECT return_id, COALESCE(reason, 'Sem motivo') AS motivo\nFROM returns\n\nCOALESCE mantém o motivo quando ele existe e usa 'Sem motivo' quando reason é NULL.",
    commonErrors: [
      { solution: 'SELECT return_id, reason AS motivo FROM returns', message: "As devoluções sem motivo ficam com NULL. Use COALESCE para mostrar 'Sem motivo' nesses casos." },
    ],
  },
  'sql-case-m2-e3': {
    skills: ['sql.case', 'sql.null-filter'],
    hints: [
      'A situação depende de a coluna city estar vazia ou preenchida.',
      'Dentro do CASE, teste NULL com IS NULL. Comparar com = NULL nunca dá verdadeiro.',
      "CASE WHEN city IS NULL THEN 'pendente' ELSE 'ok' END AS cadastro, junto com name e tier.",
    ],
    explanation: "SELECT name, tier,\n  CASE WHEN city IS NULL THEN 'pendente' ELSE 'ok' END AS cadastro\nFROM customers\n\nIS NULL é a única forma de testar ausência de valor. Com city = NULL a condição seria sempre desconhecida e todos cairiam no ELSE.",
    commonErrors: [
      { solution: "SELECT name, tier, CASE WHEN city = NULL THEN 'pendente' ELSE 'ok' END AS cadastro FROM customers", message: "city = NULL nunca é verdadeiro, então todos ficam 'ok'. Para testar ausência de valor use IS NULL." },
    ],
  },
  'sql-case-m2-e4': {
    skills: ['sql.case', 'sql.null-filter', 'sql.in-between'],
    hints: [
      'São três grupos a partir da coluna reason, e um deles é o motivo vazio.',
      'Use IN para testar vários motivos de uma vez e IS NULL para o vazio. Um NULL não cai em nenhum WHEN com IN e iria para o ELSE.',
      "CASE WHEN reason IS NULL THEN 'investigar' WHEN reason IN ('Defeito', 'Produto errado', 'Atraso na entrega') THEN 'loja' ELSE ... END.",
    ],
    explanation: "SELECT return_id,\n  CASE WHEN reason IS NULL THEN 'investigar'\n       WHEN reason IN ('Defeito', 'Produto errado', 'Atraso na entrega') THEN 'loja'\n       ELSE 'cliente' END AS responsabilidade\nFROM returns\n\nO NULL precisa de um WHEN próprio com IS NULL. Sem ele, o motivo vazio não passaria no IN e cairia no ELSE como 'cliente'.",
    commonErrors: [
      { solution: "SELECT return_id, CASE WHEN reason IN ('Defeito', 'Produto errado', 'Atraso na entrega') THEN 'loja' ELSE 'cliente' END AS responsabilidade FROM returns", message: "Os motivos vazios (NULL) caem no ELSE e viram 'cliente'. Eles precisam de um WHEN reason IS NULL próprio para virar 'investigar'." },
    ],
  },
  'sql-case-m2-e5': {
    skills: ['sql.coalesce', 'sql.cast', 'sql.inner-join'],
    hints: [
      'O refund está em returns, mas o total da venda está em sales. Você precisa das duas tabelas.',
      'NULLIF(x, 0) devolve NULL quando x é 0, e dividir por NULL dá NULL em vez de erro. Use 100.0 para a conta não ser inteira.',
      'Junte returns r a sales s pelo sale_id e calcule ROUND(100.0 * r.refund / NULLIF(s.total, 0), 2) AS pct_reembolso.',
    ],
    explanation: 'SELECT r.return_id, ROUND(100.0 * r.refund / NULLIF(s.total, 0), 2) AS pct_reembolso\nFROM returns r\nJOIN sales s ON s.sale_id = r.sale_id\n\nNULLIF transforma um total zero em NULL e evita o erro de divisão por zero. Multiplicar por 100 antes de dividir dá o percentual de 0 a 100.',
    commonErrors: [
      { solution: 'SELECT r.return_id, ROUND(r.refund / NULLIF(s.total, 0), 2) AS pct_reembolso FROM returns r JOIN sales s ON s.sale_id = r.sale_id', message: 'Assim o resultado é uma fração de 0 a 1. O enunciado pede o percentual de 0 a 100: multiplique por 100.' },
    ],
  },

  // ---------- m3: Contagens Condicionais ----------
  'sql-case-m3-e1': {
    skills: ['sql.conditional-agg', 'sql.case', 'sql.group-by'],
    hints: [
      'O resultado tem uma linha por loja, com duas contagens lado a lado.',
      'Um SUM de CASE que vale 1 quando a condição é verdadeira e 0 caso contrário conta só as linhas que passam na condição.',
      'SUM(CASE WHEN total >= 500 THEN 1 ELSE 0 END) AS vendas_grandes, e outro SUM com total < 500, agrupando por store_id.',
    ],
    explanation: 'SELECT store_id,\n  SUM(CASE WHEN total >= 500 THEN 1 ELSE 0 END) AS vendas_grandes,\n  SUM(CASE WHEN total < 500 THEN 1 ELSE 0 END) AS vendas_pequenas\nFROM sales\nGROUP BY store_id\n\nCada CASE marca 1 ou 0 por venda e o SUM soma as marcas dentro do grupo. Assim um único GROUP BY produz várias contagens condicionais na mesma linha.',
    commonErrors: [
      { solution: 'SELECT store_id, COUNT(CASE WHEN total >= 500 THEN 1 ELSE 0 END) AS vendas_grandes, COUNT(CASE WHEN total < 500 THEN 1 ELSE 0 END) AS vendas_pequenas FROM sales GROUP BY store_id', message: 'COUNT conta todo valor que não é NULL, e o 0 do ELSE também conta: as duas colunas viram o total de vendas. Use SUM com 1 e 0, ou COUNT com o ELSE omitido (NULL).' },
    ],
  },
  'sql-case-m3-e2': {
    skills: ['sql.conditional-agg', 'sql.share-of-total', 'sql.null-filter'],
    hints: [
      'Para cada tier você precisa de duas contagens: clientes sem cidade e clientes no total.',
      'Conte os sem cidade com SUM(CASE WHEN city IS NULL ...) e divida por COUNT(*). Use 100.0 para a divisão não ser inteira.',
      'SELECT tier, 100.0 * SUM(CASE WHEN city IS NULL THEN 1 ELSE 0 END) / COUNT(*) ... GROUP BY tier.',
    ],
    explanation: 'SELECT tier,\n  100.0 * SUM(CASE WHEN city IS NULL THEN 1 ELSE 0 END) / COUNT(*) AS pct_sem_cidade\nFROM customers\nGROUP BY tier\n\nO SUM do CASE conta os clientes sem cidade e COUNT(*) conta todos do nível. O 100.0 força a conta decimal: com inteiros, 100 * 1 / 7 viraria 14 em vez de 14.28.',
    commonErrors: [
      { solution: 'SELECT tier, 100 * SUM(CASE WHEN city IS NULL THEN 1 ELSE 0 END) / COUNT(*) AS pct_sem_cidade FROM customers GROUP BY tier', message: 'Com 100 inteiro, a divisão entre inteiros descarta as casas decimais. Use 100.0 para obter o percentual exato.' },
      { solution: 'SELECT tier, 100.0 * SUM(CASE WHEN city IS NULL THEN 1 ELSE 0 END) / COUNT(city) AS pct_sem_cidade FROM customers GROUP BY tier', message: 'COUNT(city) ignora justamente os clientes sem cidade. O denominador deve ser o total de clientes do nível: COUNT(*).' },
    ],
  },
  'sql-case-m3-e3': {
    skills: ['sql.conditional-agg', 'sql.aggregate'],
    hints: [
      'Por loja, uma coluna conta todas as vendas e a outra só as de atacado, definidas pela quantity.',
      'COUNT(*) dá o total do grupo; a contagem condicional usa SUM de um CASE que vale 1 ou 0.',
      'COUNT(*) AS total_vendas e SUM(CASE WHEN quantity >= 4 THEN 1 ELSE 0 END) AS vendas_atacado, agrupando por store_id.',
    ],
    explanation: 'SELECT store_id, COUNT(*) AS total_vendas,\n  SUM(CASE WHEN quantity >= 4 THEN 1 ELSE 0 END) AS vendas_atacado\nFROM sales\nGROUP BY store_id\n\nO total e a parte condicional saem do mesmo grupo. Contar as vendas de atacado não é somar quantity: cada venda vale 1.',
    commonErrors: [
      { solution: 'SELECT store_id, COUNT(*) AS total_vendas, SUM(CASE WHEN quantity >= 4 THEN quantity ELSE 0 END) AS vendas_atacado FROM sales GROUP BY store_id', message: 'Esse SUM soma as unidades das vendas de atacado. O enunciado pede quantas vendas foram de atacado: o THEN deve valer 1.' },
    ],
  },
  'sql-case-m3-e4': {
    skills: ['sql.conditional-agg', 'sql.case'],
    hints: [
      'Cada vendedor vira uma linha, e cada trimestre vira uma coluna. Os dados vão de janeiro a junho de 2026.',
      'Some o total só quando a data cair no trimestre, usando um CASE dentro do SUM, com 0 fora do período.',
      "SUM(CASE WHEN sale_date < '2026-04-01' THEN total ELSE 0 END) AS fat_t1, e o complemento para fat_t2, agrupando por seller_id.",
    ],
    explanation: "SELECT seller_id,\n  SUM(CASE WHEN sale_date < '2026-04-01' THEN total ELSE 0 END) AS fat_t1,\n  SUM(CASE WHEN sale_date >= '2026-04-01' THEN total ELSE 0 END) AS fat_t2\nFROM sales\nGROUP BY seller_id\n\nO CASE dentro do SUM escolhe quais totais entram em cada coluna. O limite 2026-04-01 separa os trimestres: < fica no primeiro e >= no segundo, sem perder nem repetir nenhum dia.",
    commonErrors: [
      { solution: "SELECT seller_id, SUM(CASE WHEN sale_date < '2026-04-01' THEN total ELSE 0 END) AS fat_t1, SUM(CASE WHEN sale_date > '2026-04-01' THEN total ELSE 0 END) AS fat_t2 FROM sales GROUP BY seller_id", message: 'Com > 2026-04-01, as vendas do dia 1º de abril ficam fora dos dois trimestres. O segundo trimestre começa no dia 1º: use >=.' },
    ],
  },
  'sql-case-m3-e5': {
    skills: ['sql.conditional-agg', 'sql.share-of-total', 'sql.cast'],
    hints: [
      'Duas métricas por loja, ambas sobre as vendas grandes: uma é um percentual de vendas, a outra é uma soma de valores.',
      'Para o percentual, conte as grandes com SUM(CASE ... THEN 1 ...) e divida por COUNT(*). Para o faturamento, o THEN devolve o próprio total.',
      'ROUND(100.0 * SUM(CASE WHEN total >= 500 THEN 1 ELSE 0 END) / COUNT(*), 2) e SUM(CASE WHEN total >= 500 THEN total ELSE 0 END).',
    ],
    explanation: 'SELECT store_id,\n  ROUND(100.0 * SUM(CASE WHEN total >= 500 THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_grandes,\n  SUM(CASE WHEN total >= 500 THEN total ELSE 0 END) AS fat_grandes\nFROM sales\nGROUP BY store_id\n\nO mesmo CASE serve para contar (THEN 1) ou para somar valores (THEN total). O 100.0 evita a divisão inteira no percentual.',
    commonErrors: [
      { solution: 'SELECT store_id, ROUND(100 * SUM(CASE WHEN total >= 500 THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_grandes, SUM(CASE WHEN total >= 500 THEN total ELSE 0 END) AS fat_grandes FROM sales GROUP BY store_id', message: 'Com 100 inteiro a divisão é inteira e as casas decimais somem antes do ROUND. Use 100.0.' },
    ],
  },

  // ---------- m4: As Fórmulas do Conselho ----------
  'sql-case-m4-e1': {
    skills: ['sql.case', 'sql.in-between'],
    hints: [
      'A classe de carga depende só de category, e há duas categorias em cada uma das duas primeiras classes.',
      'Dentro do WHEN, IN testa se a categoria está numa lista. O ELSE pega as categorias que sobrarem.',
      "CASE WHEN category IN ('Pergaminhos', 'Poções') THEN 'leve' WHEN category IN (...) THEN 'pesada' ELSE 'especial' END AS carga.",
    ],
    explanation: "SELECT name, category,\n  CASE WHEN category IN ('Pergaminhos', 'Poções') THEN 'leve'\n       WHEN category IN ('Armas', 'Armaduras') THEN 'pesada'\n       ELSE 'especial' END AS carga\nFROM products\n\nO IN dentro do WHEN evita encadear vários OR. Os nomes das categorias precisam bater exatamente, com acento.",
    commonErrors: [
      { solution: "SELECT name, category, CASE WHEN category IN ('Pergaminhos', 'Pocoes') THEN 'leve' WHEN category IN ('Armas', 'Armaduras') THEN 'pesada' ELSE 'especial' END AS carga FROM products", message: "A categoria está gravada como 'Poções', com acento e cedilha. Escrita sem acento, ela não casa e as poções caem no ELSE." },
    ],
  },
  'sql-case-m4-e2': {
    skills: ['sql.conditional-agg', 'sql.multi-join'],
    hints: [
      'O nome da loja vem de stores e a categoria vem de products. As unidades estão em sales.',
      'Junte as três tabelas e use SUM com CASE: o THEN devolve quantity quando a categoria é de guerra.',
      "SUM(CASE WHEN p.category IN ('Armas', 'Armaduras') THEN s.quantity ELSE 0 END) AS unidades_guerra, e o inverso para unidades_outros.",
    ],
    explanation: "SELECT st.name AS store_name,\n  SUM(CASE WHEN p.category IN ('Armas', 'Armaduras') THEN s.quantity ELSE 0 END) AS unidades_guerra,\n  SUM(CASE WHEN p.category IN ('Armas', 'Armaduras') THEN 0 ELSE s.quantity END) AS unidades_outros\nFROM sales s\nJOIN stores st ON st.store_id = s.store_id\nJOIN products p ON p.product_id = s.product_id\nGROUP BY st.name\n\nOs JOINs trazem o nome da loja e a categoria para cada venda. O CASE dentro do SUM decide em qual coluna as unidades entram.",
    commonErrors: [
      { solution: "SELECT st.name AS store_name, SUM(CASE WHEN p.category IN ('Armas', 'Armaduras') THEN 1 ELSE 0 END) AS unidades_guerra, SUM(CASE WHEN p.category IN ('Armas', 'Armaduras') THEN 0 ELSE 1 END) AS unidades_outros FROM sales s JOIN stores st ON st.store_id = s.store_id JOIN products p ON p.product_id = s.product_id GROUP BY st.name", message: 'THEN 1 conta vendas, mas o enunciado pede unidades vendidas. O CASE deve devolver s.quantity.' },
    ],
  },
  'sql-case-m4-e3': {
    skills: ['sql.coalesce', 'sql.left-join', 'sql.null-logic'],
    hints: [
      'O faturamento vem de sales e os reembolsos de returns. A maioria das vendas não tem devolução.',
      'Use LEFT JOIN com returns para manter todas as vendas. Qualquer conta com NULL dá NULL, então trate o refund ausente com COALESCE.',
      'SUM(s.total) - SUM(COALESCE(r.refund, 0)) AS faturamento_liquido, agrupando por se.name.',
    ],
    explanation: 'SELECT se.name AS seller_name, SUM(s.total) AS faturamento,\n  SUM(s.total) - SUM(COALESCE(r.refund, 0)) AS faturamento_liquido\nFROM sales s\nJOIN sellers se ON se.seller_id = s.seller_id\nLEFT JOIN returns r ON r.sale_id = s.sale_id\nGROUP BY se.name\n\nO COALESCE garante que um vendedor sem devolução não fique com NULL: sem ele, SUM(r.refund) daria NULL e faturamento - NULL também seria NULL. O LEFT JOIN mantém todas as vendas no faturamento.',
    commonErrors: [
      { solution: 'SELECT se.name AS seller_name, SUM(s.total) AS faturamento, SUM(s.total) - SUM(r.refund) AS faturamento_liquido FROM sales s JOIN sellers se ON se.seller_id = s.seller_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY se.name', message: 'Para quem não tem devolução, SUM(r.refund) é NULL e a subtração também vira NULL. Use COALESCE para tratar o reembolso ausente como 0.' },
      { solution: 'SELECT se.name AS seller_name, SUM(s.total) AS faturamento, SUM(s.total) - SUM(COALESCE(r.refund, 0)) AS faturamento_liquido FROM sales s JOIN sellers se ON se.seller_id = s.seller_id JOIN returns r ON r.sale_id = s.sale_id GROUP BY se.name', message: 'O INNER JOIN com returns deixa só as vendas devolvidas, e o faturamento fica errado. Use LEFT JOIN para manter todas as vendas.' },
    ],
  },
  'sql-case-m4-e4': {
    skills: ['sql.conditional-agg', 'sql.case', 'sql.cast'],
    hints: [
      'A taxa da comissão depende do total de cada venda, e o resultado é somado por vendedor.',
      'Calcule a comissão venda a venda com um CASE e some dentro do grupo. Depois arredonde.',
      'ROUND(SUM(CASE WHEN s.total >= 500 THEN s.total * 0.08 ELSE s.total * 0.05 END), 2), juntando sellers para ter o nome.',
    ],
    explanation: 'SELECT se.name AS seller_name,\n  ROUND(SUM(CASE WHEN s.total >= 500 THEN s.total * 0.08 ELSE s.total * 0.05 END), 2) AS comissao\nFROM sales s\nJOIN sellers se ON se.seller_id = s.seller_id\nGROUP BY se.name\n\nA faixa vale por venda, então o CASE precisa ficar dentro do SUM. Aplicar a taxa sobre o faturamento total do vendedor daria uma única taxa para todas as vendas dele.',
    commonErrors: [
      { solution: 'SELECT se.name AS seller_name, ROUND(CASE WHEN SUM(s.total) >= 500 THEN SUM(s.total) * 0.08 ELSE SUM(s.total) * 0.05 END, 2) AS comissao FROM sales s JOIN sellers se ON se.seller_id = s.seller_id GROUP BY se.name', message: 'Aqui a faixa é decidida pelo faturamento total do vendedor, que passa de 500 para todos. O escalonamento vale venda a venda: coloque o CASE dentro do SUM.' },
    ],
  },
  'sql-case-m4-e5': {
    skills: ['sql.case', 'sql.coalesce', 'sql.left-join'],
    hints: [
      'TODOS os clientes entram, inclusive os que nunca compraram. Eles precisam de gasto 0 e de um segmento próprio.',
      'Use LEFT JOIN e trate o SUM vazio com COALESCE. No CASE, teste primeiro quem não tem compras e depois as faixas de gasto, da maior para a menor.',
      "CASE WHEN COUNT(s.sale_id) = 0 THEN 'inativo' WHEN SUM(s.total) >= 3000 THEN 'alto' WHEN ... THEN 'medio' ELSE 'baixo' END.",
    ],
    explanation: "SELECT c.name, COALESCE(SUM(s.total), 0) AS gasto_total,\n  CASE WHEN COUNT(s.sale_id) = 0 THEN 'inativo'\n       WHEN SUM(s.total) >= 3000 THEN 'alto'\n       WHEN SUM(s.total) >= 1500 THEN 'medio'\n       ELSE 'baixo' END AS segmento\nFROM customers c\nLEFT JOIN sales s ON s.customer_id = c.customer_id\nGROUP BY c.customer_id, c.name\n\nO CASE pode usar agregações. O teste de 'inativo' vem primeiro porque, sem compras, SUM(s.total) é NULL e cairia no ELSE como 'baixo'.",
    commonErrors: [
      { solution: "SELECT c.name, COALESCE(SUM(s.total), 0) AS gasto_total, CASE WHEN SUM(s.total) >= 3000 THEN 'alto' WHEN SUM(s.total) >= 1500 THEN 'medio' ELSE 'baixo' END AS segmento FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.customer_id, c.name", message: "Quem nunca comprou tem SUM NULL, não passa em nenhum WHEN e cai no ELSE como 'baixo'. Falta um primeiro WHEN para os clientes sem compra ('inativo')." },
      { solution: "SELECT c.name, SUM(s.total) AS gasto_total, CASE WHEN COUNT(s.sale_id) = 0 THEN 'inativo' WHEN SUM(s.total) >= 3000 THEN 'alto' WHEN SUM(s.total) >= 1500 THEN 'medio' ELSE 'baixo' END AS segmento FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.customer_id, c.name", message: 'Para quem nunca comprou, SUM(s.total) é NULL. O enunciado pede 0 nesse caso: envolva a soma com COALESCE.' },
    ],
  },

  // ---------- m5: Os Frascos que Explodem ----------
  'sql-case-m5-e1': {
    skills: ['sql.case'],
    hints: [
      "Repare que toda venda 'premium' (1000 ou mais) também é maior que 500.",
      'O CASE devolve o THEN da primeira condição verdadeira e ignora as seguintes. A condição mais restrita precisa vir antes.',
      "Comece com WHEN total >= 1000 THEN 'premium', depois o teste de 500 e por fim o ELSE 'normal'.",
    ],
    explanation: "SELECT sale_id, total,\n  CASE WHEN total >= 1000 THEN 'premium'\n       WHEN total >= 500 THEN 'alto'\n       ELSE 'normal' END AS nivel\nFROM sales\n\nSe o teste de 500 viesse primeiro, as vendas de 1000 ou mais parariam nele e nunca chegariam a 'premium'. Ordene os WHENs do mais restrito para o mais amplo.",
    commonErrors: [
      { solution: "SELECT sale_id, total, CASE WHEN total >= 500 THEN 'alto' WHEN total >= 1000 THEN 'premium' ELSE 'normal' END AS nivel FROM sales", message: "As vendas de 1000 ou mais já passam no primeiro teste (>= 500) e viram 'alto'. Inverta a ordem: o caso mais restrito vem primeiro." },
    ],
  },
  'sql-case-m5-e2': {
    skills: ['sql.case', 'sql.null-logic'],
    hints: [
      'Há três situações para a coluna city, e uma delas é a ausência de valor.',
      "city = 'Eldoria' é falso para as outras cidades, mas é desconhecido (nem verdadeiro) para NULL, então o NULL escorrega até o ELSE.",
      "Trate o NULL primeiro: CASE WHEN city IS NULL THEN 'desconhecida' WHEN city = 'Eldoria' THEN 'capital' ELSE ... END.",
    ],
    explanation: "SELECT name,\n  CASE WHEN city IS NULL THEN 'desconhecida'\n       WHEN city = 'Eldoria' THEN 'capital'\n       ELSE 'interior' END AS regiao\nFROM customers\n\nO ELSE recebe tudo que nenhum WHEN capturou, inclusive os NULL. Por isso o caso NULL precisa de um WHEN explícito com IS NULL.",
    commonErrors: [
      { solution: "SELECT name, CASE WHEN city = 'Eldoria' THEN 'capital' ELSE 'interior' END AS regiao FROM customers", message: "Os clientes sem cidade caem no ELSE e viram 'interior'. Adicione um WHEN city IS NULL para marcá-los como 'desconhecida'." },
    ],
  },
  'sql-case-m5-e3': {
    skills: ['sql.null-logic', 'sql.coalesce', 'sql.left-join'],
    hints: [
      'A média é por venda, incluindo as vendas sem devolução, que devem valer 0.',
      'Depois do LEFT JOIN, refund é NULL nas vendas sem devolução, e AVG ignora NULL. Troque esse NULL por 0 antes de tirar a média.',
      'FROM sales s LEFT JOIN returns r ON ... GROUP BY s.store_id, com ROUND(AVG(COALESCE(r.refund, 0)), 2).',
    ],
    explanation: 'SELECT s.store_id, ROUND(AVG(COALESCE(r.refund, 0)), 2) AS reembolso_medio\nFROM sales s\nLEFT JOIN returns r ON r.sale_id = s.sale_id\nGROUP BY s.store_id\n\nSem o COALESCE, AVG(r.refund) calcularia a média só das vendas devolvidas, inflando o valor. Com ele, cada venda sem devolução entra como 0 no denominador.',
    commonErrors: [
      { solution: 'SELECT s.store_id, ROUND(AVG(r.refund), 2) AS reembolso_medio FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id', message: 'AVG ignora os NULL e faz a média só das vendas devolvidas, o que infla o valor. Converta o refund ausente em 0 com COALESCE antes da média.' },
    ],
  },
  'sql-case-m5-e4': {
    skills: ['sql.null-logic', 'sql.cast', 'sql.left-join'],
    hints: [
      'Você precisa de duas contagens por loja: todas as vendas e as vendas devolvidas.',
      'Com LEFT JOIN em returns, COUNT(r.return_id) conta só as devolvidas e COUNT(*) conta todas. Atenção à divisão entre inteiros.',
      'ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 2), agrupando por s.store_id.',
    ],
    explanation: 'SELECT s.store_id, ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 2) AS pct_devolvidas\nFROM sales s\nLEFT JOIN returns r ON r.sale_id = s.sale_id\nGROUP BY s.store_id\n\nCOUNT devolve inteiro, e inteiro dividido por inteiro descarta a parte decimal. Começar com 100.0 transforma a conta em decimal antes da divisão.',
    commonErrors: [
      { solution: 'SELECT s.store_id, ROUND(100 * COUNT(r.return_id) / COUNT(*), 2) AS pct_devolvidas FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id', message: 'Com 100 inteiro, a divisão entre contagens é inteira e 100 * 2 / 22 vira 9. Use 100.0 para manter as casas decimais.' },
      { solution: 'SELECT s.store_id, ROUND(100.0 * COUNT(*) / COUNT(*), 2) AS pct_devolvidas FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id', message: 'COUNT(*) no numerador conta todas as vendas e o resultado vira 100. Conte r.return_id, que só existe nas vendas devolvidas.' },
    ],
  },
  'sql-case-m5-e5': {
    skills: ['sql.coalesce', 'sql.null-logic', 'sql.cast'],
    hints: [
      'O denominador é o número de devoluções, que é zero para alguns vendedores.',
      'NULLIF(x, 0) devolve NULL quando x é 0, e dividir por NULL dá NULL sem erro. Também evite a divisão inteira com 1.0.',
      'ROUND(1.0 * COUNT(s.sale_id) / NULLIF(COUNT(r.return_id), 0), 2), com LEFT JOIN em returns e agrupando por se.name.',
    ],
    explanation: 'SELECT se.name AS seller_name,\n  ROUND(1.0 * COUNT(s.sale_id) / NULLIF(COUNT(r.return_id), 0), 2) AS vendas_por_devolucao\nFROM sellers se\nJOIN sales s ON s.seller_id = se.seller_id\nLEFT JOIN returns r ON r.sale_id = s.sale_id\nGROUP BY se.name\n\nNULLIF troca o zero por NULL, então quem não tem devolução recebe NULL em vez de quebrar a consulta. O 1.0 evita que a divisão entre contagens seja inteira.',
    commonErrors: [
      { solution: 'SELECT se.name AS seller_name, ROUND(COUNT(s.sale_id) / NULLIF(COUNT(r.return_id), 0), 2) AS vendas_por_devolucao FROM sellers se JOIN sales s ON s.seller_id = se.seller_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY se.name', message: 'COUNT dividido por COUNT é divisão inteira e as casas decimais somem antes do ROUND. Multiplique por 1.0 antes de dividir.' },
      { solution: 'SELECT se.name AS seller_name, ROUND(1.0 * COUNT(s.sale_id) / NULLIF(COUNT(r.return_id), 0), 2) AS vendas_por_devolucao FROM sellers se JOIN sales s ON s.seller_id = se.seller_id JOIN returns r ON r.sale_id = s.sale_id GROUP BY se.name', message: 'O INNER JOIN com returns deixa só as vendas devolvidas: o numerador passa a contar devoluções e os vendedores sem devolução somem. Use LEFT JOIN.' },
    ],
  },
} satisfies AidMap
