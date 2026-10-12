import type { ContentExtra } from './apply.ts'

const K = 'kingdom'

/** Two new missions per stage: an applied business case and a pitfalls mission. */
export const extra: ContentExtra = {
  missions: {
    // ---------------------------------------------------------------- SELECT
    'sql-select': [
      {
        title: 'A Caravana de Myrr',
        briefing: 'Uma caravana vai levar mercadorias do reino para terras distantes. O mestre da caravana quer planilhas de preços, fretes e etiquetas, sempre com nomes claros em cada coluna.',
        difficulty: 'medium',
        exercises: [{
          dataset: K, difficulty: 'medium',
          prompt: 'A caravana vende em caixas de 6 unidades. Para cada produto, mostre name, unit_price e o preço de uma caixa (preco_caixa).',
          expectedColumns: ['name', 'unit_price', 'preco_caixa'],
          solution: 'SELECT name, unit_price, unit_price * 6 AS preco_caixa FROM products',
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'O mestre da caravana estima que o custo de cada produto é 60% do preço unitário. Para cada produto, mostre name, unit_price, o custo (custo) e a margem por unidade, que é o preço menos o custo (margem), ambos arredondados para 2 casas decimais.',
          expectedColumns: ['name', 'unit_price', 'custo', 'margem'],
          solution: 'SELECT name, unit_price, ROUND(unit_price * 0.60, 2) AS custo, ROUND(unit_price - unit_price * 0.60, 2) AS margem FROM products',
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'O frete da caravana custa 2.50 por unidade transportada mais 5% do total da venda. Para cada venda, mostre sale_id, quantity, total e o frete (frete), arredondado para 2 casas decimais.',
          expectedColumns: ['sale_id', 'quantity', 'total', 'frete'],
          solution: 'SELECT sale_id, quantity, total, ROUND(quantity * 2.50 + total * 0.05, 2) AS frete FROM sales',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Com o mesmo frete (2.50 por unidade mais 5% do total), mostre para cada venda o sale_id, o total já com o frete (total_com_frete) e quanto cada unidade custou com o frete incluído (custo_por_unidade), que é o total com frete dividido pela quantidade. Arredonde as duas colunas para 2 casas decimais.',
          expectedColumns: ['sale_id', 'total_com_frete', 'custo_por_unidade'],
          solution: 'SELECT sale_id, ROUND(total + quantity * 2.50 + total * 0.05, 2) AS total_com_frete, ROUND((total + quantity * 2.50 + total * 0.05) / quantity, 2) AS custo_por_unidade FROM sales',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: "Cada caixote da caravana recebe uma etiqueta. Para cada venda, mostre sale_id e a etiqueta (etiqueta) no formato 'Venda 7: 4 un. do produto 9', usando o sale_id, a quantity e o product_id da venda. Lembre: o operador || concatena textos.",
          expectedColumns: ['sale_id', 'etiqueta'],
          solution: "SELECT sale_id, 'Venda ' || sale_id || ': ' || quantity || ' un. do produto ' || product_id AS etiqueta FROM sales",
        }],
      },
      {
        title: 'As Contas Tortas do Escriba',
        briefing: 'O escriba novato entregou planilhas cheias de números errados. Nenhuma conta estava mal escrita: todas caíram nas armadilhas clássicas do SELECT.',
        difficulty: 'hard',
        exercises: [{
          dataset: K, difficulty: 'medium',
          prompt: 'O almoxarife guarda as mercadorias em caixas de 4 unidades. Para cada venda, mostre sale_id, quantity e a fração de caixa que a venda ocupa (caixas), com casas decimais: 3 unidades são 0.75 caixa, 5 unidades são 1.25. Atenção: quantity é um número inteiro, e inteiro dividido por inteiro descarta a parte decimal.',
          expectedColumns: ['sale_id', 'quantity', 'caixas'],
          solution: 'SELECT sale_id, quantity, quantity / 4.0 AS caixas FROM sales',
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'Na feira, cada produto ganha primeiro um desconto fixo de 5 moedas e só depois recebe o imposto de 10% sobre o preço já descontado. Para cada produto, mostre name, unit_price e o preço final (preco_final), arredondado para 2 casas decimais. Cuidado com a ordem das operações: a multiplicação é feita antes da subtração.',
          expectedColumns: ['name', 'unit_price', 'preco_final'],
          solution: 'SELECT name, unit_price, ROUND((unit_price - 5) * 1.10, 2) AS preco_final FROM products',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'O escriba descobriu que os preços do catálogo JÁ incluem o imposto de 10%. Para cada produto, mostre name, unit_price e o preço sem o imposto (preco_sem_imposto), arredondado para 2 casas decimais. Dica: tirar 10% do preço final não desfaz um acréscimo de 10%.',
          expectedColumns: ['name', 'unit_price', 'preco_sem_imposto'],
          solution: 'SELECT name, unit_price, ROUND(unit_price / 1.10, 2) AS preco_sem_imposto FROM products',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: "O carteiro quer etiquetas no formato 'Nome - Cidade', como 'Alda Ventoforte - Eldoria'. Clientes sem cidade registrada não podem ficar com a etiqueta vazia: para eles, a etiqueta é só o nome. Mostre customer_id e a etiqueta (etiqueta). Dica: concatenar NULL com || resulta em NULL; a função CONCAT_WS(separador, texto1, texto2) junta os textos com o separador e ignora os NULL.",
          expectedColumns: ['customer_id', 'etiqueta'],
          solution: "SELECT customer_id, CONCAT_WS(' - ', name, city) AS etiqueta FROM customers",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'De cada venda saem o imposto de 10% e a comissão de 7% do vendedor, ambos calculados sobre o total original da venda. Mostre sale_id, total e o valor líquido que sobra para a loja (valor_liquido), arredondado para 2 casas decimais. Atenção: os dois percentuais incidem sobre o mesmo total, e não um sobre o resultado do outro.',
          expectedColumns: ['sale_id', 'total', 'valor_liquido'],
          solution: 'SELECT sale_id, total, ROUND(total - total * 0.10 - total * 0.07, 2) AS valor_liquido FROM sales',
        }],
      },
    ],

    // --------------------------------------------------------------- FILTERS
    'sql-filters': [
      {
        title: 'O Recall dos Frascos',
        briefing: 'Um lote de poções saiu da oficina com defeito. O mestre da qualidade precisa rastrear os produtos, as vendas e os clientes atingidos antes que o problema se espalhe pelo reino.',
        difficulty: 'medium',
        exercises: [{
          dataset: K, difficulty: 'medium',
          prompt: "Os frascos defeituosos são poções cujo nome começa com 'Frasco' ou com 'Tônico'. Liste product_id e name desses produtos da categoria Poções.",
          expectedColumns: ['product_id', 'name'],
          solution: "SELECT product_id, name FROM products WHERE category = 'Poções' AND (name LIKE 'Frasco%' OR name LIKE 'Tônico%')",
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'O lote suspeito são os produtos 6 e 7 vendidos entre 10/02/2026 e 10/04/2026 (inclusive). Mostre sale_id, sale_date, store_id, customer_id e quantity dessas vendas.',
          expectedColumns: ['sale_id', 'sale_date', 'store_id', 'customer_id', 'quantity'],
          solution: "SELECT sale_id, sale_date, store_id, customer_id, quantity FROM sales WHERE product_id IN (6, 7) AND sale_date BETWEEN '2026-02-10' AND '2026-04-10'",
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'As lojas 2 e 4 já recolheram os frascos por conta própria. Para as vendas do lote suspeito (produtos 6 e 7, de 10/02/2026 a 10/04/2026, inclusive) feitas nas outras lojas, mostre sale_id, store_id, quantity e o vale de compensação (vale), que é 20% do total, arredondado para 2 casas decimais.',
          expectedColumns: ['sale_id', 'store_id', 'quantity', 'vale'],
          solution: "SELECT sale_id, store_id, quantity, ROUND(total * 0.20, 2) AS vale FROM sales WHERE product_id IN (6, 7) AND sale_date BETWEEN '2026-02-10' AND '2026-04-10' AND store_id NOT IN (2, 4)",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'O mensageiro precisa da lista de clientes a avisar. Mostre o customer_id de quem comprou o lote suspeito (produtos 6 e 7, de 10/02/2026 a 10/04/2026, inclusive), sem repetir clientes que compraram mais de uma vez.',
          expectedColumns: ['customer_id'],
          solution: "SELECT DISTINCT customer_id FROM sales WHERE product_id IN (6, 7) AND sale_date BETWEEN '2026-02-10' AND '2026-04-10'",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: "Os clientes atingidos são os de customer_id 1, 2, 9, 10, 15 e 16. Entre eles, o mestre da qualidade visita pessoalmente quem é de nível 'ouro' ou mora em Myrr ou Thornwall; os outros recebem carta. Liste customer_id, name, city e tier dos clientes que serão visitados.",
          expectedColumns: ['customer_id', 'name', 'city', 'tier'],
          solution: "SELECT customer_id, name, city, tier FROM customers WHERE customer_id IN (1, 2, 9, 10, 15, 16) AND (tier = 'ouro' OR city IN ('Myrr', 'Thornwall'))",
        }],
      },
      {
        title: 'As Pontes Traiçoeiras',
        briefing: 'Os guardas de Valdris avisam: há filtros que parecem certos e deixam passar quem não devia, ou barram quem devia passar. Atravesse cada ponte sem cair.',
        difficulty: 'hard',
        exercises: [{
          dataset: K, difficulty: 'medium',
          prompt: 'O marketing quer convidar todos os clientes que NÃO são de Eldoria, incluindo os que estão sem cidade registrada (eles também podem ser de fora). Liste customer_id, name e city. Atenção: uma comparação com NULL nunca é verdadeira.',
          expectedColumns: ['customer_id', 'name', 'city'],
          solution: "SELECT customer_id, name, city FROM customers WHERE city <> 'Eldoria' OR city IS NULL",
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'O alquimista pediu: "poções ou pergaminhos, desde que custem mais de 30". O preço mínimo vale para as duas categorias. Liste name, category e unit_price. Lembre que AND é avaliado antes de OR.',
          expectedColumns: ['name', 'category', 'unit_price'],
          solution: "SELECT name, category, unit_price FROM products WHERE category IN ('Poções', 'Pergaminhos') AND unit_price > 30",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'O auditor quer as vendas com total MAIOR que 490 e MENOR que 1050, sem incluir os limites (existem vendas de exatamente 490 e de exatamente 1050). Mostre sale_id e total.',
          expectedColumns: ['sale_id', 'total'],
          solution: 'SELECT sale_id, total FROM sales WHERE total > 490 AND total < 1050',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: "O escriba anotou os pedidos todo em minúsculas: os clientes querem os produtos cujo nome contém 'cache' ou 'janela'. Liste product_id e name desses produtos, sem diferenciar maiúsculas de minúsculas. Dica: LIKE diferencia maiúsculas; ILIKE funciona como LIKE, mas ignora essa diferença.",
          expectedColumns: ['product_id', 'name'],
          solution: "SELECT product_id, name FROM products WHERE name ILIKE '%cache%' OR name ILIKE '%janela%'",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'O tesoureiro quer os produtos que não são poções e também não custam mais de 100. Em outras palavras: tire da lista tudo que for poção ou custar acima de 100. Liste name, category e unit_price. Cuidado: negar "A ou B" é "não A e não B".',
          expectedColumns: ['name', 'category', 'unit_price'],
          solution: "SELECT name, category, unit_price FROM products WHERE category <> 'Poções' AND unit_price <= 100",
        }],
      },
    ],

    // -------------------------------------------------------------- ORDER BY
    'sql-order-by': [
      {
        title: 'O Pergaminho dos Campeões',
        briefing: 'Na festa do semestre, o conselho vai ler em voz alta os rankings do reino. Cada lista precisa estar na ordem exata, com o tamanho exato.',
        difficulty: 'medium',
        exercises: [{
          dataset: K, ordered: true, difficulty: 'medium',
          prompt: 'O Bazar de Lunaris (store_id 5) quer exibir suas 5 maiores vendas. Mostre sale_id, sale_date e total, da maior para a menor.',
          expectedColumns: ['sale_id', 'sale_date', 'total'],
          solution: 'SELECT sale_id, sale_date, total FROM sales WHERE store_id = 5 ORDER BY total DESC LIMIT 5',
        }, {
          dataset: K, ordered: true, difficulty: 'medium',
          prompt: 'A ala de guerra mostra os preços já com o imposto de 10%. Para os produtos das categorias Armas e Armaduras, mostre name e o preço com imposto (preco_com_imposto, arredondado para 2 casas), do mais caro para o mais barato.',
          expectedColumns: ['name', 'preco_com_imposto'],
          solution: "SELECT name, ROUND(unit_price * 1.10, 2) AS preco_com_imposto FROM products WHERE category IN ('Armas', 'Armaduras') ORDER BY preco_com_imposto DESC",
        }, {
          dataset: K, ordered: true, difficulty: 'medium',
          prompt: "A guilda vai saudar os 3 clientes mais novos de nível 'prata' ou 'ouro' que têm cidade registrada. Mostre name, tier e joined_on, do cadastro mais recente para o mais antigo.",
          expectedColumns: ['name', 'tier', 'joined_on'],
          solution: "SELECT name, tier, joined_on FROM customers WHERE tier IN ('prata', 'ouro') AND city IS NOT NULL ORDER BY joined_on DESC LIMIT 3",
        }, {
          dataset: K, ordered: true, difficulty: 'hard',
          prompt: 'O cronista lê as vendas de maio de 2026 em páginas de 5, em ordem de data e, na mesma data, pelo sale_id. Mostre a 2ª página: sale_id, sale_date e total.',
          expectedColumns: ['sale_id', 'sale_date', 'total'],
          solution: "SELECT sale_id, sale_date, total FROM sales WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01' ORDER BY sale_date, sale_id LIMIT 5 OFFSET 5",
        }, {
          dataset: K, ordered: true, difficulty: 'hard',
          prompt: 'O grande prêmio do segundo trimestre vai para as 5 maiores vendas a partir de 1º de abril de 2026 com 3 unidades ou mais. Várias vendas empatam no total: nesse caso, a venda mais recente fica na frente. Mostre sale_id, sale_date, quantity e total, na ordem do ranking.',
          expectedColumns: ['sale_id', 'sale_date', 'quantity', 'total'],
          solution: "SELECT sale_id, sale_date, quantity, total FROM sales WHERE sale_date >= '2026-04-01' AND quantity >= 3 ORDER BY total DESC, sale_date DESC LIMIT 5",
        }],
      },
      {
        title: 'Os Degraus Falsos da Torre',
        briefing: 'Alguns degraus da Torre das Prioridades parecem firmes, mas cedem: vazios fora do lugar, empates, direções trocadas. Suba sem tropeçar.',
        difficulty: 'hard',
        exercises: [{
          dataset: K, ordered: true, difficulty: 'medium',
          prompt: 'O escriba quer corrigir primeiro os cadastros sem cidade. Liste name e city de todos os clientes, com os que não têm cidade NO TOPO, depois as cidades em ordem alfabética e, dentro de cada cidade, pelo nome. Dica: no PostgreSQL, NULL vai para o fim na ordem crescente; NULLS FIRST muda isso.',
          expectedColumns: ['name', 'city'],
          solution: 'SELECT name, city FROM customers ORDER BY city NULLS FIRST, name',
        }, {
          dataset: K, ordered: true, difficulty: 'medium',
          prompt: 'O tesoureiro quer as 3 vendas de abril de 2026 com mais unidades. Muitas vendas empatam com 5 unidades, então desempate pelo maior total. Mostre sale_id, quantity e total, na ordem do ranking.',
          expectedColumns: ['sale_id', 'quantity', 'total'],
          solution: "SELECT sale_id, quantity, total FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01' ORDER BY quantity DESC, total DESC LIMIT 3",
        }, {
          dataset: K, ordered: true, difficulty: 'hard',
          prompt: 'O catálogo invertido começa pelo fim do alfabeto: ordene por categoria de Z a A e, dentro de cada categoria, do produto mais caro para o mais barato. Mostre category, name e unit_price. Atenção: DESC vale só para a coluna que vem logo antes dele.',
          expectedColumns: ['category', 'name', 'unit_price'],
          solution: 'SELECT category, name, unit_price FROM products ORDER BY category DESC, unit_price DESC',
        }, {
          dataset: K, ordered: true, difficulty: 'hard',
          prompt: 'Mostre name e o preço com imposto de 10% (preco_com_imposto, arredondado para 2 casas) apenas dos produtos cujo preço COM imposto passa de 100, do mais barato para o mais caro. Lembre: o WHERE roda antes do SELECT e não enxerga o alias; e o filtro é sobre o preço com imposto, não sobre unit_price.',
          expectedColumns: ['name', 'preco_com_imposto'],
          solution: 'SELECT name, ROUND(unit_price * 1.10, 2) AS preco_com_imposto FROM products WHERE unit_price * 1.10 > 100 ORDER BY preco_com_imposto',
        }, {
          dataset: K, ordered: true, difficulty: 'hard',
          prompt: 'O ranking de vendas do Armazém de Ashford (store_id 6), da maior para a menor, é exibido em páginas de 5 vendas. Mostre sale_id e total da 2ª página, ou seja, das posições 6 a 10. Cuidado para não pular nem repetir nenhuma posição.',
          expectedColumns: ['sale_id', 'total'],
          solution: 'SELECT sale_id, total FROM sales WHERE store_id = 6 ORDER BY total DESC LIMIT 5 OFFSET 5',
        }],
      },
    ],

    // -------------------------------------------------------------- GROUP BY
    'sql-group-by': [
      {
        title: 'O Fechamento do Semestre',
        briefing: 'O semestre acabou e o mercador-chefe precisa do relatório de fechamento: campeões de venda, lojas, catálogo, clientes e vendedores, tudo resumido.',
        difficulty: 'medium',
        exercises: [{
          dataset: K, ordered: true, difficulty: 'medium',
          prompt: 'Quais foram os 5 produtos campeões de faturamento? Mostre product_id, as unidades vendidas (unidades) e o faturamento (faturamento), do maior faturamento para o menor.',
          expectedColumns: ['product_id', 'unidades', 'faturamento'],
          solution: 'SELECT product_id, SUM(quantity) AS unidades, SUM(total) AS faturamento FROM sales GROUP BY product_id ORDER BY faturamento DESC LIMIT 5',
        }, {
          dataset: K, ordered: true, difficulty: 'medium',
          prompt: 'Considerando só as vendas a partir de 1º de abril de 2026, mostre store_id, a quantidade de vendas (qtd) e o faturamento (faturamento) das lojas que faturaram mais de 2500 nesse período, do maior faturamento para o menor.',
          expectedColumns: ['store_id', 'qtd', 'faturamento'],
          solution: "SELECT store_id, COUNT(*) AS qtd, SUM(total) AS faturamento FROM sales WHERE sale_date >= '2026-04-01' GROUP BY store_id HAVING SUM(total) > 2500 ORDER BY faturamento DESC",
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'O catálogo premium reúne os produtos de preço acima de 50. Para cada categoria com pelo menos 2 produtos premium, mostre category, quantos produtos premium ela tem (qtd_premium) e o preço médio deles (preco_medio, arredondado para 2 casas).',
          expectedColumns: ['category', 'qtd_premium', 'preco_medio'],
          solution: 'SELECT category, COUNT(*) AS qtd_premium, ROUND(AVG(unit_price), 2) AS preco_medio FROM products WHERE unit_price > 50 GROUP BY category HAVING COUNT(*) >= 2',
        }, {
          dataset: K, ordered: true, difficulty: 'hard',
          prompt: 'O marketing procura clientes que gastam muito e variam as compras. Entre os clientes que compraram pelo menos 6 produtos diferentes e gastaram mais de 2000, mostre os 5 de maior gasto: customer_id, a quantidade de compras (compras), os produtos diferentes (produtos_distintos) e o gasto total (gasto_total), do maior gasto para o menor.',
          expectedColumns: ['customer_id', 'compras', 'produtos_distintos', 'gasto_total'],
          solution: 'SELECT customer_id, COUNT(*) AS compras, COUNT(DISTINCT product_id) AS produtos_distintos, SUM(total) AS gasto_total FROM sales GROUP BY customer_id HAVING COUNT(DISTINCT product_id) >= 6 AND SUM(total) > 2000 ORDER BY gasto_total DESC LIMIT 5',
        }, {
          dataset: K, ordered: true, difficulty: 'hard',
          prompt: 'O ranking de ticket médio só vale para vendedores com pelo menos 10 vendas no semestre. Para esses, mostre seller_id, a quantidade de vendas (vendas), o ticket médio (ticket_medio, arredondado para 2 casas) e as unidades vendidas (unidades), do maior ticket médio para o menor.',
          expectedColumns: ['seller_id', 'vendas', 'ticket_medio', 'unidades'],
          solution: 'SELECT seller_id, COUNT(*) AS vendas, ROUND(AVG(total), 2) AS ticket_medio, SUM(quantity) AS unidades FROM sales GROUP BY seller_id HAVING COUNT(*) >= 10 ORDER BY ticket_medio DESC',
        }],
      },
      {
        title: 'As Balanças Viciadas',
        briefing: 'Alguém anda adulterando as balanças do Mercado Ancestral: contagens que contam demais, médias que mentem e divisões que somem com os centavos. Descubra o peso certo de cada número.',
        difficulty: 'hard',
        exercises: [{
          dataset: K, difficulty: 'medium',
          prompt: 'Para cada nível (tier), mostre o total de clientes (clientes), quantos têm cidade registrada (com_cidade) e quantos estão sem cidade (sem_cidade). Lembre: COUNT(coluna) ignora os NULL, COUNT(*) conta todas as linhas.',
          expectedColumns: ['tier', 'clientes', 'com_cidade', 'sem_cidade'],
          solution: 'SELECT tier, COUNT(*) AS clientes, COUNT(city) AS com_cidade, COUNT(*) - COUNT(city) AS sem_cidade FROM customers GROUP BY tier',
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'O mercador quer saber quais produtos têm recompra, ou seja, foram comprados mais de uma vez pelo mesmo cliente. Para esses produtos, mostre product_id, o número de vendas (vendas) e o número de clientes diferentes que os compraram (clientes).',
          expectedColumns: ['product_id', 'vendas', 'clientes'],
          solution: 'SELECT product_id, COUNT(*) AS vendas, COUNT(DISTINCT customer_id) AS clientes FROM sales GROUP BY product_id HAVING COUNT(DISTINCT customer_id) < COUNT(*)',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'O conselho só quer olhar as vendas de 300 ou mais. Somando apenas essas vendas, mostre store_id e o faturamento (faturamento) das lojas em que essa soma passa de 4200. Pense em qual filtro age nas linhas e qual age nos grupos.',
          expectedColumns: ['store_id', 'faturamento'],
          solution: 'SELECT store_id, SUM(total) AS faturamento FROM sales WHERE total >= 300 GROUP BY store_id HAVING SUM(total) > 4200',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Qual foi o preço médio realmente pago por unidade em cada loja? Mostre store_id e esse preço (preco_medio_unidade, arredondado para 2 casas), calculado como tudo o que a loja faturou dividido por todas as unidades que ela vendeu. Atenção: a média simples de unit_price dá o mesmo peso a uma venda de 1 unidade e a uma de 5.',
          expectedColumns: ['store_id', 'preco_medio_unidade'],
          solution: 'SELECT store_id, ROUND(SUM(total) / SUM(quantity), 2) AS preco_medio_unidade FROM sales GROUP BY store_id',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Para cada seller_id, mostre a média de itens por venda (itens_por_venda), calculada como o total de unidades vendidas dividido pelo número de vendas e arredondada para 2 casas. Atenção: SUM(quantity) e COUNT(*) são inteiros, e a divisão entre inteiros descarta os decimais.',
          expectedColumns: ['seller_id', 'itens_por_venda'],
          solution: 'SELECT seller_id, ROUND(SUM(quantity) * 1.0 / COUNT(*), 2) AS itens_por_venda FROM sales GROUP BY seller_id',
        }],
      },
    ],

    // ------------------------------------------------------------------ JOIN
    'sql-join': [
      {
        title: 'O Dossiê das Devoluções',
        briefing: 'O setor de qualidade vai levar ao conselho um dossiê sobre as devoluções: onde aconteceram, quem vendeu, o que voltou e quanto custou ao reino.',
        difficulty: 'medium',
        exercises: [{
          dataset: K, difficulty: 'medium',
          prompt: 'Para cada devolução, mostre return_id, returned_on, o nome da loja onde a venda foi feita (store_name) e o nome do vendedor responsável (seller_name).',
          expectedColumns: ['return_id', 'returned_on', 'store_name', 'seller_name'],
          solution: 'SELECT r.return_id, r.returned_on, st.name AS store_name, se.name AS seller_name FROM returns r JOIN sales s ON s.sale_id = r.sale_id JOIN stores st ON st.store_id = s.store_id JOIN sellers se ON se.seller_id = s.seller_id',
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'Para cada região do reino, mostre region, a quantidade de devoluções (devolucoes) e o valor total reembolsado (reembolsado).',
          expectedColumns: ['region', 'devolucoes', 'reembolsado'],
          solution: 'SELECT st.region, COUNT(*) AS devolucoes, SUM(r.refund) AS reembolsado FROM returns r JOIN sales s ON s.sale_id = r.sale_id JOIN stores st ON st.store_id = s.store_id GROUP BY st.region',
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'Para cada categoria de produto, mostre category, o número de vendas (vendas) e quantas dessas vendas foram devolvidas (devolucoes).',
          expectedColumns: ['category', 'vendas', 'devolucoes'],
          solution: 'SELECT p.category, COUNT(s.sale_id) AS vendas, COUNT(r.return_id) AS devolucoes FROM sales s JOIN products p ON p.product_id = s.product_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY p.category',
        }, {
          dataset: K, ordered: true, difficulty: 'hard',
          prompt: 'Para os vendedores que tiveram pelo menos uma devolução, mostre o nome do vendedor (seller_name), o faturamento de TODAS as vendas dele (faturamento) e o total reembolsado (reembolsado), do maior reembolso para o menor.',
          expectedColumns: ['seller_name', 'faturamento', 'reembolsado'],
          solution: 'SELECT se.name AS seller_name, SUM(s.total) AS faturamento, SUM(r.refund) AS reembolsado FROM sellers se JOIN sales s ON s.seller_id = se.seller_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY se.name HAVING COUNT(r.return_id) >= 1 ORDER BY reembolsado DESC',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'O conselho quer conhecer os clientes viajantes: os que já compraram em lojas de todas as 4 regiões do reino. Mostre o nome do cliente (customer_name) e o número de regiões diferentes em que ele comprou (regioes).',
          expectedColumns: ['customer_name', 'regioes'],
          solution: 'SELECT c.name AS customer_name, COUNT(DISTINCT st.region) AS regioes FROM customers c JOIN sales s ON s.customer_id = c.customer_id JOIN stores st ON st.store_id = s.store_id GROUP BY c.name HAVING COUNT(DISTINCT st.region) = 4',
        }],
      },
      {
        title: 'As Pontes que Multiplicam',
        briefing: 'Na Ponte dos Arquivos, um JOIN mal construído faz registros sumirem ou se multiplicarem sem aviso. O Guardião só deixa passar quem confere cada linha.',
        difficulty: 'hard',
        exercises: [{
          dataset: K, difficulty: 'medium',
          prompt: 'Para TODOS os vendedores, mostre o nome (seller_name) e quantas vendas cada um fez em abril de 2026 (vendas_abril), com 0 para quem não vendeu nada no mês. Atenção: filtrar a tabela da direita no WHERE transforma o LEFT JOIN em INNER JOIN.',
          expectedColumns: ['seller_name', 'vendas_abril'],
          solution: "SELECT se.name AS seller_name, COUNT(s.sale_id) AS vendas_abril FROM sellers se LEFT JOIN sales s ON s.seller_id = se.seller_id AND s.sale_date >= '2026-04-01' AND s.sale_date < '2026-05-01' GROUP BY se.name",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Para cada loja, mostre o nome (store_name), quantos vendedores ela tem (vendedores) e o faturamento total das suas vendas (faturamento). Cuidado: se as vendas forem ligadas à loja ao mesmo tempo que os vendedores, cada venda se repete uma vez por vendedor e os totais dobram.',
          expectedColumns: ['store_name', 'vendedores', 'faturamento'],
          solution: 'SELECT st.name AS store_name, COUNT(DISTINCT se.seller_id) AS vendedores, SUM(s.total) AS faturamento FROM stores st JOIN sellers se ON se.store_id = st.store_id JOIN sales s ON s.seller_id = se.seller_id GROUP BY st.name',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Quais produtos NUNCA tiveram nenhuma venda devolvida? Mostre o nome do produto (product_name). Atenção: um produto com 10 vendas e 1 devolução ainda tem 9 linhas sem devolução depois do LEFT JOIN; a pergunta é sobre o produto inteiro, não sobre cada venda.',
          expectedColumns: ['product_name'],
          solution: 'SELECT p.name AS product_name FROM products p LEFT JOIN sales s ON s.product_id = p.product_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY p.name HAVING COUNT(r.return_id) = 0',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Cada cliente deve ser atendido pela loja da sua cidade (customers.city igual a stores.city). Mostre o nome de TODOS os clientes (customer_name) e o nome da loja da cidade dele (store_name), que fica vazia (NULL) para quem não tem cidade registrada.',
          expectedColumns: ['customer_name', 'store_name'],
          solution: 'SELECT c.name AS customer_name, st.name AS store_name FROM customers c LEFT JOIN stores st ON st.city = c.city',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Para cada região, mostre region, quantas lojas a região tem (lojas), quantas vendas foram feitas nelas (vendas) e o faturamento (faturamento). Atenção: depois de juntar lojas e vendas há uma linha por venda, então contar linhas não conta lojas.',
          expectedColumns: ['region', 'lojas', 'vendas', 'faturamento'],
          solution: 'SELECT st.region, COUNT(DISTINCT st.store_id) AS lojas, COUNT(*) AS vendas, SUM(s.total) AS faturamento FROM stores st JOIN sales s ON s.store_id = st.store_id GROUP BY st.region',
        }],
      },
    ],

    // ------------------------------------------------------------ CASE & NULL
    'sql-case': [
      {
        title: 'As Fórmulas do Conselho',
        briefing: 'O conselho encomendou ao alquimista um painel completo: rótulos de logística, mercadoria de guerra, faturamento líquido, comissões e a segmentação dos clientes.',
        difficulty: 'medium',
        exercises: [{
          dataset: K, difficulty: 'medium',
          prompt: "A caravana separa a carga por peso. Para cada produto, mostre name, category e a classe de carga (carga): 'leve' para Pergaminhos e Poções, 'pesada' para Armas e Armaduras e 'especial' para as demais categorias.",
          expectedColumns: ['name', 'category', 'carga'],
          solution: "SELECT name, category, CASE WHEN category IN ('Pergaminhos', 'Poções') THEN 'leve' WHEN category IN ('Armas', 'Armaduras') THEN 'pesada' ELSE 'especial' END AS carga FROM products",
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'Para cada loja, mostre o nome (store_name), as unidades vendidas de produtos das categorias Armas e Armaduras (unidades_guerra) e as unidades vendidas das demais categorias (unidades_outros).',
          expectedColumns: ['store_name', 'unidades_guerra', 'unidades_outros'],
          solution: "SELECT st.name AS store_name, SUM(CASE WHEN p.category IN ('Armas', 'Armaduras') THEN s.quantity ELSE 0 END) AS unidades_guerra, SUM(CASE WHEN p.category IN ('Armas', 'Armaduras') THEN 0 ELSE s.quantity END) AS unidades_outros FROM sales s JOIN stores st ON st.store_id = s.store_id JOIN products p ON p.product_id = s.product_id GROUP BY st.name",
        }, {
          dataset: K, difficulty: 'medium',
          prompt: 'Para cada vendedor, mostre o nome (seller_name), o faturamento (faturamento) e o faturamento líquido (faturamento_liquido), que é o faturamento menos o total reembolsado nas devoluções das vendas dele. Vendedores sem devolução mantêm o faturamento inteiro.',
          expectedColumns: ['seller_name', 'faturamento', 'faturamento_liquido'],
          solution: 'SELECT se.name AS seller_name, SUM(s.total) AS faturamento, SUM(s.total) - SUM(COALESCE(r.refund, 0)) AS faturamento_liquido FROM sales s JOIN sellers se ON se.seller_id = s.seller_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY se.name',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'A comissão é escalonada: 8% do total nas vendas de 500 ou mais e 5% nas demais. Para cada vendedor, mostre o nome (seller_name) e a comissão total do semestre (comissao), arredondada para 2 casas.',
          expectedColumns: ['seller_name', 'comissao'],
          solution: 'SELECT se.name AS seller_name, ROUND(SUM(CASE WHEN s.total >= 500 THEN s.total * 0.08 ELSE s.total * 0.05 END), 2) AS comissao FROM sales s JOIN sellers se ON se.seller_id = s.seller_id GROUP BY se.name',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: "Segmente TODOS os clientes. Mostre name, o gasto total no semestre (gasto_total, com 0 para quem nunca comprou) e o segmento (segmento): 'inativo' para quem nunca comprou, 'alto' para gasto de 3000 ou mais, 'medio' para gasto de 1500 ou mais e 'baixo' para os demais.",
          expectedColumns: ['name', 'gasto_total', 'segmento'],
          solution: "SELECT c.name, COALESCE(SUM(s.total), 0) AS gasto_total, CASE WHEN COUNT(s.sale_id) = 0 THEN 'inativo' WHEN SUM(s.total) >= 3000 THEN 'alto' WHEN SUM(s.total) >= 1500 THEN 'medio' ELSE 'baixo' END AS segmento FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.customer_id, c.name",
        }],
      },
      {
        title: 'Os Frascos que Explodem',
        briefing: 'No laboratório, quem ignora o vazio vê as fórmulas explodirem: rótulos trocados, médias infladas, percentuais zerados e divisões por zero. Manipule cada frasco com cuidado.',
        difficulty: 'hard',
        exercises: [{
          dataset: K, difficulty: 'medium',
          prompt: "Para cada venda, mostre sale_id, total e o nível (nivel): 'alto' para vendas a partir de 500, 'premium' para vendas a partir de 1000 e 'normal' para as demais. Lembre: o CASE para na primeira condição verdadeira.",
          expectedColumns: ['sale_id', 'total', 'nivel'],
          solution: "SELECT sale_id, total, CASE WHEN total >= 1000 THEN 'premium' WHEN total >= 500 THEN 'alto' ELSE 'normal' END AS nivel FROM sales",
        }, {
          dataset: K, difficulty: 'medium',
          prompt: "Para cada cliente, mostre name e a região do cadastro (regiao): 'capital' para quem mora em Eldoria, 'interior' para quem mora em outra cidade e 'desconhecida' para quem não tem cidade registrada. Cuidado: um ELSE recebe tudo que sobrou, inclusive os NULL.",
          expectedColumns: ['name', 'regiao'],
          solution: "SELECT name, CASE WHEN city IS NULL THEN 'desconhecida' WHEN city = 'Eldoria' THEN 'capital' ELSE 'interior' END AS regiao FROM customers",
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Quanto cada loja perde em reembolsos, em média, POR VENDA? Para cada store_id, mostre o reembolso médio por venda (reembolso_medio, arredondado para 2 casas), contando como 0 as vendas que não foram devolvidas. Atenção: AVG ignora os NULL que o LEFT JOIN cria.',
          expectedColumns: ['store_id', 'reembolso_medio'],
          solution: 'SELECT s.store_id, ROUND(AVG(COALESCE(r.refund, 0)), 2) AS reembolso_medio FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Para cada store_id, mostre o percentual de vendas que foram devolvidas (pct_devolvidas, de 0 a 100, arredondado para 2 casas). Atenção: contagens são inteiros, e 100 * 2 / 22 dá 9, não 9.09.',
          expectedColumns: ['store_id', 'pct_devolvidas'],
          solution: 'SELECT s.store_id, ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 2) AS pct_devolvidas FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id',
        }, {
          dataset: K, difficulty: 'hard',
          prompt: 'Para cada vendedor, mostre o nome (seller_name) e quantas vendas ele faz para cada devolução recebida (vendas_por_devolucao), que é o número de vendas dividido pelo número de devoluções, arredondado para 2 casas. Vendedores sem nenhuma devolução devem aparecer com NULL, e a consulta não pode quebrar com divisão por zero.',
          expectedColumns: ['seller_name', 'vendas_por_devolucao'],
          solution: 'SELECT se.name AS seller_name, ROUND(1.0 * COUNT(s.sale_id) / NULLIF(COUNT(r.return_id), 0), 2) AS vendas_por_devolucao FROM sellers se JOIN sales s ON s.seller_id = se.seller_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY se.name',
        }],
      },
    ],
  },
}
