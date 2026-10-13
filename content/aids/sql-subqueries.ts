import type { AidMap } from '../types.ts'

export default {
  // ---------- m1: Acima da Média ----------
  'sql-subqueries-m1-e1': {
    skills: ['sql.scalar-subquery', 'sql.where'],
    hints: [
      'O filtro depende de um número que você ainda não tem: a média de unit_price de todo o catálogo.',
      'Uma subquery escalar é um SELECT entre parênteses que devolve um único valor e pode ser usada numa comparação do WHERE.',
      'WHERE unit_price > (SELECT AVG(unit_price) FROM products).',
    ],
    explanation: 'SELECT name, unit_price\nFROM products\nWHERE unit_price > (SELECT AVG(unit_price) FROM products)\n\nA subquery calcula a média uma vez e o WHERE compara cada produto com ela. Não dá para escrever WHERE unit_price > AVG(unit_price) direto, porque agregações não podem aparecer no WHERE.',
    commonErrors: [
      { solution: 'SELECT name, unit_price FROM products WHERE unit_price > (SELECT AVG(unit_price) FROM sales)', message: 'Essa média é dos preços nas vendas, em que produtos vendidos mais vezes pesam mais. O enunciado pede a média de preço do catálogo, a tabela products.' },
    ],
  },
  'sql-subqueries-m1-e2': {
    skills: ['sql.scalar-subquery', 'sql.ties'],
    hints: [
      'O enunciado pede TODAS as vendas com o maior total. Pode haver mais de uma com o mesmo valor.',
      'Calcule o maior total com uma subquery escalar e compare cada venda com ele. ORDER BY com LIMIT 1 descartaria os empates.',
      'WHERE total = (SELECT MAX(total) FROM sales).',
    ],
    explanation: 'SELECT sale_id, total\nFROM sales\nWHERE total = (SELECT MAX(total) FROM sales)\n\nComparar com o MAX devolve todas as vendas que empatam no valor máximo. Um ORDER BY total DESC LIMIT 1 mostraria só uma delas.',
    commonErrors: [
      { solution: 'SELECT sale_id, total FROM sales ORDER BY total DESC LIMIT 1', message: 'O LIMIT 1 corta os empates: há mais de uma venda com o maior total. Compare o total com (SELECT MAX(total) FROM sales).' },
    ],
  },
  'sql-subqueries-m1-e3': {
    skills: ['sql.scalar-subquery', 'sql.aggregate'],
    hints: [
      'O resultado é um único número: quantas vendas passam de um limite. O limite é o ticket médio.',
      'Filtre com uma subquery escalar que calcula a média e depois conte as linhas que sobraram.',
      'SELECT COUNT(*) AS qtd FROM sales WHERE total > (SELECT AVG(total) FROM sales).',
    ],
    explanation: 'SELECT COUNT(*) AS qtd\nFROM sales\nWHERE total > (SELECT AVG(total) FROM sales)\n\nA subquery calcula o ticket médio antes do filtro, e o COUNT(*) conta só as vendas que passaram. O ticket médio é a média de total, não de unit_price.',
    commonErrors: [
      { solution: 'SELECT COUNT(*) AS qtd FROM sales WHERE total > (SELECT AVG(unit_price) FROM sales)', message: 'Ticket médio é o valor médio de uma venda, a média de total. A média de unit_price ignora a quantidade e deixa o limite baixo demais.' },
    ],
  },
  'sql-subqueries-m1-e4': {
    skills: ['sql.scalar-subquery', 'sql.where'],
    hints: [
      'As vendas guardam o product_id. Primeiro você precisa descobrir qual é o product_id do produto mais caro.',
      'Subqueries podem ser aninhadas: uma acha o maior preço, outra acha o produto com esse preço, e o filtro externo usa o id dele.',
      'WHERE product_id = (SELECT product_id FROM products WHERE unit_price = (SELECT MAX(unit_price) FROM products)).',
    ],
    explanation: 'SELECT sale_id, quantity, total\nFROM sales\nWHERE product_id = (SELECT product_id FROM products\n                    WHERE unit_price = (SELECT MAX(unit_price) FROM products))\n\nA subquery interna acha o maior preço, a do meio traduz esse preço no product_id e a consulta externa filtra as vendas desse produto. Compare sempre id com id e preço com preço.',
    commonErrors: [
      { solution: 'SELECT sale_id, quantity, total FROM sales WHERE product_id = (SELECT MAX(unit_price) FROM products)', message: 'A subquery devolve um preço, e ele está sendo comparado com product_id. Use outra subquery para achar o product_id do produto com esse preço.' },
    ],
  },
  'sql-subqueries-m1-e5': {
    skills: ['sql.scalar-subquery', 'sql.where', 'sql.cast'],
    hints: [
      'A média de comparação é só das vendas de abril de 2026, e o filtro de abril vale tanto fora quanto dentro da subquery.',
      'Uma subquery escalar pode aparecer no SELECT, numa conta, e também no WHERE. Cada uma precisa do seu próprio filtro de período.',
      "Use (SELECT AVG(total) FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01') no WHERE e em ROUND(total - (...), 2).",
    ],
    explanation: "SELECT sale_id, total,\n  ROUND(total - (SELECT AVG(total) FROM sales\n                 WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01'), 2) AS acima_da_media\nFROM sales\nWHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01'\n  AND total > (SELECT AVG(total) FROM sales\n               WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01')\n\nA subquery não herda o WHERE da consulta externa: sem o filtro dentro dela, a média seria do semestre inteiro. O mesmo valor serve para filtrar e para calcular a diferença.",
    commonErrors: [
      { solution: "SELECT sale_id, total, ROUND(total - (SELECT AVG(total) FROM sales), 2) AS acima_da_media FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01' AND total > (SELECT AVG(total) FROM sales)", message: 'A subquery não herda o filtro de abril da consulta externa, então a média usada é a do semestre inteiro. Repita o filtro de período dentro da subquery.' },
    ],
  },

  // ---------- m2: Destaques Locais ----------
  'sql-subqueries-m2-e1': {
    skills: ['sql.correlated', 'sql.scalar-subquery'],
    hints: [
      'Cada venda é comparada com a média da SUA loja, e cada loja tem uma média diferente.',
      'Uma subquery correlacionada usa uma coluna da consulta externa e é recalculada para cada linha. Dê apelidos diferentes às duas cópias de sales.',
      'WHERE s.total > (SELECT AVG(s2.total) FROM sales s2 WHERE s2.store_id = s.store_id).',
    ],
    explanation: 'SELECT s.sale_id\nFROM sales s\nWHERE s.total > (SELECT AVG(s2.total) FROM sales s2 WHERE s2.store_id = s.store_id)\n\nO s2.store_id = s.store_id liga a subquery à linha externa, então a média é recalculada para a loja de cada venda. Sem essa correlação, a média seria a do reino inteiro.',
    commonErrors: [
      { solution: 'SELECT s.sale_id FROM sales s WHERE s.total > (SELECT AVG(s2.total) FROM sales s2)', message: 'Sem a ligação com a loja da venda externa, a subquery calcula a média de todas as vendas. Correlacione com s2.store_id = s.store_id.' },
    ],
  },
  'sql-subqueries-m2-e2': {
    skills: ['sql.exists', 'sql.correlated'],
    hints: [
      'A pergunta é sobre algo que NUNCA aconteceu: nenhuma venda daquele produto para um cliente ouro.',
      'NOT EXISTS (subquery) é verdadeiro quando a subquery não devolve nenhuma linha. A subquery precisa ligar sales a customers para conhecer o tier.',
      "WHERE NOT EXISTS (SELECT 1 FROM sales s JOIN customers c ON ... WHERE s.product_id = p.product_id AND c.tier = 'ouro').",
    ],
    explanation: "SELECT p.name\nFROM products p\nWHERE NOT EXISTS (SELECT 1 FROM sales s\n                  JOIN customers c ON c.customer_id = s.customer_id\n                  WHERE s.product_id = p.product_id AND c.tier = 'ouro')\n\nPara cada produto, a subquery procura alguma venda dele a um cliente ouro, e o NOT EXISTS mantém o produto só se não achar nenhuma. Filtrar tier <> 'ouro' num JOIN responderia outra pergunta: quais produtos algum cliente não ouro comprou.",
    commonErrors: [
      { solution: "SELECT DISTINCT p.name FROM products p JOIN sales s ON s.product_id = p.product_id JOIN customers c ON c.customer_id = s.customer_id WHERE c.tier <> 'ouro'", message: "Isso lista produtos que algum cliente não ouro comprou, mesmo que um ouro também tenha comprado. Para 'nunca comprado por ouro', use NOT EXISTS sobre as vendas para clientes ouro." },
    ],
  },
  'sql-subqueries-m2-e3': {
    skills: ['sql.correlated', 'sql.scalar-subquery'],
    hints: [
      'Cada produto é comparado com a média da sua própria categoria, não do catálogo inteiro.',
      'Use uma subquery correlacionada sobre products, com um segundo apelido, que filtra pela categoria do produto externo.',
      'WHERE p.unit_price > (SELECT AVG(p2.unit_price) FROM products p2 WHERE p2.category = p.category).',
    ],
    explanation: 'SELECT p.name, p.category, p.unit_price\nFROM products p\nWHERE p.unit_price > (SELECT AVG(p2.unit_price) FROM products p2 WHERE p2.category = p.category)\n\nA condição p2.category = p.category faz a média ser recalculada para a categoria de cada produto. Os apelidos p e p2 distinguem a linha externa da tabela da subquery.',
    commonErrors: [
      { solution: 'SELECT p.name, p.category, p.unit_price FROM products p WHERE p.unit_price > (SELECT AVG(p2.unit_price) FROM products p2)', message: 'Essa média é do catálogo inteiro. O enunciado compara com a média da própria categoria: correlacione com p2.category = p.category.' },
    ],
  },
  'sql-subqueries-m2-e4': {
    skills: ['sql.exists', 'sql.correlated', 'sql.anti-join'],
    hints: [
      'O vendedor entra se não existe NENHUMA venda dele em junho de 2026, inclusive quem não tem venda nenhuma.',
      'Use NOT EXISTS com uma subquery correlacionada que procura vendas do vendedor dentro do período.',
      "WHERE NOT EXISTS (SELECT 1 FROM sales s WHERE s.seller_id = se.seller_id AND s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01').",
    ],
    explanation: "SELECT se.seller_id, se.name\nFROM sellers se\nWHERE NOT EXISTS (SELECT 1 FROM sales s\n                  WHERE s.seller_id = se.seller_id\n                    AND s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01')\n\nO NOT EXISTS testa o vendedor inteiro: ele só passa se a subquery não encontrar nenhuma venda dele em junho. Filtrar vendas fora de junho num JOIN olharia venda por venda e deixaria passar quem vendeu em junho e em outros meses.",
    commonErrors: [
      { solution: "SELECT DISTINCT se.seller_id, se.name FROM sellers se JOIN sales s ON s.seller_id = se.seller_id WHERE s.sale_date < '2026-06-01'", message: 'Isso lista quem vendeu antes de junho, o que inclui quem também vendeu em junho. A pergunta é sobre a ausência de vendas no mês: use NOT EXISTS.' },
    ],
  },
  'sql-subqueries-m2-e5': {
    skills: ['sql.correlated', 'sql.top-n-group', 'sql.ties'],
    hints: [
      'Cada vendedor tem o seu próprio recorde, e você quer as vendas que batem exatamente esse valor.',
      'Use uma subquery correlacionada que calcula o MAX(total) só das vendas do mesmo vendedor da linha externa.',
      'WHERE s.total = (SELECT MAX(s2.total) FROM sales s2 WHERE s2.seller_id = s.seller_id).',
    ],
    explanation: 'SELECT s.sale_id, s.seller_id, s.total\nFROM sales s\nWHERE s.total = (SELECT MAX(s2.total) FROM sales s2 WHERE s2.seller_id = s.seller_id)\n\nA subquery é recalculada para o vendedor de cada venda e devolve o recorde dele. Se um vendedor tiver duas vendas empatadas no recorde, as duas aparecem.',
    commonErrors: [
      { solution: 'SELECT s.sale_id, s.seller_id, s.total FROM sales s WHERE s.total = (SELECT MAX(s2.total) FROM sales s2)', message: 'Sem correlação, a subquery devolve o maior total do reino e só os vendedores donos desse recorde aparecem. Ligue a subquery ao vendedor: s2.seller_id = s.seller_id.' },
    ],
  },

  // ---------- m3: Colecionadores de Artefatos ----------
  'sql-subqueries-m3-e1': {
    skills: ['sql.in-subquery', 'sql.inner-join'],
    hints: [
      'Cada cliente deve aparecer uma vez só, mesmo que tenha comprado vários Artefatos.',
      'Filtre customers com IN (subquery): a subquery devolve os customer_id que compraram Artefatos, e o IN não duplica o cliente.',
      "WHERE customer_id IN (SELECT s.customer_id FROM sales s JOIN products p ON p.product_id = s.product_id WHERE p.category = 'Artefatos').",
    ],
    explanation: "SELECT customer_id, name\nFROM customers\nWHERE customer_id IN (SELECT s.customer_id FROM sales s\n                      JOIN products p ON p.product_id = s.product_id\n                      WHERE p.category = 'Artefatos')\n\nO IN só pergunta se o cliente está na lista, então cada cliente aparece no máximo uma vez. Um JOIN direto repetiria o cliente para cada Artefato comprado.",
    commonErrors: [
      { solution: "SELECT c.customer_id, c.name FROM customers c JOIN sales s ON s.customer_id = c.customer_id JOIN products p ON p.product_id = s.product_id WHERE p.category = 'Artefatos'", message: 'O JOIN repete o cliente a cada Artefato comprado. Use IN com subquery (ou DISTINCT) para listar cada cliente uma vez.' },
    ],
  },
  'sql-subqueries-m3-e2': {
    skills: ['sql.exists', 'sql.correlated'],
    hints: [
      'Agora a lista é de vendedores, e de novo cada um deve aparecer uma vez só.',
      'EXISTS (subquery) é verdadeiro se a subquery devolver pelo menos uma linha. Correlacione a subquery com o vendedor da consulta externa.',
      "WHERE EXISTS (SELECT 1 FROM sales s JOIN products p ON ... WHERE s.seller_id = se.seller_id AND p.category = 'Artefatos').",
    ],
    explanation: "SELECT seller_id, name\nFROM sellers se\nWHERE EXISTS (SELECT 1 FROM sales s\n              JOIN products p ON p.product_id = s.product_id\n              WHERE s.seller_id = se.seller_id AND p.category = 'Artefatos')\n\nO EXISTS para no primeiro Artefato encontrado e não multiplica linhas, então cada vendedor aparece uma vez. O SELECT 1 é só convenção: o EXISTS olha se há linhas, não o que elas contêm.",
    commonErrors: [
      { solution: "SELECT se.seller_id, se.name FROM sellers se JOIN sales s ON s.seller_id = se.seller_id JOIN products p ON p.product_id = s.product_id WHERE p.category = 'Artefatos'", message: 'O JOIN repete o vendedor para cada Artefato vendido. Use EXISTS (ou DISTINCT) para que cada vendedor apareça uma vez.' },
    ],
  },
  'sql-subqueries-m3-e3': {
    skills: ['sql.in-subquery', 'sql.inner-join'],
    hints: [
      'A devolução não sabe o produto, só o sale_id. O produto da devolução está na venda.',
      'Monte uma subquery que liga returns a sales e devolve os product_id devolvidos. Filtre products com IN.',
      'WHERE product_id IN (SELECT s.product_id FROM returns r JOIN sales s ON s.sale_id = r.sale_id).',
    ],
    explanation: 'SELECT product_id, name\nFROM products\nWHERE product_id IN (SELECT s.product_id FROM returns r JOIN sales s ON s.sale_id = r.sale_id)\n\nA subquery traduz cada devolução no produto vendido. O IN mantém cada produto uma vez, mesmo que ele tenha sido devolvido mais de uma vez.',
    commonErrors: [
      { solution: 'SELECT product_id, name FROM products WHERE product_id IN (SELECT sale_id FROM returns)', message: 'A subquery devolve ids de vendas, não de produtos. Passe por sales para descobrir o product_id de cada venda devolvida.' },
      { solution: 'SELECT p.product_id, p.name FROM products p JOIN sales s ON s.product_id = p.product_id JOIN returns r ON r.sale_id = s.sale_id', message: 'O JOIN repete o produto para cada devolução. O enunciado pede cada produto uma vez: use IN com subquery ou DISTINCT.' },
    ],
  },
  'sql-subqueries-m3-e4': {
    skills: ['sql.exists', 'sql.correlated', 'sql.anti-join'],
    hints: [
      'São duas condições: o cliente já comprou alguma coisa, E nunca comprou um Artefato.',
      'Combine EXISTS (tem alguma venda) com NOT EXISTS (não tem venda de Artefato), as duas correlacionadas com o cliente.',
      "WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id) AND NOT EXISTS (... AND p.category = 'Artefatos').",
    ],
    explanation: "SELECT c.customer_id, c.name\nFROM customers c\nWHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)\n  AND NOT EXISTS (SELECT 1 FROM sales s\n                  JOIN products p ON p.product_id = s.product_id\n                  WHERE s.customer_id = c.customer_id AND p.category = 'Artefatos')\n\nO NOT EXISTS sozinho também aceitaria quem nunca comprou nada, porque essa pessoa não tem nenhuma compra de Artefato. O EXISTS garante que o cliente já é comprador.",
    commonErrors: [
      { solution: "SELECT c.customer_id, c.name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.customer_id = c.customer_id AND p.category = 'Artefatos')", message: 'Quem nunca comprou nada também não comprou Artefatos e entrou na lista. Falta exigir que o cliente já tenha comprado: um EXISTS sobre as vendas dele.' },
    ],
  },
  'sql-subqueries-m3-e5': {
    skills: ['sql.exists', 'sql.correlated', 'sql.logic'],
    hints: [
      'O cliente precisa ter as duas coisas: pelo menos um Artefato E pelo menos uma Arma, provavelmente em compras diferentes.',
      'Uma única venda não pode ser das duas categorias. Use dois EXISTS separados, um para cada categoria, ligados por AND.',
      "WHERE EXISTS (... AND p.category = 'Artefatos') AND EXISTS (... AND p.category = 'Armas'), cada um correlacionado com c.customer_id.",
    ],
    explanation: "SELECT c.customer_id, c.name\nFROM customers c\nWHERE EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id\n              WHERE s.customer_id = c.customer_id AND p.category = 'Artefatos')\n  AND EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id\n              WHERE s.customer_id = c.customer_id AND p.category = 'Armas')\n\nCada EXISTS verifica uma categoria em qualquer compra do cliente. Um IN ('Artefatos', 'Armas') num só filtro aceitaria quem comprou apenas uma das duas.",
    commonErrors: [
      { solution: "SELECT c.customer_id, c.name FROM customers c WHERE EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.customer_id = c.customer_id AND p.category IN ('Artefatos', 'Armas'))", message: 'O IN aceita quem comprou Artefatos OU Armas. O enunciado exige as duas categorias: use dois EXISTS ligados por AND.' },
    ],
  },

  // ---------- m4: Os Rastros na Caverna ----------
  'sql-subqueries-m4-e1': {
    skills: ['sql.exists', 'sql.in-subquery', 'sql.correlated'],
    hints: [
      'Duas condições sobre o mesmo cliente: comprou entre janeiro e março, e não comprou em junho.',
      'Use IN para a presença no primeiro trimestre e NOT EXISTS para a ausência em junho. A subquery do NOT EXISTS precisa estar ligada ao cliente.',
      "c.customer_id IN (SELECT customer_id FROM sales WHERE sale_date < DATE '2026-04-01') AND NOT EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id AND ...junho...).",
    ],
    explanation: "SELECT c.customer_id, c.name\nFROM customers c\nWHERE c.customer_id IN (SELECT customer_id FROM sales WHERE sale_date < DATE '2026-04-01')\n  AND NOT EXISTS (SELECT 1 FROM sales s\n                  WHERE s.customer_id = c.customer_id\n                    AND s.sale_date >= DATE '2026-06-01' AND s.sale_date < DATE '2026-07-01')\n\nO IN confirma a compra no trimestre e o NOT EXISTS correlacionado confirma que aquele cliente não comprou em junho. Sem a correlação, o NOT EXISTS perguntaria se alguém comprou em junho.",
    commonErrors: [
      { solution: "SELECT c.customer_id, c.name FROM customers c WHERE c.customer_id IN (SELECT customer_id FROM sales WHERE sale_date < DATE '2026-04-01') AND NOT EXISTS (SELECT 1 FROM sales s WHERE s.sale_date >= DATE '2026-06-01' AND s.sale_date < DATE '2026-07-01')", message: 'O NOT EXISTS não está ligado ao cliente: ele pergunta se houve qualquer venda em junho, e como houve, ninguém passa. Adicione s.customer_id = c.customer_id na subquery.' },
    ],
  },
  'sql-subqueries-m4-e2': {
    skills: ['sql.scalar-subquery', 'sql.having'],
    hints: [
      'Compare a média das compras de cada cliente com a média de todas as vendas do reino.',
      'O ticket do cliente é uma agregação por grupo, então o filtro vai no HAVING. O valor de referência vem de uma subquery escalar.',
      'GROUP BY c.customer_id, c.name HAVING AVG(s.total) > (SELECT AVG(total) FROM sales).',
    ],
    explanation: 'SELECT c.name, ROUND(AVG(s.total), 2) AS ticket_medio\nFROM customers c\nJOIN sales s ON s.customer_id = c.customer_id\nGROUP BY c.customer_id, c.name\nHAVING AVG(s.total) > (SELECT AVG(total) FROM sales)\n\nO HAVING compara a média de cada cliente, calculada depois do agrupamento, com a média geral vinda da subquery. Filtrar no WHERE descartaria vendas antes da média e mudaria o ticket do cliente.',
    commonErrors: [
      { solution: 'SELECT c.name, ROUND(AVG(s.total), 2) AS ticket_medio FROM customers c JOIN sales s ON s.customer_id = c.customer_id WHERE s.total > (SELECT AVG(total) FROM sales) GROUP BY c.customer_id, c.name', message: 'O WHERE descarta as vendas abaixo da média antes de calcular o ticket do cliente, inflando o valor. O teste é sobre a média do cliente e vai no HAVING.' },
    ],
  },
  'sql-subqueries-m4-e3': {
    skills: ['sql.in-subquery', 'sql.scalar-subquery', 'sql.limit'],
    hints: [
      'Primeiro descubra qual produto mais faturou (soma de total). Só depois procure quem o comprou.',
      'Uma subquery com GROUP BY, ORDER BY e LIMIT 1 devolve o product_id campeão. Em volta dela, outra subquery pega os clientes que o compraram.',
      'WHERE customer_id IN (SELECT customer_id FROM sales WHERE product_id = (SELECT product_id FROM sales GROUP BY product_id ORDER BY SUM(total) DESC LIMIT 1)).',
    ],
    explanation: 'SELECT name\nFROM customers\nWHERE customer_id IN (SELECT customer_id FROM sales\n                      WHERE product_id = (SELECT product_id FROM sales\n                                          GROUP BY product_id\n                                          ORDER BY SUM(total) DESC LIMIT 1))\n\nA subquery mais interna acha o produto de maior faturamento, a do meio lista os compradores dele e o IN mostra cada cliente uma vez. "Mais faturou" é a soma de total, não de unidades.',
    commonErrors: [
      { solution: 'SELECT name FROM customers WHERE customer_id IN (SELECT customer_id FROM sales WHERE product_id = (SELECT product_id FROM sales GROUP BY product_id ORDER BY SUM(quantity) DESC LIMIT 1))', message: 'SUM(quantity) escolhe o produto que mais vendeu unidades. O que mais faturou é o de maior soma de total.' },
    ],
  },
  'sql-subqueries-m4-e4': {
    skills: ['sql.derived-table', 'sql.correlated', 'sql.coalesce'],
    hints: [
      'Um cliente sem compras num trimestre tem gasto 0 nesse trimestre, e isso precisa valer na comparação.',
      'Calcule os dois gastos numa tabela derivada (subquery no FROM) e filtre por fora. Uma soma sem linhas dá NULL, e qualquer comparação com NULL falha.',
      'Dentro do FROM, use COALESCE((SELECT SUM(s.total) FROM sales s WHERE s.customer_id = c.customer_id AND ...), 0) para cada trimestre, e por fora WHERE gasto_t2 > gasto_t1.',
    ],
    explanation: "SELECT name, gasto_t1, gasto_t2\nFROM (SELECT c.name,\n        COALESCE((SELECT SUM(s.total) FROM sales s\n                  WHERE s.customer_id = c.customer_id AND s.sale_date < DATE '2026-04-01'), 0) AS gasto_t1,\n        COALESCE((SELECT SUM(s.total) FROM sales s\n                  WHERE s.customer_id = c.customer_id\n                    AND s.sale_date >= DATE '2026-04-01' AND s.sale_date < DATE '2026-07-01'), 0) AS gasto_t2\n      FROM customers c) t\nWHERE gasto_t2 > gasto_t1\n\nA tabela derivada permite filtrar pelos aliases gasto_t1 e gasto_t2. O COALESCE é essencial: sem ele, quem não comprou no 1º trimestre teria gasto_t1 NULL e a comparação nunca seria verdadeira.",
    commonErrors: [
      { solution: "SELECT name, gasto_t1, gasto_t2 FROM (SELECT c.name, (SELECT SUM(s.total) FROM sales s WHERE s.customer_id = c.customer_id AND s.sale_date < DATE '2026-04-01') AS gasto_t1, (SELECT SUM(s.total) FROM sales s WHERE s.customer_id = c.customer_id AND s.sale_date >= DATE '2026-04-01' AND s.sale_date < DATE '2026-07-01') AS gasto_t2 FROM customers c) t WHERE gasto_t2 > gasto_t1", message: 'Quem não comprou no 1º trimestre fica com gasto_t1 NULL, e gasto_t2 > NULL nunca é verdadeiro, então esses clientes somem. Use COALESCE para valer 0.' },
    ],
  },
  'sql-subqueries-m4-e5': {
    skills: ['sql.in-subquery', 'sql.count-distinct', 'sql.scalar-subquery'],
    hints: [
      'O número de categorias do catálogo não deve ser escrito à mão: ele sai da própria tabela products.',
      'Para cada cliente, conte as categorias diferentes que ele comprou com COUNT(DISTINCT) e compare no HAVING com uma subquery que conta as categorias existentes.',
      'GROUP BY s.customer_id HAVING COUNT(DISTINCT p.category) = (SELECT COUNT(DISTINCT category) FROM products), dentro de um IN.',
    ],
    explanation: 'SELECT c.customer_id, c.name\nFROM customers c\nWHERE c.customer_id IN (SELECT s.customer_id FROM sales s\n                        JOIN products p ON p.product_id = s.product_id\n                        GROUP BY s.customer_id\n                        HAVING COUNT(DISTINCT p.category) = (SELECT COUNT(DISTINCT category) FROM products))\n\nO cliente comprou todas as categorias quando o número de categorias distintas dele é igual ao total do catálogo. O DISTINCT é essencial: sem ele, cinco compras da mesma categoria pareceriam cinco categorias.',
    commonErrors: [
      { solution: 'SELECT c.customer_id, c.name FROM customers c WHERE c.customer_id IN (SELECT s.customer_id FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY s.customer_id HAVING COUNT(p.category) >= (SELECT COUNT(DISTINCT category) FROM products))', message: 'COUNT(p.category) conta compras, não categorias diferentes: várias compras da mesma categoria já passam no filtro. Use COUNT(DISTINCT p.category).' },
    ],
  },

  // ---------- m5: Ecos Enganosos ----------
  'sql-subqueries-m5-e1': {
    skills: ['sql.exists', 'sql.null-logic', 'sql.correlated'],
    hints: [
      'Algumas cidades dos clientes bronze são NULL, e o enunciado chama atenção para isso.',
      'NOT IN com uma lista que contém NULL nunca é verdadeiro, e a consulta volta vazia. NOT EXISTS não tem esse problema.',
      "WHERE NOT EXISTS (SELECT 1 FROM customers c WHERE c.tier = 'bronze' AND c.city = st.city).",
    ],
    explanation: "SELECT st.name, st.city\nFROM stores st\nWHERE NOT EXISTS (SELECT 1 FROM customers c WHERE c.tier = 'bronze' AND c.city = st.city)\n\nCom NOT IN, um NULL na lista torna a comparação desconhecida para toda loja e nada é devolvido. O NOT EXISTS só procura uma linha que case, e os NULL simplesmente não casam.",
    commonErrors: [
      { solution: "SELECT st.name, st.city FROM stores st WHERE st.city NOT IN (SELECT c.city FROM customers c WHERE c.tier = 'bronze')", message: 'A subquery devolve um NULL (cliente bronze sem cidade), e NOT IN com NULL na lista nunca é verdadeiro: o resultado fica vazio. Use NOT EXISTS ou exclua os NULL na subquery.' },
    ],
  },
  'sql-subqueries-m5-e2': {
    skills: ['sql.in-subquery', 'sql.scalar-subquery'],
    hints: [
      'Duas coisas dependem da região Sul: quais vendas entram e qual média serve de comparação.',
      'Como a região Sul tem mais de uma loja, use IN (subquery) para os store_id dela. O = com uma subquery que devolve várias linhas dá erro.',
      "WHERE store_id IN (SELECT store_id FROM stores WHERE region = 'Sul') AND total > (SELECT AVG(total) FROM sales WHERE store_id IN (...mesma lista...)).",
    ],
    explanation: "SELECT sale_id, store_id, total\nFROM sales\nWHERE store_id IN (SELECT store_id FROM stores WHERE region = 'Sul')\n  AND total > (SELECT AVG(total) FROM sales\n               WHERE store_id IN (SELECT store_id FROM stores WHERE region = 'Sul'))\n\nO IN aceita a lista de lojas do Sul. A média também precisa ser só das vendas do Sul: a subquery escalar não herda o filtro da consulta externa.",
    commonErrors: [
      { solution: "SELECT sale_id, store_id, total FROM sales WHERE store_id IN (SELECT store_id FROM stores WHERE region = 'Sul') AND total > (SELECT AVG(total) FROM sales)", message: 'Essa média é de todas as vendas do reino. O enunciado compara com o ticket médio da própria região Sul: filtre a subquery da média também.' },
    ],
  },
  'sql-subqueries-m5-e3': {
    skills: ['sql.exists', 'sql.correlated'],
    hints: [
      'Um vendedor pode ter várias vendas acima de 1000, mas deve aparecer uma vez só.',
      'EXISTS testa se há pelo menos uma venda que satisfaz a condição, sem multiplicar linhas como o JOIN faz.',
      'WHERE EXISTS (SELECT 1 FROM sales s WHERE s.seller_id = se.seller_id AND s.total > 1000).',
    ],
    explanation: 'SELECT se.name\nFROM sellers se\nWHERE EXISTS (SELECT 1 FROM sales s WHERE s.seller_id = se.seller_id AND s.total > 1000)\n\nO EXISTS responde sim ou não para cada vendedor, então ele aparece no máximo uma vez. Um JOIN com sales repetiria o nome para cada venda grande.',
    commonErrors: [
      { solution: 'SELECT se.name FROM sellers se JOIN sales s ON s.seller_id = se.seller_id WHERE s.total > 1000', message: 'O JOIN repete o vendedor para cada venda acima de 1000. Use EXISTS (ou DISTINCT) para listar cada um uma vez.' },
    ],
  },
  'sql-subqueries-m5-e4': {
    skills: ['sql.derived-table', 'sql.correlated', 'sql.granularity'],
    hints: [
      'Primeiro calcule o gasto total de cada cliente. Só depois compare com a média desses gastos entre clientes do mesmo nível.',
      'Monte uma tabela derivada com uma linha por cliente (gasto total) e compare com uma subquery correlacionada que tira a média de outra tabela derivada igual, filtrada pelo tier.',
      'FROM (SELECT c.customer_id, c.name, c.tier, SUM(s.total) AS gasto ... GROUP BY ...) g WHERE g.gasto > (SELECT AVG(g2.gasto) FROM (...) g2 WHERE g2.tier = g.tier).',
    ],
    explanation: 'SELECT g.name, g.tier, g.gasto\nFROM (SELECT c.customer_id, c.name, c.tier, SUM(s.total) AS gasto\n      FROM customers c JOIN sales s ON s.customer_id = c.customer_id\n      GROUP BY c.customer_id, c.name, c.tier) g\nWHERE g.gasto > (SELECT AVG(g2.gasto)\n                 FROM (SELECT c2.customer_id, c2.tier, SUM(s2.total) AS gasto\n                       FROM customers c2 JOIN sales s2 ON s2.customer_id = c2.customer_id\n                       GROUP BY c2.customer_id, c2.tier) g2\n                 WHERE g2.tier = g.tier)\n\nA média precisa estar na mesma granularidade do valor comparado: gasto por cliente. A média de total das vendas é o valor médio de UMA venda, bem menor que o gasto de um cliente, e quase todos passariam.',
    commonErrors: [
      { solution: 'SELECT g.name, g.tier, g.gasto FROM (SELECT c.customer_id, c.name, c.tier, SUM(s.total) AS gasto FROM customers c JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.customer_id, c.name, c.tier) g WHERE g.gasto > (SELECT AVG(s2.total) FROM sales s2 JOIN customers c2 ON c2.customer_id = s2.customer_id WHERE c2.tier = g.tier)', message: 'A média usada é de uma venda, não do gasto de um cliente, por isso quase todos passam. Calcule o gasto por cliente numa tabela derivada e tire a média desses gastos dentro do nível.' },
    ],
  },
  'sql-subqueries-m5-e5': {
    skills: ['sql.scalar-subquery', 'sql.ties'],
    hints: [
      'O pedido é por todas as vendas do último dia com movimento, e pode haver mais de uma venda nesse dia.',
      'Descubra a data mais recente com uma subquery escalar e filtre as vendas dessa data. Um LIMIT 1 pegaria só uma venda.',
      'WHERE sale_date = (SELECT MAX(sale_date) FROM sales).',
    ],
    explanation: 'SELECT sale_id, sale_date, total\nFROM sales\nWHERE sale_date = (SELECT MAX(sale_date) FROM sales)\n\nA subquery acha a data mais recente e o filtro traz todas as vendas dessa data. ORDER BY sale_date DESC LIMIT 1 cortaria as outras vendas do mesmo dia.',
    commonErrors: [
      { solution: 'SELECT sale_id, sale_date, total FROM sales ORDER BY sale_date DESC LIMIT 1', message: 'O LIMIT 1 traz uma venda só, mas houve mais de uma venda no último dia. Filtre pela data máxima com uma subquery.' },
    ],
  },
} satisfies AidMap
