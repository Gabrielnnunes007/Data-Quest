import type { ContentExtra } from './apply.ts'

const K = 'kingdom'

export const extra: ContentExtra = {
  exercises: {
    // ---------------------------------------------------------------- SELECT
    'sql-select-m1': [{
      dataset: K, difficulty: 'medium',
      prompt: 'O livro-caixa do tesoureiro também precisa do registro de cada venda. Mostre sale_id, sale_date, quantity e total de todas as vendas.',
      expectedColumns: ['sale_id', 'sale_date', 'quantity', 'total'],
      solution: 'SELECT sale_id, sale_date, quantity, total FROM sales',
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'O tesoureiro quer o inventário com cabeçalhos em português. Mostre o nome de cada produto como produto, a categoria como categoria e o preço unitário como preco.',
      expectedColumns: ['produto', 'categoria', 'preco'],
      solution: 'SELECT name AS produto, category AS categoria, unit_price AS preco FROM products',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: "As novas etiquetas do inventário juntam nome e categoria num texto só. Para cada produto, mostre product_id e a etiqueta (etiqueta) no formato 'Nome (Categoria)', por exemplo 'Poção de Foco (Poções)'. Dica: o operador || concatena textos.",
      expectedColumns: ['product_id', 'etiqueta'],
      solution: "SELECT product_id, name || ' (' || category || ')' AS etiqueta FROM products",
    }],
    'sql-select-m2': [{
      dataset: K, difficulty: 'medium',
      prompt: 'Em quais regiões do reino existem lojas? Mostre cada região (region) uma única vez.',
      expectedColumns: ['region'],
      solution: 'SELECT DISTINCT region FROM stores',
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'O conselho quer saber quais combinações de loja e vendedor aparecem nos registros de vendas. Mostre store_id e seller_id, sem repetir combinações.',
      expectedColumns: ['store_id', 'seller_id'],
      solution: 'SELECT DISTINCT store_id, seller_id FROM sales',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'O censo também quer cruzar cidade e nível dos clientes. Mostre as combinações distintas de city e tier da tabela customers (cadastros sem cidade também formam uma combinação).',
      expectedColumns: ['city', 'tier'],
      solution: 'SELECT DISTINCT city, tier FROM customers',
    }],
    'sql-select-m3': [{
      dataset: K, difficulty: 'medium',
      prompt: 'Para compensar o imposto, os mercadores farão uma promoção de 20% de desconto. Mostre name, unit_price e o preço promocional (preco_promocional), arredondado para 2 casas decimais.',
      expectedColumns: ['name', 'unit_price', 'preco_promocional'],
      solution: 'SELECT name, unit_price, ROUND(unit_price * 0.80, 2) AS preco_promocional FROM products',
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'Cada vendedor recebe 7% de comissão sobre o total da venda. Mostre sale_id, seller_id e a comissão (comissao), arredondada para 2 casas decimais.',
      expectedColumns: ['sale_id', 'seller_id', 'comissao'],
      solution: 'SELECT sale_id, seller_id, ROUND(total * 0.07, 2) AS comissao FROM sales',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'O coletor do rei quer o impacto do imposto de 10% em cada venda. Mostre sale_id, total, o valor do imposto (imposto) e o total já com imposto (total_com_imposto), ambos arredondados para 2 casas decimais.',
      expectedColumns: ['sale_id', 'total', 'imposto', 'total_com_imposto'],
      solution: 'SELECT sale_id, total, ROUND(total * 0.10, 2) AS imposto, ROUND(total * 1.10, 2) AS total_com_imposto FROM sales',
    }],

    // --------------------------------------------------------------- FILTERS
    'sql-filters-m1': [{
      dataset: K, difficulty: 'medium',
      prompt: 'Os aprendizes também podem levar pergaminhos. Liste name, category e unit_price dos produtos das categorias Pergaminhos ou Poções que custem menos de 30.',
      expectedColumns: ['name', 'category', 'unit_price'],
      solution: "SELECT name, category, unit_price FROM products WHERE category IN ('Pergaminhos', 'Poções') AND unit_price < 30",
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'O tesoureiro quer os itens de luxo que não são equipamento de guerra. Liste name, category e unit_price dos produtos acima de 100 que não sejam das categorias Armas nem Armaduras.',
      expectedColumns: ['name', 'category', 'unit_price'],
      solution: "SELECT name, category, unit_price FROM products WHERE category NOT IN ('Armas', 'Armaduras') AND unit_price > 100",
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'O alquimista montou dois kits: poções abaixo de 30 e artefatos abaixo de 250. Liste name, category e unit_price dos produtos que entram em pelo menos um dos dois kits.',
      expectedColumns: ['name', 'category', 'unit_price'],
      solution: "SELECT name, category, unit_price FROM products WHERE (category = 'Poções' AND unit_price < 30) OR (category = 'Artefatos' AND unit_price < 250)",
    }],
    'sql-filters-m2': [{
      dataset: K, difficulty: 'medium',
      prompt: 'O auditor quer as vendas em grande quantidade da Forja de Valdris. Mostre sale_id, sale_date e quantity das vendas da loja 2 com 4 unidades ou mais.',
      expectedColumns: ['sale_id', 'sale_date', 'quantity'],
      solution: 'SELECT sale_id, sale_date, quantity FROM sales WHERE store_id = 2 AND quantity >= 4',
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'Para comparar, o auditor quer as vendas das lojas 1 e 2 na primeira quinzena de fevereiro de 2026 (dias 1 a 14, inclusive). Mostre sale_id, store_id e total.',
      expectedColumns: ['sale_id', 'store_id', 'total'],
      solution: "SELECT sale_id, store_id, total FROM sales WHERE store_id IN (1, 2) AND sale_date BETWEEN '2026-02-01' AND '2026-02-14'",
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Valores fora do padrão chamam a atenção do auditor. Mostre sale_id, store_id e total das vendas de março de 2026 das lojas 2 ou 4 cujo total NÃO esteja entre 100 e 500.',
      expectedColumns: ['sale_id', 'store_id', 'total'],
      solution: "SELECT sale_id, store_id, total FROM sales WHERE sale_date BETWEEN '2026-03-01' AND '2026-03-31' AND store_id IN (2, 4) AND total NOT BETWEEN 100 AND 500",
    }],
    'sql-filters-m3': [{
      dataset: K, difficulty: 'medium',
      prompt: "O escriba começou pelos clientes mais importantes. Liste customer_id, name e city dos clientes de nível 'ouro' que têm cidade registrada.",
      expectedColumns: ['customer_id', 'name', 'city'],
      solution: "SELECT customer_id, name, city FROM customers WHERE tier = 'ouro' AND city IS NOT NULL",
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'Algumas devoluções também chegaram sem motivo registrado. Liste return_id, sale_id e refund das devoluções sem motivo (reason).',
      expectedColumns: ['return_id', 'sale_id', 'refund'],
      solution: 'SELECT return_id, sale_id, refund FROM returns WHERE reason IS NULL',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: "O escriba vai visitar clientes cujo primeiro nome termina com a letra 'a' e que estão sem cidade registrada ou são de nível 'ouro'. Liste customer_id, name, city e tier desses clientes.",
      expectedColumns: ['customer_id', 'name', 'city', 'tier'],
      solution: "SELECT customer_id, name, city, tier FROM customers WHERE name LIKE '%a %' AND (city IS NULL OR tier = 'ouro')",
    }],

    // -------------------------------------------------------------- ORDER BY
    'sql-order-by-m1': [{
      dataset: K, ordered: true, difficulty: 'medium',
      prompt: 'A ala de guerra da vitrine expõe Armas e Armaduras. Mostre name, category e unit_price de todos os produtos dessas duas categorias, do mais barato para o mais caro.',
      expectedColumns: ['name', 'category', 'unit_price'],
      solution: "SELECT name, category, unit_price FROM products WHERE category IN ('Armas', 'Armaduras') ORDER BY unit_price",
    }, {
      dataset: K, ordered: true, difficulty: 'medium',
      prompt: 'O catálogo da vitrine é organizado por seção. Mostre category, name e unit_price de todos os produtos, ordenados por categoria (ordem alfabética) e, dentro de cada categoria, do mais caro para o mais barato.',
      expectedColumns: ['category', 'name', 'unit_price'],
      solution: 'SELECT category, name, unit_price FROM products ORDER BY category, unit_price DESC',
    }, {
      dataset: K, ordered: true, difficulty: 'hard',
      prompt: 'A segunda prateleira da vitrine recebe os itens que ficaram logo abaixo do top 3. Mostre name e unit_price do 4º, 5º e 6º produtos mais caros, do mais caro para o mais barato. Dica: OFFSET pula linhas antes do LIMIT.',
      expectedColumns: ['name', 'unit_price'],
      solution: 'SELECT name, unit_price FROM products ORDER BY unit_price DESC LIMIT 3 OFFSET 3',
    }],
    'sql-order-by-m2': [{
      dataset: K, ordered: true, difficulty: 'medium',
      prompt: 'A homenagem também vale para as lojas. Liste name e opened_on de todas as lojas, da mais antiga para a mais nova.',
      expectedColumns: ['name', 'opened_on'],
      solution: 'SELECT name, opened_on FROM stores ORDER BY opened_on',
    }, {
      dataset: K, ordered: true, difficulty: 'medium',
      prompt: 'Cada loja vai apresentar seus vendedores, começando pelo mais novato. Liste store_id, name e hired_on dos vendedores, ordenados por store_id crescente e, dentro de cada loja, do contratado mais recente para o mais antigo.',
      expectedColumns: ['store_id', 'name', 'hired_on'],
      solution: 'SELECT store_id, name, hired_on FROM sellers ORDER BY store_id, hired_on DESC',
    }, {
      dataset: K, ordered: true, difficulty: 'hard',
      prompt: 'A guilda vai enviar convites por cidade. Considerando só clientes com cidade registrada, liste name, city e joined_on, ordenados pela cidade (ordem alfabética) e, dentro de cada cidade, do cadastro mais antigo para o mais recente.',
      expectedColumns: ['name', 'city', 'joined_on'],
      solution: 'SELECT name, city, joined_on FROM customers WHERE city IS NOT NULL ORDER BY city, joined_on',
    }],
    'sql-order-by-m3': [{
      dataset: K, ordered: true, difficulty: 'medium',
      prompt: 'O tesoureiro também quer conhecer o outro extremo. Mostre sale_id e total das 3 menores vendas de abril de 2026, da menor para a maior.',
      expectedColumns: ['sale_id', 'total'],
      solution: "SELECT sale_id, total FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01' ORDER BY total LIMIT 3",
    }, {
      dataset: K, ordered: true, difficulty: 'medium',
      prompt: 'O cronista agora quer as 5 vendas mais recentes do semestre. Mostre sale_id, sale_date e total, da data mais recente para a mais antiga e, na mesma data, do maior sale_id para o menor.',
      expectedColumns: ['sale_id', 'sale_date', 'total'],
      solution: 'SELECT sale_id, sale_date, total FROM sales ORDER BY sale_date DESC, sale_id DESC LIMIT 5',
    }, {
      dataset: K, ordered: true, difficulty: 'hard',
      prompt: 'O vendedor Caelum (seller_id 3) quer ver suas vendas da maior quantidade para a menor e, com a mesma quantidade, do maior total para o menor. Mostre sale_id, quantity e total de todas as vendas dele.',
      expectedColumns: ['sale_id', 'quantity', 'total'],
      solution: 'SELECT sale_id, quantity, total FROM sales WHERE seller_id = 3 ORDER BY quantity DESC, total DESC',
    }],

    // -------------------------------------------------------------- GROUP BY
    'sql-group-by-m1': [{
      dataset: K, difficulty: 'medium',
      prompt: 'Além do número de vendas, o conselho quer o volume de mercadoria. Para cada store_id, mostre a soma das quantidades vendidas (itens_vendidos).',
      expectedColumns: ['store_id', 'itens_vendidos'],
      solution: 'SELECT store_id, SUM(quantity) AS itens_vendidos FROM sales GROUP BY store_id',
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'Para cada store_id, mostre o faturamento total (faturamento) e o ticket médio por venda (ticket_medio), arredondado para 2 casas decimais.',
      expectedColumns: ['store_id', 'faturamento', 'ticket_medio'],
      solution: 'SELECT store_id, SUM(total) AS faturamento, ROUND(AVG(total), 2) AS ticket_medio FROM sales GROUP BY store_id',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'O conselho quer medir a variedade de cada loja. Para cada store_id, mostre quantos clientes diferentes compraram (clientes_distintos) e quantos produtos diferentes foram vendidos (produtos_distintos).',
      expectedColumns: ['store_id', 'clientes_distintos', 'produtos_distintos'],
      solution: 'SELECT store_id, COUNT(DISTINCT customer_id) AS clientes_distintos, COUNT(DISTINCT product_id) AS produtos_distintos FROM sales GROUP BY store_id',
    }],
    'sql-group-by-m2': [{
      dataset: K, difficulty: 'medium',
      prompt: 'O mural agora vai mostrar quanto cada um faturou. Para cada seller_id, mostre o faturamento total (faturamento).',
      expectedColumns: ['seller_id', 'faturamento'],
      solution: 'SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id',
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'Para cada seller_id, mostre o total de unidades vendidas (unidades) e o valor médio das vendas (media_venda), arredondado para 2 casas decimais.',
      expectedColumns: ['seller_id', 'unidades', 'media_venda'],
      solution: 'SELECT seller_id, SUM(quantity) AS unidades, ROUND(AVG(total), 2) AS media_venda FROM sales GROUP BY seller_id',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'O mural do segundo trimestre considera só as vendas a partir de 1º de abril de 2026. Para cada seller_id, mostre a quantidade de vendas (qtd) e o faturamento (faturamento) nesse período.',
      expectedColumns: ['seller_id', 'qtd', 'faturamento'],
      solution: "SELECT seller_id, COUNT(*) AS qtd, SUM(total) AS faturamento FROM sales WHERE sale_date >= '2026-04-01' GROUP BY seller_id",
    }],
    'sql-group-by-m3': [{
      dataset: K, difficulty: 'medium',
      prompt: 'A guilda também quer premiar quem gastou muito. Liste customer_id e o total gasto (gasto_total) apenas dos clientes que gastaram mais de 3000 no semestre.',
      expectedColumns: ['customer_id', 'gasto_total'],
      solution: 'SELECT customer_id, SUM(total) AS gasto_total FROM sales GROUP BY customer_id HAVING SUM(total) > 3000',
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'O almoxarife quer reforçar o estoque dos produtos mais procurados. Liste product_id e o total de unidades vendidas (unidades) apenas dos produtos com 25 unidades vendidas ou mais.',
      expectedColumns: ['product_id', 'unidades'],
      solution: 'SELECT product_id, SUM(quantity) AS unidades FROM sales GROUP BY product_id HAVING SUM(quantity) >= 25',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'O prêmio máximo vai para clientes frequentes e de ticket alto. Liste customer_id, a quantidade de compras (compras) e o ticket médio (ticket_medio, arredondado para 2 casas) apenas dos clientes com pelo menos 5 compras e ticket médio acima de 350.',
      expectedColumns: ['customer_id', 'compras', 'ticket_medio'],
      solution: 'SELECT customer_id, COUNT(*) AS compras, ROUND(AVG(total), 2) AS ticket_medio FROM sales GROUP BY customer_id HAVING COUNT(*) >= 5 AND AVG(total) > 350',
    }],

    // ------------------------------------------------------------------ JOIN
    'sql-join-m1': [{
      dataset: K, difficulty: 'medium',
      prompt: 'O tesoureiro quer saber quem fez cada venda. Para cada venda, mostre sale_id, o nome do vendedor (seller_name) e o total.',
      expectedColumns: ['sale_id', 'seller_name', 'total'],
      solution: 'SELECT s.sale_id, se.name AS seller_name, s.total FROM sales s JOIN sellers se ON se.seller_id = s.seller_id',
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'Agora as etiquetas completas: para cada venda, mostre sale_id, o nome do cliente (customer_name) e o nome do produto (product_name).',
      expectedColumns: ['sale_id', 'customer_name', 'product_name'],
      solution: 'SELECT s.sale_id, c.name AS customer_name, p.name AS product_name FROM sales s JOIN customers c ON c.customer_id = s.customer_id JOIN products p ON p.product_id = s.product_id',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'O relatório de abril de 2026 precisa de nomes, não de ids. Para cada venda de abril de 2026, mostre sale_id, sale_date, o nome do vendedor (seller_name) e a cidade da loja (store_city).',
      expectedColumns: ['sale_id', 'sale_date', 'seller_name', 'store_city'],
      solution: "SELECT s.sale_id, s.sale_date, se.name AS seller_name, st.city AS store_city FROM sales s JOIN sellers se ON se.seller_id = s.seller_id JOIN stores st ON st.store_id = s.store_id WHERE s.sale_date >= '2026-04-01' AND s.sale_date < '2026-05-01'",
    }],
    'sql-join-m2': [{
      dataset: K, difficulty: 'medium',
      prompt: 'O conselho quer o faturamento com o nome de cada vendedor. Mostre o nome do vendedor (seller_name) e o faturamento total (faturamento) de cada um.',
      expectedColumns: ['seller_name', 'faturamento'],
      solution: 'SELECT se.name AS seller_name, SUM(s.total) AS faturamento FROM sales s JOIN sellers se ON se.seller_id = s.seller_id GROUP BY se.name',
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'Para planejar o estoque, mostre o nome de cada produto (product_name) e o total de unidades vendidas (unidades).',
      expectedColumns: ['product_name', 'unidades'],
      solution: 'SELECT p.name AS product_name, SUM(s.quantity) AS unidades FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.name',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'O conselho quer cruzar as duas visões. Mostre region, category e o faturamento total (faturamento) de cada combinação de região da loja e categoria do produto que teve vendas.',
      expectedColumns: ['region', 'category', 'faturamento'],
      solution: 'SELECT st.region, p.category, SUM(s.total) AS faturamento FROM sales s JOIN stores st ON st.store_id = s.store_id JOIN products p ON p.product_id = s.product_id GROUP BY st.region, p.category',
    }],
    'sql-join-m3': [{
      dataset: K, difficulty: 'medium',
      prompt: 'O marketing quer a lista completa de clientes com o número de compras de cada um, incluindo quem nunca comprou (com 0). Mostre customer_id, name e a quantidade de compras (compras).',
      expectedColumns: ['customer_id', 'name', 'compras'],
      solution: 'SELECT c.customer_id, c.name, COUNT(s.sale_id) AS compras FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.customer_id, c.name',
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'O setor de qualidade quer revisar as vendas do vendedor Aric (seller_id 1). Para cada venda dele, mostre sale_id, total e o valor reembolsado (refund), que deve ficar vazio (NULL) quando a venda não foi devolvida.',
      expectedColumns: ['sale_id', 'total', 'refund'],
      solution: 'SELECT s.sale_id, s.total, r.refund FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id WHERE s.seller_id = 1',
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Muitos produtos nunca foram devolvidos, e o setor de qualidade quer vê-los também. Para cada produto do catálogo, mostre o nome do produto (product_name) e a quantidade de devoluções (devolucoes), mostrando 0 para os produtos sem devoluções.',
      expectedColumns: ['product_name', 'devolucoes'],
      solution: 'SELECT p.name AS product_name, COUNT(r.return_id) AS devolucoes FROM products p LEFT JOIN sales s ON s.product_id = p.product_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY p.name',
    }],

    // ------------------------------------------------------------ CASE & NULL
    'sql-case-m1': [{
      dataset: K, difficulty: 'medium',
      prompt: "Os clientes de nível ouro ganham uma etiqueta especial. Para cada cliente, mostre name e o status (status): 'VIP' quando o tier for 'ouro' e 'regular' nos outros casos.",
      expectedColumns: ['name', 'status'],
      solution: "SELECT name, CASE WHEN tier = 'ouro' THEN 'VIP' ELSE 'regular' END AS status FROM customers",
    }, {
      dataset: K, difficulty: 'medium',
      prompt: "Para cada venda, mostre sale_id, quantity e o tipo de pedido (tipo): 'unitario' quando a quantidade for 1, 'pequeno' para 2 ou 3 unidades e 'atacado' para 4 ou mais.",
      expectedColumns: ['sale_id', 'quantity', 'tipo'],
      solution: "SELECT sale_id, quantity, CASE WHEN quantity = 1 THEN 'unitario' WHEN quantity <= 3 THEN 'pequeno' ELSE 'atacado' END AS tipo FROM sales",
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'A feira do reino dá desconto por categoria: 10% em Armas, 5% em Poções e nenhum desconto nas demais. Para cada produto, mostre name, category, unit_price e o preço final (preco_final), arredondado para 2 casas decimais.',
      expectedColumns: ['name', 'category', 'unit_price', 'preco_final'],
      solution: "SELECT name, category, unit_price, ROUND(CASE WHEN category = 'Armas' THEN unit_price * 0.90 WHEN category = 'Poções' THEN unit_price * 0.95 ELSE unit_price END, 2) AS preco_final FROM products",
    }],
    'sql-case-m2': [{
      dataset: K, difficulty: 'medium',
      prompt: "O carteiro quer marcar os cadastros a corrigir. Para cada cliente, mostre name, tier e a situação do cadastro (cadastro): 'pendente' quando a cidade estiver vazia e 'ok' quando estiver preenchida.",
      expectedColumns: ['name', 'tier', 'cadastro'],
      solution: "SELECT name, tier, CASE WHEN city IS NULL THEN 'pendente' ELSE 'ok' END AS cadastro FROM customers",
    }, {
      dataset: K, difficulty: 'medium',
      prompt: "O setor de qualidade quer saber de quem é a responsabilidade de cada devolução. Mostre return_id e a responsabilidade (responsabilidade): 'loja' para os motivos Defeito, Produto errado ou Atraso na entrega, 'investigar' quando o motivo estiver vazio e 'cliente' nos demais casos.",
      expectedColumns: ['return_id', 'responsabilidade'],
      solution: "SELECT return_id, CASE WHEN reason IS NULL THEN 'investigar' WHEN reason IN ('Defeito', 'Produto errado', 'Atraso na entrega') THEN 'loja' ELSE 'cliente' END AS responsabilidade FROM returns",
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Algumas devoluções foram reembolsadas só em parte. Para cada devolução, mostre return_id e o percentual reembolsado em relação ao total da venda (pct_reembolso, de 0 a 100, arredondado para 2 casas). Use NULLIF para proteger a divisão contra um total igual a zero.',
      expectedColumns: ['return_id', 'pct_reembolso'],
      solution: 'SELECT r.return_id, ROUND(100.0 * r.refund / NULLIF(s.total, 0), 2) AS pct_reembolso FROM returns r JOIN sales s ON s.sale_id = r.sale_id',
    }],
    'sql-case-m3': [{
      dataset: K, difficulty: 'medium',
      prompt: 'Para cada store_id, mostre o total de vendas (total_vendas) e quantas delas foram de atacado, com 4 unidades ou mais (vendas_atacado).',
      expectedColumns: ['store_id', 'total_vendas', 'vendas_atacado'],
      solution: 'SELECT store_id, COUNT(*) AS total_vendas, SUM(CASE WHEN quantity >= 4 THEN 1 ELSE 0 END) AS vendas_atacado FROM sales GROUP BY store_id',
    }, {
      dataset: K, difficulty: 'medium',
      prompt: 'O conselho quer comparar os trimestres lado a lado. Para cada seller_id, mostre o faturamento de janeiro a março de 2026 (fat_t1) e o de abril a junho de 2026 (fat_t2).',
      expectedColumns: ['seller_id', 'fat_t1', 'fat_t2'],
      solution: "SELECT seller_id, SUM(CASE WHEN sale_date < '2026-04-01' THEN total ELSE 0 END) AS fat_t1, SUM(CASE WHEN sale_date >= '2026-04-01' THEN total ELSE 0 END) AS fat_t2 FROM sales GROUP BY seller_id",
    }, {
      dataset: K, difficulty: 'hard',
      prompt: 'Para cada store_id, mostre o percentual das vendas que foram grandes, com total de 500 ou mais (pct_grandes, de 0 a 100, arredondado para 2 casas), e o faturamento vindo só dessas vendas grandes (fat_grandes).',
      expectedColumns: ['store_id', 'pct_grandes', 'fat_grandes'],
      solution: 'SELECT store_id, ROUND(100.0 * SUM(CASE WHEN total >= 500 THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_grandes, SUM(CASE WHEN total >= 500 THEN total ELSE 0 END) AS fat_grandes FROM sales GROUP BY store_id',
    }],
  },

  exam: {
    'sql-select': [
      { prompt: 'Qual é a ordem correta das cláusulas em uma consulta simples?', options: ['FROM products SELECT name', 'SELECT name FROM products', 'SELECT FROM products name', 'name SELECT FROM products'], correct: 1, skill: 'Sintaxe do SELECT', explanation: 'Primeiro vem SELECT com as colunas, depois FROM com a tabela de origem.' },
      { prompt: 'O que SELECT DISTINCT city, tier FROM customers retorna?', options: ['Cidades distintas e, ao lado, um tier qualquer', 'Cada combinação diferente de cidade e tier, uma única vez', 'Só os tiers distintos', 'Um erro: DISTINCT aceita uma coluna só'], correct: 1, skill: 'DISTINCT com várias colunas', explanation: 'DISTINCT vale para a linha inteira do resultado: remove combinações repetidas de todas as colunas listadas.' },
      { prompt: 'Um relatório mostra a coluna "?column?" no resultado. O que faltou na consulta?', options: ['Um WHERE', 'Um alias (AS) para a coluna calculada', 'Um DISTINCT', 'O nome da tabela'], correct: 1, skill: 'Colunas calculadas e alias', explanation: 'Sem AS, o banco inventa um nome genérico para expressões. Um alias deixa o resultado legível.' },
      { prompt: 'Por que SELECT * é desaconselhado em consultas que vão para relatórios e painéis?', options: ['Porque não funciona no PostgreSQL', 'Porque traz colunas desnecessárias e quebra quando a tabela muda', 'Porque ordena os dados', 'Porque remove duplicatas'], correct: 1, skill: 'Boas práticas', explanation: 'Listar as colunas deixa a consulta mais leve, explícita e estável quando novas colunas surgem na tabela.' },
      { prompt: 'Qual expressão calcula o preço com 15% de desconto, com 2 casas decimais?', options: ['ROUND(unit_price * 0.85, 2)', 'ROUND(unit_price - 15, 2)', 'unit_price * 15%', 'ROUND(unit_price * 1.15, 2)'], correct: 0, skill: 'Expressões aritméticas', explanation: 'Tirar 15% é multiplicar por 0,85; ROUND(x, 2) arredonda para 2 casas decimais.' },
    ],
    'sql-filters': [
      { prompt: 'Qual filtro retorna os produtos que NÃO são das categorias Armas nem Armaduras?', options: ["category NOT IN ('Armas', 'Armaduras')", "category <> 'Armas' OR category <> 'Armaduras'", "category NOT LIKE 'Armas, Armaduras'", "category IN NOT ('Armas', 'Armaduras')"], correct: 0, skill: 'NOT IN', explanation: 'NOT IN exclui todos os valores da lista. A versão com OR é sempre verdadeira, pois todo valor é diferente de pelo menos um dos dois.' },
      { prompt: "Qual filtro encontra clientes cujo nome contém 'ar' em qualquer posição?", options: ["name LIKE 'ar%'", "name LIKE '%ar'", "name LIKE '%ar%'", "name = '%ar%'"], correct: 2, skill: 'LIKE', explanation: "Com % dos dois lados, 'ar' pode aparecer no início, no meio ou no fim. O = não interpreta curingas." },
      { prompt: "Por que WHERE city <> 'Eldoria' não retorna os clientes sem cidade?", options: ['Porque <> não funciona com texto', 'Porque comparar NULL com qualquer valor resulta em desconhecido, e a linha é descartada', 'Porque NULL é igual a Eldoria', 'Porque falta um ORDER BY'], correct: 1, skill: 'NULL em comparações', explanation: "Comparações com NULL não são verdadeiras. Para incluí-los, use city <> 'Eldoria' OR city IS NULL." },
      { prompt: "Para pegar todas as vendas de março, por que muitos preferem sale_date >= '2026-03-01' AND sale_date < '2026-04-01'?", options: ['Porque BETWEEN não existe no PostgreSQL', 'Porque funciona mesmo se a coluna tiver hora, sem perder o último dia', 'Porque é mais curto', 'Porque ordena as datas'], correct: 1, skill: 'Intervalos de datas', explanation: 'Com timestamps, BETWEEN até o dia 31 corta os registros após a meia-noite; o intervalo semiaberto evita isso.' },
      { prompt: 'Em WHERE quantity >= 4 AND store_id = 2, quais vendas passam pelo filtro?', options: ['Vendas da loja 2 ou com 4 unidades ou mais', 'Só as vendas da loja 2 com 4 unidades ou mais', 'Todas as vendas da loja 2', 'Nenhuma: AND não pode juntar colunas diferentes'], correct: 1, skill: 'AND', explanation: 'Com AND, a linha precisa atender às duas condições ao mesmo tempo.' },
    ],
    'sql-order-by': [
      { prompt: 'No PostgreSQL, ao ordenar city em ordem crescente, onde aparecem os clientes com city NULL?', options: ['No início', 'No fim', 'Eles são removidos', 'Em posição aleatória'], correct: 1, skill: 'NULL na ordenação', explanation: 'No PostgreSQL, NULL é tratado como maior que qualquer valor: fica no fim em ASC e no início em DESC. NULLS FIRST/LAST muda isso.' },
      { prompt: 'Como pegar do 4º ao 6º produto mais caro?', options: ['ORDER BY unit_price DESC LIMIT 6', 'ORDER BY unit_price DESC LIMIT 3 OFFSET 3', 'ORDER BY unit_price DESC OFFSET 6', 'ORDER BY unit_price LIMIT 3 OFFSET 3'], correct: 1, skill: 'LIMIT e OFFSET', explanation: 'OFFSET 3 pula os 3 primeiros e LIMIT 3 pega os 3 seguintes, sempre sobre a ordenação decrescente.' },
      { prompt: 'Em uma consulta com WHERE, ORDER BY e LIMIT, qual é a ordem lógica de execução?', options: ['LIMIT, WHERE, ORDER BY', 'ORDER BY, WHERE, LIMIT', 'WHERE, ORDER BY, LIMIT', 'WHERE, LIMIT, ORDER BY'], correct: 2, skill: 'Ordem lógica', explanation: 'Primeiro filtra as linhas, depois ordena o que sobrou e só então corta a quantidade pedida.' },
      { prompt: 'Você pode ordenar o resultado por um alias definido no SELECT, como em ORDER BY preco_com_imposto?', options: ['Sim, o ORDER BY enxerga os aliases do SELECT', 'Não, nunca', 'Só se o alias estiver entre aspas', 'Só com LIMIT'], correct: 0, skill: 'ORDER BY com alias', explanation: 'ORDER BY é avaliado depois do SELECT, por isso pode usar os aliases criados nele (ao contrário do WHERE).' },
      { prompt: 'O ranking das maiores vendas tem duas vendas com o mesmo total na posição 3, e você usa LIMIT 3. O que pode acontecer?', options: ['O banco mostra as duas automaticamente', 'Uma delas fica de fora, e qual delas pode mudar entre execuções', 'A consulta dá erro', 'O LIMIT passa a ser 4'], correct: 1, skill: 'Empates e LIMIT', explanation: 'Sem desempate, a escolha entre linhas empatadas não é garantida. Adicione uma coluna de desempate ou reveja a pergunta.' },
    ],
    'sql-group-by': [
      { prompt: 'Qual é a ordem lógica de execução de WHERE, GROUP BY e HAVING?', options: ['HAVING, WHERE, GROUP BY', 'GROUP BY, WHERE, HAVING', 'WHERE, GROUP BY, HAVING', 'WHERE, HAVING, GROUP BY'], correct: 2, skill: 'Ordem lógica', explanation: 'WHERE filtra as linhas, GROUP BY forma os grupos e HAVING filtra os grupos já agregados.' },
      { prompt: 'Por que WHERE SUM(total) > 1000 dá erro?', options: ['SUM não existe', 'Agregações não podem ser usadas no WHERE; use HAVING', 'Falta ORDER BY', 'O total é texto'], correct: 1, skill: 'WHERE vs HAVING', explanation: 'O WHERE roda antes da agregação, quando SUM ainda não foi calculado. Filtros sobre agregados vão no HAVING.' },
      { prompt: 'SELECT COUNT(*) FROM sales, sem GROUP BY, retorna:', options: ['Uma linha por venda', 'Uma única linha com o total de vendas', 'Um erro', 'Uma linha por loja'], correct: 1, skill: 'Agregação sem GROUP BY', explanation: 'Sem GROUP BY, a tabela inteira vira um único grupo e a agregação devolve uma linha.' },
      { prompt: 'Você agrupa por store_id e seller_id. Quantas linhas o resultado terá?', options: ['Uma por loja', 'Uma por vendedor', 'Uma por combinação de loja e vendedor que existe nos dados', 'Uma por venda'], correct: 2, skill: 'Agrupamento por várias colunas', explanation: 'Cada combinação distinta das colunas do GROUP BY vira um grupo.' },
      { prompt: 'AVG(total) retornou 378.3333333. Como entregar o ticket médio com 2 casas decimais?', options: ['AVG(ROUND(total))', 'ROUND(AVG(total), 2)', 'AVG(total, 2)', 'CAST(AVG(total) AS int)'], correct: 1, skill: 'Arredondamento de agregações', explanation: 'Arredonde o resultado da agregação, não cada valor antes dela, para não acumular erro.' },
    ],
    'sql-join': [
      { prompt: 'Em um INNER JOIN entre sales e products, o que acontece com um produto que nunca foi vendido?', options: ['Aparece com total NULL', 'Não aparece no resultado', 'Aparece com total 0', 'A consulta dá erro'], correct: 1, skill: 'INNER JOIN', explanation: 'INNER JOIN só mantém as linhas que têm correspondência nas duas tabelas.' },
      { prompt: 'Num LEFT JOIN de customers com sales, qual expressão conta as compras mostrando 0 para quem nunca comprou?', options: ['COUNT(*)', 'COUNT(s.sale_id)', 'SUM(s.sale_id)', 'COUNT(c.customer_id)'], correct: 1, skill: 'Contagem após LEFT JOIN', explanation: 'Clientes sem compras aparecem com uma linha de NULLs; COUNT(*) contaria 1, mas COUNT(s.sale_id) ignora o NULL e dá 0.' },
      { prompt: 'Por que usar aliases de tabela, como sales s e products p, em um JOIN?', options: ['Para deixar a consulta mais rápida', 'Para encurtar a escrita e deixar claro de qual tabela vem cada coluna', 'Porque o JOIN exige', 'Para renomear a tabela no banco'], correct: 1, skill: 'Aliases de tabela', explanation: 'Quando as duas tabelas têm colunas com o mesmo nome (como name), o prefixo evita ambiguidade.' },
      { prompt: 'Você juntou 120 vendas com 15 produtos usando CROSS JOIN, sem nenhuma condição. Quantas linhas aparecem?', options: ['120', '15', '135', '1800'], correct: 3, skill: 'Produto cartesiano', explanation: 'Sem condição de junção, cada linha de uma tabela combina com todas da outra: 120 x 15 = 1800.' },
      { prompt: 'Num LEFT JOIN, onde colocar um filtro sobre a tabela da direita para manter as linhas sem correspondência?', options: ['No WHERE', 'Na cláusula ON', 'No ORDER BY', 'No GROUP BY'], correct: 1, skill: 'Filtros no ON', explanation: 'No ON, o filtro só restringe quais linhas da direita casam; as linhas da esquerda continuam todas no resultado.' },
    ],
    'sql-case': [
      { prompt: 'Num CASE sem ELSE, o que acontece com uma linha que não atende a nenhuma condição?', options: ['Recebe o último rótulo', 'Recebe NULL', 'É removida', 'Dá erro'], correct: 1, skill: 'CASE sem ELSE', explanation: 'Sem ELSE, o CASE devolve NULL quando nenhuma condição é verdadeira. Declare um ELSE para não deixar lacunas.' },
      { prompt: 'Qual é o resultado de 100 + NULL no SQL?', options: ['100', '0', 'NULL', 'Erro'], correct: 2, skill: 'Aritmética com NULL', explanation: 'Qualquer operação aritmética com NULL resulta em NULL. Use COALESCE se o vazio deve valer zero.' },
      { prompt: 'Qual é a diferença entre COUNT(*) e COUNT(reason) na tabela returns?', options: ['Nenhuma', 'COUNT(reason) ignora as devoluções sem motivo', 'COUNT(*) ignora NULL', 'COUNT(reason) conta motivos distintos'], correct: 1, skill: 'COUNT e NULL', explanation: 'COUNT(coluna) ignora NULL. COUNT(*) - COUNT(reason) dá exatamente quantas devoluções estão sem motivo.' },
      { prompt: "O que retorna COALESCE(NULL, NULL, 'padrão')?", options: ['NULL', "'padrão'", 'Erro', 'Uma string vazia'], correct: 1, skill: 'COALESCE', explanation: 'COALESCE avalia os argumentos da esquerda para a direita e devolve o primeiro que não for NULL.' },
      { prompt: 'Qual soma retorna o faturamento só das vendas de 500 ou mais, numa agregação por loja?', options: ['SUM(total >= 500)', 'SUM(CASE WHEN total >= 500 THEN total ELSE 0 END)', 'COUNT(CASE WHEN total >= 500 THEN 1 END)', 'MAX(total) WHERE total >= 500'], correct: 1, skill: 'Agregação condicional', explanation: 'O CASE devolve o valor quando a condição vale e 0 caso contrário; somando, só as vendas grandes entram. COUNT contaria vendas, não somaria valores.' },
    ],
  },
}
