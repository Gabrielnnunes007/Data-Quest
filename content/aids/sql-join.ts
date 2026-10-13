import type { AidMap } from '../types.ts'

export default {
  // ---------- m1: Etiquetas Perdidas ----------
  'sql-join-m1-e1': {
    skills: ['sql.inner-join', 'sql.join-condition', 'sql.alias'],
    hints: [
      'A tabela sales só guarda o product_id. O nome do produto mora em outra tabela, products.',
      'Um JOIN junta as linhas de duas tabelas que combinam numa condição, escrita depois do ON.',
      'Junte sales s com products p ON p.product_id = s.product_id e projete s.sale_id e p.name com o alias product_name.',
    ],
    explanation: 'SELECT s.sale_id, p.name AS product_name\nFROM sales s\nJOIN products p ON p.product_id = s.product_id\n\nO JOIN casa cada venda com o produto de mesmo product_id, e assim o nome do produto fica disponível ao lado do sale_id. Os apelidos s e p deixam claro de qual tabela vem cada coluna.',
    commonErrors: [
      { solution: 'SELECT s.sale_id, p.name AS product_name FROM sales s JOIN products p ON p.product_id = s.sale_id', message: 'A condição do ON está ligando o product_id do produto ao sale_id da venda. São chaves diferentes: a venda aponta para o produto pela coluna product_id.' },
    ],
  },
  'sql-join-m1-e2': {
    skills: ['sql.inner-join', 'sql.alias'],
    hints: [
      'Cada vendedor em sellers guarda o store_id da loja onde trabalha. O nome da loja está em stores.',
      'As duas tabelas têm uma coluna chamada name. Use apelidos de tabela e de coluna para não confundir as duas.',
      'FROM sellers se JOIN stores st ON st.store_id = se.store_id, depois se.name AS seller_name e st.name AS store_name.',
    ],
    explanation: 'SELECT se.name AS seller_name, st.name AS store_name\nFROM sellers se\nJOIN stores st ON st.store_id = se.store_id\n\nO store_id do vendedor aponta para a loja. Como as duas tabelas têm a coluna name, os prefixos se. e st. dizem qual nome é qual, e os aliases deixam o resultado legível.',
    commonErrors: [
      { solution: 'SELECT se.name AS seller_name, st.name AS store_name FROM sellers se JOIN stores st ON st.store_id = se.seller_id', message: 'O ON compara store_id da loja com seller_id do vendedor, que não tem relação. O vendedor aponta para a loja pela coluna store_id.' },
    ],
  },
  'sql-join-m1-e3': {
    skills: ['sql.inner-join', 'sql.join-condition'],
    hints: [
      'A venda tem o seller_id, mas o nome do vendedor está na tabela sellers.',
      'Use um JOIN entre sales e sellers pela chave que as duas compartilham, e pegue o total da própria venda.',
      'FROM sales s JOIN sellers se ON se.seller_id = s.seller_id, projetando s.sale_id, se.name AS seller_name e s.total.',
    ],
    explanation: 'SELECT s.sale_id, se.name AS seller_name, s.total\nFROM sales s\nJOIN sellers se ON se.seller_id = s.seller_id\n\nCada venda encontra exatamente um vendedor pelo seller_id, então o resultado continua com uma linha por venda. Cuidado para não ligar pela loja: vários vendedores dividem a mesma loja.',
    commonErrors: [
      { solution: 'SELECT s.sale_id, se.name AS seller_name, s.total FROM sales s JOIN sellers se ON se.store_id = s.store_id', message: 'Ligar pela loja (store_id) casa cada venda com todos os vendedores daquela loja e duplica as linhas. A venda diz quem a fez pela coluna seller_id.' },
    ],
  },
  'sql-join-m1-e4': {
    skills: ['sql.multi-join', 'sql.inner-join', 'sql.alias'],
    hints: [
      'Você precisa de dois nomes que estão em tabelas diferentes: o do cliente e o do produto.',
      'Dá para encadear dois JOINs a partir de sales: um para customers e outro para products, cada um com sua própria condição.',
      'FROM sales s JOIN customers c ON c.customer_id = s.customer_id JOIN products p ON ... , depois c.name AS customer_name e p.name AS product_name.',
    ],
    explanation: 'SELECT s.sale_id, c.name AS customer_name, p.name AS product_name\nFROM sales s\nJOIN customers c ON c.customer_id = s.customer_id\nJOIN products p ON p.product_id = s.product_id\n\nA venda é o centro: ela guarda as duas chaves, então cada JOIN traz um lado. Como cada chave encontra exatamente uma linha, o resultado continua com uma linha por venda.',
    commonErrors: [
      { solution: 'SELECT s.sale_id, c.name AS customer_name, p.name AS product_name FROM sales s JOIN customers c ON c.customer_id = s.customer_id JOIN products p ON p.product_id = s.customer_id', message: 'O segundo JOIN liga product_id ao customer_id da venda. Cada JOIN precisa da sua própria chave: o produto vem por s.product_id.' },
    ],
  },
  'sql-join-m1-e5': {
    skills: ['sql.multi-join', 'sql.where'],
    hints: [
      'O nome do vendedor está em sellers e a cidade da loja está em stores. A data e o filtro de abril ficam em sales.',
      'Encadeie dois JOINs a partir de sales e filtre o período no WHERE, com um intervalo de datas meio aberto.',
      "Depois dos JOINs, use WHERE s.sale_date >= '2026-04-01' AND s.sale_date < '2026-05-01' e projete st.city AS store_city.",
    ],
    explanation: "SELECT s.sale_id, s.sale_date, se.name AS seller_name, st.city AS store_city\nFROM sales s\nJOIN sellers se ON se.seller_id = s.seller_id\nJOIN stores st ON st.store_id = s.store_id\nWHERE s.sale_date >= '2026-04-01' AND s.sale_date < '2026-05-01'\n\nOs JOINs trazem os nomes e o WHERE corta o período. O intervalo meio aberto (>= dia 1, < dia 1 do mês seguinte) pega o mês inteiro sem depender de quantos dias ele tem.",
    commonErrors: [
      { solution: "SELECT s.sale_id, s.sale_date, se.name AS seller_name, st.city AS store_city FROM sales s JOIN sellers se ON se.seller_id = s.seller_id JOIN stores st ON st.store_id = s.store_id WHERE s.sale_date >= '2026-04-01' AND s.sale_date < '2026-04-30'", message: 'O limite < 2026-04-30 deixa de fora as vendas do dia 30 de abril. Use < 2026-05-01 para incluir o mês inteiro.' },
      { solution: "SELECT s.sale_id, s.sale_date, se.name AS seller_name, st.name AS store_city FROM sales s JOIN sellers se ON se.seller_id = s.seller_id JOIN stores st ON st.store_id = s.store_id WHERE s.sale_date >= '2026-04-01' AND s.sale_date < '2026-05-01'", message: 'store_city deve ser a cidade da loja (coluna city de stores), não o nome da loja.' },
    ],
  },

  // ---------- m2: Faturamento por Categoria ----------
  'sql-join-m2-e1': {
    skills: ['sql.inner-join', 'sql.group-by', 'sql.aggregate'],
    hints: [
      'O valor das vendas está em sales, mas a categoria pertence ao produto, em products.',
      'Primeiro junte as tabelas para cada venda ganhar uma categoria, depois agrupe por categoria e some o total.',
      'FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category, com SUM(s.total) AS faturamento.',
    ],
    explanation: 'SELECT p.category, SUM(s.total) AS faturamento\nFROM sales s\nJOIN products p ON p.product_id = s.product_id\nGROUP BY p.category\n\nO JOIN leva a categoria até cada venda e o GROUP BY junta as vendas da mesma categoria numa linha só, onde o SUM soma o total.',
    commonErrors: [
      { solution: 'SELECT p.category, SUM(p.unit_price) AS faturamento FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category', message: 'Somar unit_price ignora a quantidade vendida. O faturamento de cada venda está na coluna total de sales.' },
    ],
  },
  'sql-join-m2-e2': {
    skills: ['sql.inner-join', 'sql.group-by', 'sql.aggregate'],
    hints: [
      'A região é um atributo da loja, que fica em stores. A venda só sabe o store_id.',
      'Junte sales com stores, agrupe pela região e some o total das vendas.',
      'FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region, com SUM(s.total) AS faturamento.',
    ],
    explanation: 'SELECT st.region, SUM(s.total) AS faturamento\nFROM sales s\nJOIN stores st ON st.store_id = s.store_id\nGROUP BY st.region\n\nCada venda herda a região da sua loja pelo JOIN. Como uma região tem mais de uma loja, agrupar por região soma as vendas de todas elas.',
    commonErrors: [
      { solution: 'SELECT st.region, COUNT(*) AS faturamento FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region', message: 'COUNT(*) conta quantas vendas houve, não quanto elas renderam. Faturamento é a soma da coluna total.' },
    ],
  },
  'sql-join-m2-e3': {
    skills: ['sql.inner-join', 'sql.group-by', 'sql.aggregate'],
    hints: [
      'O pedido é por vendedor, com o nome dele no resultado. Pense em onde estão o nome e o valor de cada venda.',
      'Junte sales a sellers pelo seller_id e agrupe pelo nome do vendedor, somando o total.',
      'FROM sales s JOIN sellers se ON se.seller_id = s.seller_id GROUP BY se.name, com se.name AS seller_name e SUM(s.total).',
    ],
    explanation: 'SELECT se.name AS seller_name, SUM(s.total) AS faturamento\nFROM sales s\nJOIN sellers se ON se.seller_id = s.seller_id\nGROUP BY se.name\n\nO JOIN troca o seller_id pelo nome e o GROUP BY junta todas as vendas de cada vendedor numa linha com a soma.',
    commonErrors: [
      { solution: 'SELECT se.name AS seller_name, SUM(s.total) AS faturamento FROM sales s JOIN sellers se ON se.store_id = s.store_id GROUP BY se.name', message: 'Ligar pela loja dá a cada vendedor o faturamento da loja inteira. A venda pertence ao vendedor pela coluna seller_id.' },
    ],
  },
  'sql-join-m2-e4': {
    skills: ['sql.inner-join', 'sql.group-by', 'sql.aggregate'],
    hints: [
      'O estoque fala de unidades, não de dinheiro. Veja qual coluna de sales guarda as unidades de cada venda.',
      'Junte sales com products para obter o nome e some a coluna de quantidade por produto.',
      'FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.name, com SUM(s.quantity) AS unidades.',
    ],
    explanation: 'SELECT p.name AS product_name, SUM(s.quantity) AS unidades\nFROM sales s\nJOIN products p ON p.product_id = s.product_id\nGROUP BY p.name\n\nUnidades vendidas são a soma de quantity, não a contagem de vendas: uma venda pode levar várias unidades.',
    commonErrors: [
      { solution: 'SELECT p.name AS product_name, COUNT(*) AS unidades FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.name', message: 'COUNT(*) conta vendas, mas cada venda pode ter várias unidades. Some a coluna quantity.' },
    ],
  },
  'sql-join-m2-e5': {
    skills: ['sql.multi-join', 'sql.group-by'],
    hints: [
      'A região vem da loja e a categoria vem do produto. A venda é a ponte entre as duas.',
      'Faça dois JOINs a partir de sales e agrupe pelas duas colunas ao mesmo tempo.',
      'Junte stores st e products p a sales s, depois GROUP BY st.region, p.category com SUM(s.total) AS faturamento.',
    ],
    explanation: 'SELECT st.region, p.category, SUM(s.total) AS faturamento\nFROM sales s\nJOIN stores st ON st.store_id = s.store_id\nJOIN products p ON p.product_id = s.product_id\nGROUP BY st.region, p.category\n\nAgrupar por duas colunas cria uma linha para cada combinação que aparece nos dados, e só aparecem as combinações com vendas, como o enunciado pede.',
    commonErrors: [
      { solution: 'SELECT st.region, p.category, SUM(s.total) AS faturamento FROM sales s JOIN stores st ON st.store_id = s.store_id JOIN products p ON p.product_id = s.product_id GROUP BY st.region, p.category, s.store_id', message: 'Agrupar também por store_id separa as lojas da mesma região em linhas diferentes. O nível pedido é região e categoria, nada mais.' },
    ],
  },

  // ---------- m3: Os Esquecidos ----------
  'sql-join-m3-e1': {
    skills: ['sql.anti-join', 'sql.left-join', 'sql.null-filter'],
    hints: [
      'O cliente que nunca comprou não aparece em sales. Você precisa partir de customers e descobrir quem fica sem par.',
      'O LEFT JOIN mantém todos os clientes e preenche com NULL as colunas de sales quando não há venda. Filtre esses NULL.',
      'FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id WHERE s.sale_id IS NULL.',
    ],
    explanation: 'SELECT c.customer_id, c.name\nFROM customers c\nLEFT JOIN sales s ON s.customer_id = c.customer_id\nWHERE s.sale_id IS NULL\n\nEsse é o anti-join: o LEFT JOIN preserva os clientes sem venda com NULL no lado de sales, e o IS NULL fica só com eles. Com INNER JOIN esses clientes sumiriam antes do filtro.',
    commonErrors: [
      { solution: 'SELECT c.customer_id, c.name FROM customers c JOIN sales s ON s.customer_id = c.customer_id WHERE s.sale_id IS NULL', message: 'O INNER JOIN já descarta quem não tem venda, então o filtro IS NULL não encontra ninguém. Use LEFT JOIN para manter os clientes sem par.' },
      { solution: 'SELECT DISTINCT c.customer_id, c.name FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id', message: 'Sem o filtro, o LEFT JOIN devolve todos os clientes. Falta ficar só com quem não encontrou venda, testando a coluna de sales com IS NULL.' },
    ],
  },
  'sql-join-m3-e2': {
    skills: ['sql.multi-join', 'sql.inner-join'],
    hints: [
      'A devolução só conhece o sale_id. O produto e o cliente estão ligados à venda, não à devolução.',
      'Faça o caminho returns, sales, e de sales para products e customers: três JOINs encadeados.',
      'FROM returns r JOIN sales s ON s.sale_id = r.sale_id, depois JOIN products p e JOIN customers c usando as chaves de s.',
    ],
    explanation: 'SELECT r.return_id, p.name AS product_name, c.name AS customer_name\nFROM returns r\nJOIN sales s ON s.sale_id = r.sale_id\nJOIN products p ON p.product_id = s.product_id\nJOIN customers c ON c.customer_id = s.customer_id\n\nA venda é a ponte: a devolução chega a ela pelo sale_id e dela saem o produto e o cliente. Sem passar por sales não existe ligação entre returns e as outras tabelas.',
    commonErrors: [
      { solution: 'SELECT r.return_id, p.name AS product_name, c.name AS customer_name FROM returns r JOIN products p ON p.product_id = r.sale_id JOIN customers c ON c.customer_id = r.sale_id', message: 'O sale_id da devolução não é id de produto nem de cliente. Passe primeiro por sales e use s.product_id e s.customer_id.' },
    ],
  },
  'sql-join-m3-e3': {
    skills: ['sql.left-join', 'sql.aggregate', 'sql.null-logic'],
    hints: [
      'A lista precisa de todos os clientes, inclusive os que não aparecem em sales.',
      'Use LEFT JOIN a partir de customers e conte uma coluna de sales: COUNT(coluna) ignora NULL, COUNT(*) conta a linha mesmo vazia.',
      'FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.customer_id, c.name, com COUNT(s.sale_id) AS compras.',
    ],
    explanation: 'SELECT c.customer_id, c.name, COUNT(s.sale_id) AS compras\nFROM customers c\nLEFT JOIN sales s ON s.customer_id = c.customer_id\nGROUP BY c.customer_id, c.name\n\nO LEFT JOIN mantém quem nunca comprou com uma linha de NULL. COUNT(s.sale_id) não conta esse NULL e dá 0; COUNT(*) contaria a linha e daria 1.',
    commonErrors: [
      { solution: 'SELECT c.customer_id, c.name, COUNT(*) AS compras FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.customer_id, c.name', message: 'COUNT(*) conta a linha de NULL que o LEFT JOIN cria, e quem nunca comprou aparece com 1. Conte uma coluna de sales, que ignora NULL.' },
      { solution: 'SELECT c.customer_id, c.name, COUNT(s.sale_id) AS compras FROM customers c JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.customer_id, c.name', message: 'Com INNER JOIN os clientes sem compra desaparecem. O marketing quer todos, com 0 para quem nunca comprou: use LEFT JOIN.' },
    ],
  },
  'sql-join-m3-e4': {
    skills: ['sql.left-join', 'sql.where'],
    hints: [
      'Todas as vendas do Aric precisam aparecer, tenham sido devolvidas ou não. O refund mora em returns.',
      'O LEFT JOIN mantém as vendas sem devolução e deixa refund como NULL nelas. O filtro do vendedor vale para a tabela da esquerda.',
      'FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id WHERE s.seller_id = 1, projetando s.sale_id, s.total e r.refund.',
    ],
    explanation: 'SELECT s.sale_id, s.total, r.refund\nFROM sales s\nLEFT JOIN returns r ON r.sale_id = s.sale_id\nWHERE s.seller_id = 1\n\nO LEFT JOIN preserva cada venda e preenche refund só quando há devolução. Filtrar seller_id no WHERE é seguro porque a coluna é da tabela da esquerda, que nunca vem NULL.',
    commonErrors: [
      { solution: 'SELECT s.sale_id, s.total, r.refund FROM sales s JOIN returns r ON r.sale_id = s.sale_id WHERE s.seller_id = 1', message: 'Com INNER JOIN só sobram as vendas que foram devolvidas. Para listar todas as vendas do Aric, com refund NULL nas outras, use LEFT JOIN.' },
    ],
  },
  'sql-join-m3-e5': {
    skills: ['sql.left-join', 'sql.multi-join', 'sql.aggregate'],
    hints: [
      'Todos os produtos do catálogo devem aparecer. Devoluções só se ligam ao produto passando pela venda.',
      'Encadeie dois LEFT JOINs a partir de products, para não perder produtos sem venda nem vendas sem devolução, e conte uma coluna de returns.',
      'FROM products p LEFT JOIN sales s ON ... LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY p.name, com COUNT(r.return_id).',
    ],
    explanation: 'SELECT p.name AS product_name, COUNT(r.return_id) AS devolucoes\nFROM products p\nLEFT JOIN sales s ON s.product_id = p.product_id\nLEFT JOIN returns r ON r.sale_id = s.sale_id\nGROUP BY p.name\n\nOs dois LEFT JOINs mantêm cada produto mesmo sem vendas ou sem devoluções, e COUNT(r.return_id) ignora os NULL, devolvendo 0. Trocar o segundo por INNER JOIN eliminaria os produtos sem devolução.',
    commonErrors: [
      { solution: 'SELECT p.name AS product_name, COUNT(r.return_id) AS devolucoes FROM products p JOIN sales s ON s.product_id = p.product_id JOIN returns r ON r.sale_id = s.sale_id GROUP BY p.name', message: 'Com INNER JOIN só sobram os produtos que tiveram devolução. O setor quer o catálogo inteiro, com 0 nos outros: use LEFT JOIN nas duas junções.' },
      { solution: 'SELECT p.name AS product_name, COUNT(*) AS devolucoes FROM products p LEFT JOIN sales s ON s.product_id = p.product_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY p.name', message: 'COUNT(*) conta todas as linhas, inclusive as vendas sem devolução. Conte a coluna r.return_id, que só existe quando houve devolução.' },
    ],
  },

  // ---------- m4: O Dossiê das Devoluções ----------
  'sql-join-m4-e1': {
    skills: ['sql.multi-join', 'sql.inner-join'],
    hints: [
      'A devolução não sabe a loja nem o vendedor. Quem guarda store_id e seller_id é a venda.',
      'Chegue a sales pelo sale_id e, a partir dela, faça um JOIN com stores e outro com sellers.',
      'FROM returns r JOIN sales s ON s.sale_id = r.sale_id JOIN stores st ON st.store_id = s.store_id JOIN sellers se ON ...',
    ],
    explanation: 'SELECT r.return_id, r.returned_on, st.name AS store_name, se.name AS seller_name\nFROM returns r\nJOIN sales s ON s.sale_id = r.sale_id\nJOIN stores st ON st.store_id = s.store_id\nJOIN sellers se ON se.seller_id = s.seller_id\n\nA venda é o elo que leva a devolução até a loja e o vendedor. Cada chave casa com uma linha só, então continua uma linha por devolução.',
    commonErrors: [
      { solution: 'SELECT r.return_id, r.returned_on, st.name AS store_name, se.name AS seller_name FROM returns r JOIN sales s ON s.sale_id = r.sale_id JOIN stores st ON st.store_id = s.store_id JOIN sellers se ON se.store_id = st.store_id', message: 'Ligar o vendedor pela loja traz todos os vendedores daquela loja e duplica as devoluções. O responsável é o vendedor da venda: s.seller_id.' },
    ],
  },
  'sql-join-m4-e2': {
    skills: ['sql.multi-join', 'sql.group-by', 'sql.aggregate'],
    hints: [
      'As devoluções e o refund estão em returns. A região está em stores, duas ligações de distância.',
      'Faça returns, sales, stores com JOINs, agrupe por região e use COUNT para a quantidade e SUM para o valor.',
      'Depois de JOIN sales s e JOIN stores st, faça GROUP BY st.region com COUNT(*) AS devolucoes e SUM(r.refund) AS reembolsado.',
    ],
    explanation: 'SELECT st.region, COUNT(*) AS devolucoes, SUM(r.refund) AS reembolsado\nFROM returns r\nJOIN sales s ON s.sale_id = r.sale_id\nJOIN stores st ON st.store_id = s.store_id\nGROUP BY st.region\n\nPartindo de returns, cada linha é uma devolução, então COUNT(*) conta devoluções. O valor reembolsado é refund, não o total da venda.',
    commonErrors: [
      { solution: 'SELECT st.region, COUNT(*) AS devolucoes, SUM(s.total) AS reembolsado FROM returns r JOIN sales s ON s.sale_id = r.sale_id JOIN stores st ON st.store_id = s.store_id GROUP BY st.region', message: 'SUM(s.total) soma o valor das vendas, mas nem todo reembolso foi integral. O valor reembolsado está na coluna refund de returns.' },
    ],
  },
  'sql-join-m4-e3': {
    skills: ['sql.left-join', 'sql.multi-join', 'sql.aggregate'],
    hints: [
      'Você precisa de todas as vendas para contar vendas, e das devoluções para contar quantas voltaram.',
      'Junte products com INNER JOIN e returns com LEFT JOIN. Depois conte colunas diferentes: COUNT ignora NULL.',
      'Use COUNT(s.sale_id) AS vendas e COUNT(r.return_id) AS devolucoes, agrupando por p.category.',
    ],
    explanation: 'SELECT p.category, COUNT(s.sale_id) AS vendas, COUNT(r.return_id) AS devolucoes\nFROM sales s\nJOIN products p ON p.product_id = s.product_id\nLEFT JOIN returns r ON r.sale_id = s.sale_id\nGROUP BY p.category\n\nO LEFT JOIN mantém as vendas sem devolução. Como COUNT(coluna) ignora NULL, contar r.return_id dá só as devoluções, enquanto s.sale_id conta todas as vendas.',
    commonErrors: [
      { solution: 'SELECT p.category, COUNT(s.sale_id) AS vendas, COUNT(r.return_id) AS devolucoes FROM sales s JOIN products p ON p.product_id = s.product_id JOIN returns r ON r.sale_id = s.sale_id GROUP BY p.category', message: 'Com INNER JOIN em returns só ficam as vendas devolvidas, e a coluna vendas passa a contar devoluções. Use LEFT JOIN para manter todas as vendas.' },
      { solution: 'SELECT p.category, COUNT(*) AS vendas, COUNT(*) AS devolucoes FROM sales s JOIN products p ON p.product_id = s.product_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY p.category', message: 'COUNT(*) conta todas as linhas nas duas colunas. Para contar só as devoluções, conte uma coluna de returns, que vem NULL nas vendas não devolvidas.' },
    ],
  },
  'sql-join-m4-e4': {
    skills: ['sql.left-join', 'sql.having', 'sql.order-by'],
    hints: [
      'O faturamento precisa considerar TODAS as vendas do vendedor, não só as devolvidas. Só a seleção de vendedores depende das devoluções.',
      'Use LEFT JOIN com returns para manter todas as vendas, e filtre os vendedores depois de agrupar, com HAVING.',
      'Agrupe por se.name, some s.total e r.refund, filtre com HAVING COUNT(r.return_id) >= 1 e ordene por reembolsado DESC.',
    ],
    explanation: 'SELECT se.name AS seller_name, SUM(s.total) AS faturamento, SUM(r.refund) AS reembolsado\nFROM sellers se\nJOIN sales s ON s.seller_id = se.seller_id\nLEFT JOIN returns r ON r.sale_id = s.sale_id\nGROUP BY se.name\nHAVING COUNT(r.return_id) >= 1\nORDER BY reembolsado DESC\n\nO LEFT JOIN garante que o faturamento some todas as vendas. Se o filtro de devolução fosse um INNER JOIN, o faturamento somaria só as vendas devolvidas. O HAVING escolhe os vendedores depois da agregação.',
    commonErrors: [
      { solution: 'SELECT se.name AS seller_name, SUM(s.total) AS faturamento, SUM(r.refund) AS reembolsado FROM sellers se JOIN sales s ON s.seller_id = se.seller_id JOIN returns r ON r.sale_id = s.sale_id GROUP BY se.name ORDER BY reembolsado DESC', message: 'O INNER JOIN com returns descarta as vendas sem devolução, então o faturamento soma só as vendas devolvidas. Mantenha todas as vendas com LEFT JOIN e filtre os vendedores no HAVING.' },
    ],
  },
  'sql-join-m4-e5': {
    skills: ['sql.count-distinct', 'sql.having', 'sql.multi-join'],
    hints: [
      'A região vem da loja onde cada compra foi feita. Um cliente pode comprar várias vezes na mesma região.',
      'Conte regiões diferentes por cliente com COUNT(DISTINCT ...) e filtre o grupo com HAVING.',
      'Junte customers, sales e stores, agrupe por c.name e use HAVING COUNT(DISTINCT st.region) = 4.',
    ],
    explanation: 'SELECT c.name AS customer_name, COUNT(DISTINCT st.region) AS regioes\nFROM customers c\nJOIN sales s ON s.customer_id = c.customer_id\nJOIN stores st ON st.store_id = s.store_id\nGROUP BY c.name\nHAVING COUNT(DISTINCT st.region) = 4\n\nCOUNT(DISTINCT) conta cada região uma vez só, não importa quantas compras o cliente fez nela. O HAVING filtra depois de agrupar, que é quando a contagem existe.',
    commonErrors: [
      { solution: 'SELECT c.name AS customer_name, COUNT(st.region) AS regioes FROM customers c JOIN sales s ON s.customer_id = c.customer_id JOIN stores st ON st.store_id = s.store_id GROUP BY c.name HAVING COUNT(st.region) >= 4', message: 'COUNT(st.region) conta compras, não regiões: quatro compras na mesma região já passariam no filtro. Use COUNT(DISTINCT st.region).' },
    ],
  },

  // ---------- m5: As Pontes que Multiplicam ----------
  'sql-join-m5-e1': {
    skills: ['sql.left-join', 'sql.join-condition', 'sql.aggregate'],
    hints: [
      'Todos os vendedores devem aparecer, inclusive quem não vendeu em abril. O enunciado avisa onde o filtro de data não pode ficar.',
      'Num LEFT JOIN, condições sobre a tabela da direita colocadas no ON só restringem o que casa, sem descartar linhas da esquerda.',
      "Coloque o período no ON: LEFT JOIN sales s ON s.seller_id = se.seller_id AND s.sale_date >= '2026-04-01' AND ..., e conte COUNT(s.sale_id).",
    ],
    explanation: "SELECT se.name AS seller_name, COUNT(s.sale_id) AS vendas_abril\nFROM sellers se\nLEFT JOIN sales s ON s.seller_id = se.seller_id\n  AND s.sale_date >= '2026-04-01' AND s.sale_date < '2026-05-01'\nGROUP BY se.name\n\nCom o filtro no ON, um vendedor sem vendas em abril continua com uma linha de NULL e COUNT(s.sale_id) dá 0. No WHERE, o teste sobre s.sale_date eliminaria essa linha, e o LEFT JOIN viraria INNER JOIN.",
    commonErrors: [
      { solution: "SELECT se.name AS seller_name, COUNT(s.sale_id) AS vendas_abril FROM sellers se LEFT JOIN sales s ON s.seller_id = se.seller_id WHERE s.sale_date >= '2026-04-01' AND s.sale_date < '2026-05-01' GROUP BY se.name", message: 'O filtro de data no WHERE descarta as linhas de NULL e quem não vendeu em abril some do resultado. Leve a condição de data para o ON do LEFT JOIN.' },
      { solution: "SELECT se.name AS seller_name, COUNT(*) AS vendas_abril FROM sellers se LEFT JOIN sales s ON s.seller_id = se.seller_id AND s.sale_date >= '2026-04-01' AND s.sale_date < '2026-05-01' GROUP BY se.name", message: 'COUNT(*) conta a linha de NULL que o LEFT JOIN cria, e quem não vendeu aparece com 1. Conte uma coluna de sales.' },
    ],
  },
  'sql-join-m5-e2': {
    skills: ['sql.fan-out', 'sql.count-distinct', 'sql.multi-join'],
    hints: [
      'Uma loja tem vários vendedores e várias vendas. Veja como ligar as vendas sem que cada uma se repita por vendedor.',
      'Ligue as vendas pelo vendedor que fez cada uma (seller_id), assim cada venda aparece uma vez. Para contar vendedores nessa tabela, conte ids distintos.',
      'FROM stores st JOIN sellers se ON ... JOIN sales s ON s.seller_id = se.seller_id, com COUNT(DISTINCT se.seller_id) e SUM(s.total).',
    ],
    explanation: 'SELECT st.name AS store_name, COUNT(DISTINCT se.seller_id) AS vendedores, SUM(s.total) AS faturamento\nFROM stores st\nJOIN sellers se ON se.store_id = st.store_id\nJOIN sales s ON s.seller_id = se.seller_id\nGROUP BY st.name\n\nLigando cada venda ao seu vendedor, cada venda aparece uma única vez e o SUM fica correto. Depois do JOIN há uma linha por venda, por isso os vendedores precisam de COUNT(DISTINCT). Ligar as vendas pelo store_id da loja repetiria cada venda para cada vendedor.',
    commonErrors: [
      { solution: 'SELECT st.name AS store_name, COUNT(DISTINCT se.seller_id) AS vendedores, SUM(s.total) AS faturamento FROM stores st JOIN sellers se ON se.store_id = st.store_id JOIN sales s ON s.store_id = st.store_id GROUP BY st.name', message: 'Vendas e vendedores ligados só pela loja: cada venda se repete uma vez por vendedor da loja e o faturamento multiplica. Ligue a venda ao vendedor que a fez (seller_id).' },
      { solution: 'SELECT st.name AS store_name, COUNT(se.seller_id) AS vendedores, SUM(s.total) AS faturamento FROM stores st JOIN sellers se ON se.store_id = st.store_id JOIN sales s ON s.seller_id = se.seller_id GROUP BY st.name', message: 'Depois do JOIN com sales há uma linha por venda, então COUNT(se.seller_id) conta vendas. Use COUNT(DISTINCT se.seller_id) para contar vendedores.' },
    ],
  },
  'sql-join-m5-e3': {
    skills: ['sql.anti-join', 'sql.having', 'sql.left-join'],
    hints: [
      'A pergunta é sobre o produto inteiro: ele só entra se nenhuma das suas vendas foi devolvida.',
      'Filtrar linhas com IS NULL olha venda por venda. Agrupe por produto e teste o grupo inteiro com HAVING.',
      'Depois dos dois LEFT JOINs (products, sales, returns), agrupe por p.name e use HAVING COUNT(r.return_id) = 0.',
    ],
    explanation: 'SELECT p.name AS product_name\nFROM products p\nLEFT JOIN sales s ON s.product_id = p.product_id\nLEFT JOIN returns r ON r.sale_id = s.sale_id\nGROUP BY p.name\nHAVING COUNT(r.return_id) = 0\n\nO WHERE r.return_id IS NULL ainda deixaria passar o produto que tem uma devolução, por causa das outras vendas dele sem devolução. Agrupando por produto, o HAVING verifica que o produto não tem nenhuma devolução.',
    commonErrors: [
      { solution: 'SELECT DISTINCT p.name AS product_name FROM products p LEFT JOIN sales s ON s.product_id = p.product_id LEFT JOIN returns r ON r.sale_id = s.sale_id WHERE r.return_id IS NULL', message: 'O IS NULL testa cada venda: um produto com uma devolução passa pelas suas outras vendas sem devolução. Agrupe por produto e exija zero devoluções no HAVING.' },
    ],
  },
  'sql-join-m5-e4': {
    skills: ['sql.left-join', 'sql.join-condition', 'sql.null-logic'],
    hints: [
      'A ligação aqui não é por id: é pela cidade, que existe tanto em customers quanto em stores. E alguns clientes não têm cidade.',
      'Todos os clientes devem aparecer, então use LEFT JOIN. Comparar NULL com = nunca é verdadeiro, então quem não tem cidade fica sem loja.',
      'FROM customers c LEFT JOIN stores st ON st.city = c.city, projetando c.name AS customer_name e st.name AS store_name.',
    ],
    explanation: 'SELECT c.name AS customer_name, st.name AS store_name\nFROM customers c\nLEFT JOIN stores st ON st.city = c.city\n\nA condição de junção pode usar qualquer coluna, não só ids. Com INNER JOIN os clientes sem cidade sumiriam, porque NULL = qualquer coisa nunca é verdadeiro; o LEFT JOIN os mantém com store_name NULL.',
    commonErrors: [
      { solution: 'SELECT c.name AS customer_name, st.name AS store_name FROM customers c JOIN stores st ON st.city = c.city', message: 'O INNER JOIN descarta os clientes sem cidade, porque NULL nunca é igual a nada. O enunciado quer TODOS os clientes: use LEFT JOIN.' },
    ],
  },
  'sql-join-m5-e5': {
    skills: ['sql.fan-out', 'sql.count-distinct', 'sql.granularity'],
    hints: [
      'Depois de juntar stores e sales, cada linha é uma venda, não uma loja. Pense no que cada contagem está contando.',
      'Para contar lojas numa tabela com uma linha por venda, conte store_id distintos. Vendas e faturamento continuam contando e somando linhas.',
      'Agrupe por st.region e use COUNT(DISTINCT st.store_id) AS lojas, COUNT(*) AS vendas e SUM(s.total) AS faturamento.',
    ],
    explanation: 'SELECT st.region, COUNT(DISTINCT st.store_id) AS lojas, COUNT(*) AS vendas, SUM(s.total) AS faturamento\nFROM stores st\nJOIN sales s ON s.store_id = st.store_id\nGROUP BY st.region\n\nO JOIN muda a granularidade para uma linha por venda. COUNT(*) passa a contar vendas, e para contar lojas é preciso COUNT(DISTINCT st.store_id).',
    commonErrors: [
      { solution: 'SELECT st.region, COUNT(st.store_id) AS lojas, COUNT(*) AS vendas, SUM(s.total) AS faturamento FROM stores st JOIN sales s ON s.store_id = st.store_id GROUP BY st.region', message: 'COUNT(st.store_id) conta uma vez por venda, porque o JOIN repete a loja em cada venda. Use COUNT(DISTINCT st.store_id) para contar lojas.' },
    ],
  },
} satisfies AidMap
