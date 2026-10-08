import type { BossDef } from './types.ts'

/**
 * Guardians of the SQL Kingdom added in the full campaign (one per stage).
 * The original three (Merchant, Gatekeeper, Oracle) live in bosses.ts.
 */

export const theArchivist: BossDef = {
  id: 'the-archivist',
  name: 'O Arquivista',
  epithet: 'Guardião dos Registros Adormecidos',
  theme: 'SELECT / colunas calculadas / DISTINCT',
  artKey: 'wraith:sql:SEL',
  dataset: 'kingdom',
  difficulty: 'easy',
  xpReward: 200,
  coinReward: 80,
  description: 'Um espectro feito de fichas antigas. Ele só devolve a memória do reino a quem pede exatamente o que precisa.',
  lore: 'O Arquivista guardou cada registro do reino enquanto todos dormiam. Ele não tolera SELECT * nem colunas sem nome: para ele, uma pergunta mal feita é um insulto aos arquivos.',
  problem: `O Arquivista vai reabrir os arquivos, mas exige provas de que você sabe ler cada tabela.

Ele quer:
• o nome de cada produto (por product_id);
• o preço de cada produto com 10% de desconto da feira de inverno (por product_id);
• a lista das categorias de produtos, sem repetição (uma coluna só);
• a cidade de cada loja (por store_id);
• a loja de cada vendedor (por seller_id).

Envie quantas consultas quiser. Cada informação correta causa dano.`,
  objectives: [
    { id: 'archivist-names', label: 'Nomes do inventário', description: 'Nome de cada produto, por product_id.', damage: 20, mode: 'column', keyColumns: ['product_id'], skill: 'Selecionar colunas', recoveryStage: 'sql-select', solution: 'SELECT product_id, name AS v FROM products', solutionColumn: 'v' },
    { id: 'archivist-discount', label: 'Preço de feira', description: 'Preço com 10% de desconto, por product_id.', damage: 20, mode: 'column', keyColumns: ['product_id'], skill: 'Colunas calculadas', recoveryStage: 'sql-select', solution: 'SELECT product_id, unit_price * 0.9 AS v FROM products', solutionColumn: 'v' },
    { id: 'archivist-categories', label: 'Categorias únicas', description: 'Lista de categorias sem repetição (uma coluna).', damage: 20, mode: 'resultset', skill: 'DISTINCT', recoveryStage: 'sql-select', solution: 'SELECT DISTINCT category FROM products' },
    { id: 'archivist-store-city', label: 'Mapa das lojas', description: 'Cidade de cada loja, por store_id.', damage: 20, mode: 'column', keyColumns: ['store_id'], skill: 'Selecionar colunas', recoveryStage: 'sql-select', solution: 'SELECT store_id, city AS v FROM stores', solutionColumn: 'v' },
    { id: 'archivist-seller-store', label: 'Lotação dos vendedores', description: 'Loja de cada vendedor, por seller_id.', damage: 20, mode: 'column', keyColumns: ['seller_id'], skill: 'Selecionar colunas', recoveryStage: 'sql-select', solution: 'SELECT seller_id, store_id AS v FROM sellers', solutionColumn: 'v' },
  ],
  hints: [
    { title: 'Uma tabela por pergunta', cost: 10, body: 'Cada item do pedido mora em uma tabela só: products, stores ou sellers. Comece descobrindo qual.' },
    { title: 'A chave junto da resposta', cost: 20, body: 'O Arquivista confere a resposta pela chave. Sempre traga o id pedido (product_id, store_id, seller_id) ao lado da informação.' },
    { title: 'Cálculo no SELECT', cost: 30, body: 'Desconto de 10% é multiplicar por 0.9. Expressões no SELECT viram colunas; dê um nome com AS.' },
    { title: 'Solução parcial', cost: 60, body: 'SELECT product_id, name, unit_price * 0.9 AS preco_feira\nFROM products;\n\nAinda faltam as categorias únicas, as cidades das lojas e as lojas dos vendedores.' },
  ],
}

export const valdris: BossDef = {
  id: 'valdris',
  name: 'Valdris',
  epithet: 'O Golem da Peneira',
  theme: 'WHERE / AND / OR / IN / BETWEEN / LIKE / IS NULL',
  artKey: 'golem:sql:WHR',
  dataset: 'kingdom',
  difficulty: 'easy',
  xpReward: 200,
  coinReward: 80,
  description: 'Um golem de pedra que deixa passar só o que é pedido. Um filtro errado e ele esmaga o relatório inteiro.',
  lore: 'Valdris foi construído para guardar o portão das listas. Ele aceita listas perfeitas e devolve, com um rugido, as que têm uma linha a mais ou a menos.',
  problem: `Valdris exige cinco listas exatas. Cada lista deve ter UMA coluna só, com o id pedido.

1. sale_id das vendas da loja 3 com total acima de 500.
2. customer_id dos clientes sem cidade registrada.
3. product_id dos produtos da categoria 'Artefatos' ou com preço unitário abaixo de 30.
4. sale_id das vendas feitas em março de 2026.
5. customer_id dos clientes cujo nome começa com a letra 'M' ou 'O'.

A ordem das linhas não importa, mas nenhuma pode faltar ou sobrar.`,
  objectives: [
    { id: 'valdris-store3', label: 'Grandes vendas da loja 3', description: 'sale_id das vendas da loja 3 com total > 500.', damage: 20, mode: 'resultset', skill: 'AND com comparação', recoveryStage: 'sql-filters', solution: 'SELECT sale_id FROM sales WHERE store_id = 3 AND total > 500' },
    { id: 'valdris-no-city', label: 'Clientes sem cidade', description: 'customer_id com cidade nula.', damage: 20, mode: 'resultset', skill: 'IS NULL', recoveryStage: 'sql-filters', solution: 'SELECT customer_id FROM customers WHERE city IS NULL' },
    { id: 'valdris-artifacts', label: 'Artefatos ou baratos', description: "product_id de 'Artefatos' ou preço < 30.", damage: 20, mode: 'resultset', skill: 'OR', recoveryStage: 'sql-filters', solution: "SELECT product_id FROM products WHERE category = 'Artefatos' OR unit_price < 30" },
    { id: 'valdris-march', label: 'Vendas de março', description: 'sale_id das vendas de março/2026.', damage: 20, mode: 'resultset', skill: 'BETWEEN com datas', recoveryStage: 'sql-filters', solution: "SELECT sale_id FROM sales WHERE sale_date BETWEEN DATE '2026-03-01' AND DATE '2026-03-31'" },
    { id: 'valdris-names', label: 'Nomes em M ou O', description: "customer_id dos nomes iniciados por 'M' ou 'O'.", damage: 20, mode: 'resultset', skill: 'LIKE', recoveryStage: 'sql-filters', solution: "SELECT customer_id FROM customers WHERE name LIKE 'M%' OR name LIKE 'O%'" },
  ],
  hints: [
    { title: 'Só a coluna pedida', cost: 10, body: 'Valdris compara a lista inteira. Se você trouxer colunas extras, a lista já é outra. Selecione apenas o id pedido.' },
    { title: 'O vazio não é igual a nada', cost: 20, body: 'city = NULL nunca é verdadeiro. Para testar ausência de valor existe um operador próprio.' },
    { title: 'Intervalos e padrões', cost: 30, body: "Datas podem ser filtradas com BETWEEN (inclui as pontas). Para 'começa com', LIKE com o curinga % depois da letra." },
    { title: 'Solução parcial', cost: 60, body: "SELECT sale_id FROM sales\nWHERE store_id = 3 AND total > 500;\n\nSELECT customer_id FROM customers\nWHERE city IS NULL;\n\nFaltam os produtos, as vendas de março e os nomes." },
  ],
}

export const theOrderKnight: BossDef = {
  id: 'the-order-knight',
  name: 'Sir Ordem',
  epithet: 'O Cavaleiro das Fileiras',
  theme: 'ORDER BY / LIMIT / top N',
  artKey: 'knight:sql:TOP',
  dataset: 'kingdom',
  difficulty: 'easy',
  xpReward: 210,
  coinReward: 85,
  description: 'Um cavaleiro que só respeita quem sabe quem vem primeiro. Ele testa rankings, não listas.',
  lore: 'Sir Ordem organiza os torneios do reino. Para ele, um ranking sem critério de desempate é uma traição.',
  problem: `Sir Ordem quer cinco rankings. Cada resposta é uma lista de UMA coluna com os ids; a ordem das linhas não importa, mas o conjunto precisa ser exatamente o top pedido.

1. product_id dos 3 produtos mais caros.
2. sale_id das 4 vendas de maior total.
3. seller_id dos 2 vendedores contratados mais recentemente.
4. customer_id dos 3 clientes mais antigos (data de cadastro).
5. sale_id das 5 vendas de menor total feitas em junho de 2026.`,
  objectives: [
    { id: 'knight-expensive', label: 'Os mais caros', description: 'Os 3 produtos de maior preço.', damage: 20, mode: 'resultset', skill: 'ORDER BY DESC + LIMIT', recoveryStage: 'sql-order-by', solution: 'SELECT product_id FROM products ORDER BY unit_price DESC LIMIT 3' },
    { id: 'knight-top-sales', label: 'As maiores vendas', description: 'As 4 vendas de maior total.', damage: 20, mode: 'resultset', skill: 'Top N', recoveryStage: 'sql-order-by', solution: 'SELECT sale_id FROM sales ORDER BY total DESC LIMIT 4' },
    { id: 'knight-newest', label: 'Os novatos', description: 'Os 2 vendedores contratados mais recentemente.', damage: 20, mode: 'resultset', skill: 'Ordenar datas', recoveryStage: 'sql-order-by', solution: 'SELECT seller_id FROM sellers ORDER BY hired_on DESC LIMIT 2' },
    { id: 'knight-veterans', label: 'Os veteranos', description: 'Os 3 clientes cadastrados há mais tempo.', damage: 20, mode: 'resultset', skill: 'Ordenar datas', recoveryStage: 'sql-order-by', solution: 'SELECT customer_id FROM customers ORDER BY joined_on LIMIT 3' },
    { id: 'knight-june-small', label: 'Os menores de junho', description: 'As 5 menores vendas de junho/2026.', damage: 20, mode: 'resultset', skill: 'Filtro + ORDER BY + LIMIT', recoveryStage: 'sql-order-by', solution: "SELECT sale_id FROM sales WHERE sale_date >= DATE '2026-06-01' AND sale_date < DATE '2026-07-01' ORDER BY total LIMIT 5" },
  ],
  hints: [
    { title: 'Primeiro ordene, depois corte', cost: 10, body: 'Top N é sempre: ordenar pelo critério certo e limitar a quantidade de linhas.' },
    { title: 'Maior ou menor?', cost: 20, body: 'ORDER BY é crescente por padrão. "Mais caro" e "mais recente" pedem DESC; "mais antigo" e "menor" usam a ordem padrão.' },
    { title: 'Filtrar antes de ordenar', cost: 30, body: 'No ranking de junho, o WHERE escolhe as vendas do mês e só então ORDER BY e LIMIT entram em ação.' },
    { title: 'Solução parcial', cost: 60, body: 'SELECT product_id FROM products\nORDER BY unit_price DESC\nLIMIT 3;\n\nRepita a ideia para vendas, vendedores, clientes e junho.' },
  ],
}

export const theAlchemist: BossDef = {
  id: 'the-alchemist',
  name: 'A Alquimista',
  epithet: 'Senhora das Lacunas',
  theme: 'CASE WHEN / COALESCE / NULLIF / contagem condicional',
  artKey: 'witch:sql:NUL',
  dataset: 'kingdom',
  difficulty: 'medium',
  xpReward: 240,
  coinReward: 95,
  description: 'Ela transforma dados crus em categorias e faz o vazio explodir nas mãos de quem não o respeita.',
  lore: 'A Alquimista coleciona NULLs como outros colecionam gemas. Cada lacuna esconde uma armadilha: uma média que mente, uma contagem que some, um rótulo que não aparece.',
  problem: `A Alquimista propõe cinco transmutações. Todas devem trazer a chave pedida ao lado do valor.

• Por loja (store_id): quantas vendas foram "grandes" (total de 500 ou mais). Lojas sem venda grande teriam 0.
• Por cliente (customer_id): a cidade do cliente, com 'Não informada' quando estiver vazia.
• Por devolução (return_id): o motivo, com 'Sem motivo' quando estiver vazio.
• Por categoria (category): quantos produtos são "caros" (preço unitário acima de 150).
• Por nível (tier): o percentual de clientes sem cidade registrada (0 a 100).`,
  objectives: [
    { id: 'alchemist-big-sales', label: 'Vendas grandes', description: 'Vendas com total >= 500, por loja.', damage: 20, mode: 'column', keyColumns: ['store_id'], skill: 'Contagem condicional', recoveryStage: 'sql-case', solution: 'SELECT store_id, COUNT(*) FILTER (WHERE total >= 500) AS v FROM sales GROUP BY store_id', solutionColumn: 'v' },
    { id: 'alchemist-city', label: 'Cidades preenchidas', description: "Cidade ou 'Não informada', por cliente.", damage: 20, mode: 'column', keyColumns: ['customer_id'], skill: 'COALESCE', recoveryStage: 'sql-case', solution: "SELECT customer_id, COALESCE(city, 'Não informada') AS v FROM customers", solutionColumn: 'v' },
    { id: 'alchemist-reason', label: 'Motivos das devoluções', description: "Motivo ou 'Sem motivo', por devolução.", damage: 20, mode: 'column', keyColumns: ['return_id'], skill: 'COALESCE', recoveryStage: 'sql-case', solution: "SELECT return_id, COALESCE(reason, 'Sem motivo') AS v FROM returns", solutionColumn: 'v' },
    { id: 'alchemist-expensive', label: 'Produtos caros', description: 'Produtos com preço > 150, por categoria.', damage: 20, mode: 'column', keyColumns: ['category'], skill: 'SUM(CASE WHEN ...)', recoveryStage: 'sql-case', solution: 'SELECT category, SUM(CASE WHEN unit_price > 150 THEN 1 ELSE 0 END) AS v FROM products GROUP BY category', solutionColumn: 'v' },
    { id: 'alchemist-pct-null', label: 'Cadastros incompletos', description: '% de clientes sem cidade, por nível.', damage: 20, mode: 'column', keyColumns: ['tier'], skill: 'Percentual com CASE', recoveryStage: 'sql-case', solution: 'SELECT tier, 100.0 * COUNT(*) FILTER (WHERE city IS NULL) / COUNT(*) AS v FROM customers GROUP BY tier', solutionColumn: 'v' },
  ],
  hints: [
    { title: 'Zero também é resposta', cost: 10, body: 'Se você filtrar com WHERE antes de agrupar, grupos sem nenhuma linha somem. A Alquimista quer ver os zeros.' },
    { title: 'Trocar o vazio', cost: 20, body: 'COALESCE(coluna, valor) devolve o primeiro valor não nulo. É o jeito idiomático de preencher lacunas na saída.' },
    { title: 'Contar com condição', cost: 30, body: 'SUM(CASE WHEN condição THEN 1 ELSE 0 END) ou COUNT(*) FILTER (WHERE condição) contam só parte das linhas, mantendo todos os grupos.' },
    { title: 'Solução parcial', cost: 60, body: "SELECT store_id,\n       SUM(CASE WHEN total >= 500 THEN 1 ELSE 0 END) AS grandes\nFROM sales\nGROUP BY store_id;\n\nPara o percentual: 100.0 * (contagem condicional) / COUNT(*)." },
  ],
}

export const theChronos: BossDef = {
  id: 'the-chronos',
  name: 'Chronos',
  epithet: 'O Dragão do Calendário',
  theme: 'Datas: DATE_TRUNC / EXTRACT / intervalos / períodos',
  artKey: 'dragon:sql:T+',
  dataset: 'kingdom',
  difficulty: 'medium',
  xpReward: 250,
  coinReward: 100,
  description: 'Um dragão que devora quem confunde dia, mês e trimestre. Cada escama é um carimbo de data.',
  lore: 'Chronos dorme sobre o calendário do reino. Quem soma meses errados ou esquece um fim de semana vira cinza antes do próximo trimestre.',
  problem: `Chronos quer a linha do tempo do reino.

• Por mês (mes, no formato 'YYYY-MM'): o faturamento total.
• Por vendedor (seller_id): a data da primeira venda.
• Por vendedor (seller_id): quantos dias se passaram entre a primeira e a última venda.
• Por loja (store_id): quantas vendas aconteceram em fins de semana (sábado ou domingo).
• Por loja (store_id): o faturamento do 2º trimestre de 2026 (abril a junho).`,
  objectives: [
    { id: 'chronos-monthly', label: 'Faturamento mensal', description: "Faturamento por mês ('YYYY-MM').", damage: 20, mode: 'column', keyColumns: ['mes'], skill: 'Agrupar por mês', recoveryStage: 'sql-dates', solution: "SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS v FROM sales GROUP BY 1", solutionColumn: 'v' },
    { id: 'chronos-first-sale', label: 'Primeira venda', description: 'Data da primeira venda, por vendedor.', damage: 20, mode: 'column', keyColumns: ['seller_id'], skill: 'MIN em datas', recoveryStage: 'sql-dates', solution: 'SELECT seller_id, MIN(sale_date) AS v FROM sales GROUP BY seller_id', solutionColumn: 'v' },
    { id: 'chronos-span', label: 'Tempo de atividade', description: 'Dias entre a primeira e a última venda, por vendedor.', damage: 20, mode: 'column', keyColumns: ['seller_id'], skill: 'Diferença entre datas', recoveryStage: 'sql-dates', solution: 'SELECT seller_id, MAX(sale_date) - MIN(sale_date) AS v FROM sales GROUP BY seller_id', solutionColumn: 'v' },
    { id: 'chronos-weekend', label: 'Fins de semana', description: 'Vendas em sábado ou domingo, por loja.', damage: 20, mode: 'column', keyColumns: ['store_id'], skill: 'EXTRACT(DOW ...)', recoveryStage: 'sql-dates', solution: 'SELECT store_id, COUNT(*) FILTER (WHERE EXTRACT(DOW FROM sale_date) IN (0, 6)) AS v FROM sales GROUP BY store_id', solutionColumn: 'v' },
    { id: 'chronos-q2', label: 'Segundo trimestre', description: 'Faturamento de abr-jun/2026, por loja.', damage: 20, mode: 'column', keyColumns: ['store_id'], skill: 'Filtrar períodos', recoveryStage: 'sql-dates', solution: "SELECT store_id, SUM(total) FILTER (WHERE sale_date >= DATE '2026-04-01' AND sale_date < DATE '2026-07-01') AS v FROM sales GROUP BY store_id", solutionColumn: 'v' },
  ],
  hints: [
    { title: 'Texto ou data?', cost: 10, body: "O mês precisa sair exatamente como 'YYYY-MM'. to_char(sale_date, 'YYYY-MM') faz isso; DATE_TRUNC devolve uma data, não um texto." },
    { title: 'Datas também se agregam', cost: 20, body: 'MIN e MAX funcionam em datas. E no Postgres, data menos data já devolve o número de dias.' },
    { title: 'Que dia da semana é?', cost: 30, body: 'EXTRACT(DOW FROM data) devolve 0 para domingo e 6 para sábado.' },
    { title: 'Solução parcial', cost: 60, body: "SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento\nFROM sales\nGROUP BY 1;\n\nSELECT seller_id, MIN(sale_date) AS primeira, MAX(sale_date) - MIN(sale_date) AS dias\nFROM sales GROUP BY seller_id;" },
  ],
}

export const theHydra: BossDef = {
  id: 'the-hydra',
  name: 'A Hidra Aninhada',
  epithet: 'Cada cabeça esconde outra consulta',
  theme: 'Subqueries / IN / EXISTS / correlacionadas',
  artKey: 'serpent:sql:IN',
  dataset: 'kingdom',
  difficulty: 'medium',
  xpReward: 260,
  coinReward: 100,
  description: 'Corte uma cabeça e outra pergunta nasce dentro dela. Só vence quem pensa em camadas.',
  lore: 'A Hidra vive no fundo do poço das consultas. Suas cabeças respondem umas às outras: a média de um grupo, a existência de um registro, a ausência de outro.',
  problem: `A Hidra tem cinco cabeças.

1. Lista (uma coluna, product_id): produtos com preço unitário acima da média de preço de todos os produtos.
2. Lista (uma coluna, customer_id): clientes que nunca compraram nada.
3. Lista (uma coluna, seller_id): vendedores que venderam pelo menos um produto da categoria 'Artefatos'.
4. Por loja (store_id): quantas vendas da loja ficaram acima do ticket médio da PRÓPRIA loja.
5. Por cliente (customer_id): o gasto total, mas só para os clientes cujo gasto total supera a média de gasto entre os clientes que compraram.`,
  objectives: [
    { id: 'hydra-above-avg', label: 'Acima da média', description: 'Produtos com preço acima da média.', damage: 20, mode: 'resultset', skill: 'Subquery escalar', recoveryStage: 'sql-subqueries', solution: 'SELECT product_id FROM products WHERE unit_price > (SELECT AVG(unit_price) FROM products)' },
    { id: 'hydra-never', label: 'Clientes fantasmas', description: 'Clientes sem nenhuma compra.', damage: 20, mode: 'resultset', skill: 'NOT EXISTS / NOT IN', recoveryStage: 'sql-subqueries', solution: 'SELECT customer_id FROM customers c WHERE NOT EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)' },
    { id: 'hydra-artifacts', label: 'Mercadores de artefatos', description: "Vendedores com venda de 'Artefatos'.", damage: 20, mode: 'resultset', skill: 'EXISTS / IN', recoveryStage: 'sql-subqueries', solution: "SELECT seller_id FROM sellers sl WHERE EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.seller_id = sl.seller_id AND p.category = 'Artefatos')" },
    { id: 'hydra-store-avg', label: 'Acima da própria média', description: 'Vendas acima do ticket médio da loja, por loja.', damage: 20, mode: 'column', keyColumns: ['store_id'], skill: 'Subquery correlacionada', recoveryStage: 'sql-subqueries', solution: 'SELECT s.store_id, COUNT(*) AS v FROM sales s WHERE s.total > (SELECT AVG(s2.total) FROM sales s2 WHERE s2.store_id = s.store_id) GROUP BY s.store_id', solutionColumn: 'v' },
    { id: 'hydra-big-spenders', label: 'Os grandes compradores', description: 'Gasto total dos clientes acima da média.', damage: 20, mode: 'column', keyColumns: ['customer_id'], skill: 'Subquery em HAVING', recoveryStage: 'sql-subqueries', solution: 'SELECT customer_id, SUM(total) AS v FROM sales GROUP BY customer_id HAVING SUM(total) > (SELECT AVG(t) FROM (SELECT SUM(total) AS t FROM sales GROUP BY customer_id) x)', solutionColumn: 'v' },
  ],
  hints: [
    { title: 'Pergunta dentro da pergunta', cost: 10, body: 'Sempre que o enunciado diz "acima da média", existe uma consulta menor que calcula essa média primeiro.' },
    { title: 'Existir ou não existir', cost: 20, body: 'EXISTS (SELECT 1 ...) testa se há pelo menos uma linha relacionada. NOT EXISTS encontra quem não tem nenhuma.' },
    { title: 'A média de cada um', cost: 30, body: 'Na cabeça 4, a subquery precisa olhar para a loja da linha de fora (correlacionada). Na cabeça 5, primeiro some por cliente, depois tire a média dessas somas.' },
    { title: 'Solução parcial', cost: 60, body: 'SELECT product_id FROM products\nWHERE unit_price > (SELECT AVG(unit_price) FROM products);\n\nSELECT customer_id FROM customers c\nWHERE NOT EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id);' },
  ],
}

export const theCartographer: BossDef = {
  id: 'the-cartographer',
  name: 'O Cartógrafo',
  epithet: 'Autômato dos Mapas em Camadas',
  theme: 'CTE / WITH / consultas em etapas',
  artKey: 'automaton:sql:WITH',
  dataset: 'kingdom',
  difficulty: 'medium',
  xpReward: 270,
  coinReward: 105,
  description: 'Uma máquina que desenha o reino em camadas. Ela exige que cada etapa do raciocínio tenha nome.',
  lore: 'O Cartógrafo não aceita consultas em um bloco só. Cada mapa dele é feito de camadas nomeadas: primeiro o terreno, depois as estradas, por fim as cidades.',
  problem: `O Cartógrafo quer cinco mapas. Construa cada um em etapas (CTEs ajudam muito).

• Por loja (store_id): a participação da loja no faturamento total do reino, em % (0 a 100).
• Por vendedor (seller_id): a diferença entre o faturamento do vendedor e a média de faturamento dos vendedores da MESMA loja.
• Por categoria (category): o product_id do produto de maior faturamento da categoria.
• Por mês (mes, 'YYYY-MM'): quantos clientes fizeram a PRIMEIRA compra naquele mês.
• Por região (region): o faturamento médio por loja da região.`,
  objectives: [
    { id: 'cartographer-share', label: 'Fatia de cada loja', description: '% do faturamento total, por loja.', damage: 20, mode: 'column', keyColumns: ['store_id'], skill: 'CTE com total geral', recoveryStage: 'sql-cte', solution: 'WITH t AS (SELECT SUM(total) AS g FROM sales) SELECT s.store_id, 100.0 * SUM(s.total) / MAX(t.g) AS v FROM sales s CROSS JOIN t GROUP BY s.store_id', solutionColumn: 'v' },
    { id: 'cartographer-seller-gap', label: 'Acima ou abaixo da loja', description: 'Faturamento do vendedor menos a média da loja.', damage: 20, mode: 'column', keyColumns: ['seller_id'], skill: 'CTE em duas etapas', recoveryStage: 'sql-cte', solution: 'WITH f AS (SELECT store_id, seller_id, SUM(total) AS fat FROM sales GROUP BY 1, 2), m AS (SELECT store_id, AVG(fat) AS media FROM f GROUP BY 1) SELECT f.seller_id, f.fat - m.media AS v FROM f JOIN m USING (store_id)', solutionColumn: 'v' },
    { id: 'cartographer-best-product', label: 'Joia de cada categoria', description: 'Produto de maior faturamento, por categoria.', damage: 20, mode: 'column', keyColumns: ['category'], skill: 'CTE + máximo por grupo', recoveryStage: 'sql-cte', solution: 'WITH f AS (SELECT p.category, p.product_id, SUM(s.total) AS fat FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY 1, 2), m AS (SELECT category, MAX(fat) AS top FROM f GROUP BY 1) SELECT f.category, f.product_id AS v FROM f JOIN m ON m.category = f.category AND m.top = f.fat', solutionColumn: 'v' },
    { id: 'cartographer-cohort', label: 'Novos clientes por mês', description: 'Clientes com primeira compra no mês.', damage: 20, mode: 'column', keyColumns: ['mes'], skill: 'CTE de primeira ocorrência', recoveryStage: 'sql-cte', solution: "WITH p AS (SELECT customer_id, MIN(sale_date) AS d FROM sales GROUP BY 1) SELECT to_char(d, 'YYYY-MM') AS mes, COUNT(*) AS v FROM p GROUP BY 1", solutionColumn: 'v' },
    { id: 'cartographer-region', label: 'Média por região', description: 'Faturamento médio por loja, por região.', damage: 20, mode: 'column', keyColumns: ['region'], skill: 'Agregação em dois níveis', recoveryStage: 'sql-cte', solution: 'WITH f AS (SELECT st.region, s.store_id, SUM(s.total) AS fat FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY 1, 2) SELECT region, AVG(fat) AS v FROM f GROUP BY region', solutionColumn: 'v' },
  ],
  hints: [
    { title: 'Nomeie as etapas', cost: 10, body: 'Escreva primeiro uma CTE que resume (por loja, por vendedor, por cliente) e só depois a consulta final que compara ou divide.' },
    { title: 'Média de somas', cost: 20, body: 'A média por loja da região não é AVG(total) das vendas. Primeiro some por loja, depois tire a média dessas somas.' },
    { title: 'Primeira vez', cost: 30, body: 'Para a primeira compra, MIN(sale_date) por cliente em uma CTE. Depois agrupe essas datas por mês.' },
    { title: 'Solução parcial', cost: 60, body: 'WITH por_loja AS (\n  SELECT store_id, SUM(total) AS fat FROM sales GROUP BY store_id\n)\nSELECT store_id, 100.0 * fat / (SELECT SUM(fat) FROM por_loja) AS pct\nFROM por_loja;' },
  ],
}

export const theCounselor: BossDef = {
  id: 'the-counselor',
  name: 'O Conselheiro',
  epithet: 'A Máscara do Conselho',
  theme: 'SQL de negócio: KPIs, taxas, crescimento',
  artKey: 'mask:sql:KPI',
  dataset: 'kingdom',
  difficulty: 'hard',
  xpReward: 290,
  coinReward: 110,
  description: 'Atrás da máscara, um estrategista que não aceita números sem significado. Ele pergunta o que importa para o negócio.',
  lore: 'O Conselheiro sobreviveu a três reis porque nunca levou ao trono um número que não soubesse explicar. Ele não quer consultas: quer indicadores.',
  problem: `O Conselho quer o painel de indicadores do semestre.

• Por loja (store_id): a taxa de devolução, em % (vendas da loja que tiveram devolução / vendas da loja x 100).
• Por loja (store_id): o faturamento líquido (soma dos totais menos a soma dos reembolsos das devoluções da loja).
• Por nível (tier): o faturamento por cliente comprador (faturamento do nível / clientes do nível que compraram).
• Por categoria (category): o crescimento do 2º trimestre sobre o 1º, em % ((Q2 - Q1) / Q1 x 100).
• Por loja (store_id): o crescimento de junho sobre maio, em %.

Cuidado com JOINs que multiplicam linhas: o Conselheiro confere os totais.`,
  objectives: [
    { id: 'counselor-return-rate', label: 'Taxa de devolução', description: '% de vendas devolvidas, por loja.', damage: 20, mode: 'column', keyColumns: ['store_id'], skill: 'Taxas com LEFT JOIN', recoveryStage: 'sql-business', solution: 'SELECT s.store_id, 100.0 * COUNT(r.return_id) / COUNT(*) AS v FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id', solutionColumn: 'v' },
    { id: 'counselor-net', label: 'Faturamento líquido', description: 'Total menos reembolsos, por loja.', damage: 20, mode: 'column', keyColumns: ['store_id'], skill: 'Receita líquida', recoveryStage: 'sql-business', solution: 'SELECT s.store_id, SUM(s.total) - COALESCE(SUM(r.refund), 0) AS v FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id', solutionColumn: 'v' },
    { id: 'counselor-arpu', label: 'Receita por cliente', description: 'Faturamento / clientes compradores, por nível.', damage: 20, mode: 'column', keyColumns: ['tier'], skill: 'Receita por cliente', recoveryStage: 'sql-business', solution: 'SELECT c.tier, SUM(s.total) / COUNT(DISTINCT s.customer_id) AS v FROM sales s JOIN customers c ON c.customer_id = s.customer_id GROUP BY c.tier', solutionColumn: 'v' },
    { id: 'counselor-qoq', label: 'Crescimento trimestral', description: '% de crescimento Q2 sobre Q1, por categoria.', damage: 20, mode: 'column', keyColumns: ['category'], skill: 'Crescimento entre períodos', recoveryStage: 'sql-business', solution: "WITH q AS (SELECT p.category, SUM(s.total) FILTER (WHERE s.sale_date < DATE '2026-04-01') AS q1, SUM(s.total) FILTER (WHERE s.sale_date >= DATE '2026-04-01') AS q2 FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY 1) SELECT category, 100.0 * (q2 - q1) / q1 AS v FROM q", solutionColumn: 'v' },
    { id: 'counselor-mom', label: 'Junho contra maio', description: '% de crescimento de junho sobre maio, por loja.', damage: 20, mode: 'column', keyColumns: ['store_id'], skill: 'Crescimento mensal', recoveryStage: 'sql-business', solution: "WITH m AS (SELECT store_id, SUM(total) FILTER (WHERE to_char(sale_date, 'YYYY-MM') = '2026-05') AS mai, SUM(total) FILTER (WHERE to_char(sale_date, 'YYYY-MM') = '2026-06') AS jun FROM sales GROUP BY 1) SELECT store_id, 100.0 * (jun - mai) / mai AS v FROM m", solutionColumn: 'v' },
  ],
  hints: [
    { title: 'Defina o indicador antes', cost: 10, body: 'Escreva a fórmula em português antes do SQL: numerador, denominador e o nível (loja, nível, categoria).' },
    { title: 'Preserve todas as vendas', cost: 20, body: 'Para taxas e receita líquida, comece por sales e faça LEFT JOIN com returns. Cada venda tem no máximo uma devolução, então o total não se multiplica.' },
    { title: 'Dois períodos, uma linha', cost: 30, body: 'SUM(...) FILTER (WHERE período) cria uma coluna para cada período na mesma linha. Depois é só aplicar (novo - antigo) / antigo * 100.' },
    { title: 'Solução parcial', cost: 60, body: 'SELECT s.store_id,\n       100.0 * COUNT(r.return_id) / COUNT(*) AS taxa_devolucao,\n       SUM(s.total) - COALESCE(SUM(r.refund), 0) AS liquido\nFROM sales s\nLEFT JOIN returns r ON r.sale_id = s.sale_id\nGROUP BY s.store_id;' },
  ],
}

export const theSovereign: BossDef = {
  id: 'the-sovereign',
  name: 'O Soberano dos Registros',
  epithet: 'Rei Final do SQL Kingdom',
  theme: 'Tudo: agregações, JOINs, CTEs, window functions e negócio',
  artKey: 'dragon:final:SQL',
  dataset: 'kingdom',
  difficulty: 'hard',
  xpReward: 500,
  coinReward: 200,
  description: 'O guardião do trono. Ele reúne o poder de todos os bosses do reino em uma única batalha.',
  lore: 'O Soberano foi o primeiro analista do reino e o último a ver os registros antes do grande apagão. Ele só entrega a coroa a quem consegue responder, sozinho, às perguntas que derrubaram todos os outros.',
  problem: `O Soberano exige o relatório definitivo do reino. Nenhuma dica de técnica: só perguntas de negócio.

• Por loja (store_id): o seller_id do vendedor campeão (maior faturamento na loja).
• Por mês (mes, 'YYYY-MM'): o faturamento acumulado do semestre até aquele mês (inclusive).
• Por cliente (customer_id), entre os que compraram: em quantos meses diferentes o cliente comprou.
• Por produto (product_id): a classe da curva ABC (Pareto) por faturamento. Ordene os produtos do maior para o menor faturamento e calcule o percentual acumulado ANTES de cada produto: classe 'A' se esse acumulado anterior for menor que 80%, 'B' se for menor que 95%, e 'C' nos outros casos.
• Por loja (store_id): o percentual de clientes da loja que compraram nela 2 vezes ou mais (0 a 100).`,
  objectives: [
    { id: 'sovereign-champion', label: 'Campeões das lojas', description: 'Vendedor de maior faturamento, por loja.', damage: 20, mode: 'column', keyColumns: ['store_id'], skill: 'Top 1 por grupo', recoveryStage: 'sql-window-functions', solution: 'WITH f AS (SELECT store_id, seller_id, SUM(total) AS fat FROM sales GROUP BY 1, 2), r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY fat DESC) AS rn FROM f) SELECT store_id, seller_id AS v FROM r WHERE rn = 1', solutionColumn: 'v' },
    { id: 'sovereign-running', label: 'Acumulado do semestre', description: 'Faturamento acumulado, por mês.', damage: 20, mode: 'column', keyColumns: ['mes'], skill: 'Soma acumulada', recoveryStage: 'sql-window-functions', solution: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS fat FROM sales GROUP BY 1) SELECT mes, SUM(fat) OVER (ORDER BY mes) AS v FROM m", solutionColumn: 'v' },
    { id: 'sovereign-active-months', label: 'Fidelidade', description: 'Meses distintos com compra, por cliente.', damage: 20, mode: 'column', keyColumns: ['customer_id'], skill: 'COUNT DISTINCT de períodos', recoveryStage: 'sql-dates', solution: "SELECT customer_id, COUNT(DISTINCT to_char(sale_date, 'YYYY-MM')) AS v FROM sales GROUP BY customer_id", solutionColumn: 'v' },
    { id: 'sovereign-abc', label: 'Curva ABC', description: 'Classe A, B ou C, por produto.', damage: 20, mode: 'column', keyColumns: ['product_id'], skill: 'Pareto com window functions', recoveryStage: 'sql-window-functions', solution: "WITH f AS (SELECT product_id, SUM(total) AS fat FROM sales GROUP BY 1), a AS (SELECT product_id, 100.0 * (SUM(fat) OVER (ORDER BY fat DESC) - fat) / SUM(fat) OVER () AS antes FROM f) SELECT product_id, CASE WHEN antes < 80 THEN 'A' WHEN antes < 95 THEN 'B' ELSE 'C' END AS v FROM a", solutionColumn: 'v' },
    { id: 'sovereign-repeat', label: 'Clientes que voltam', description: '% de clientes com 2+ compras na loja.', damage: 20, mode: 'column', keyColumns: ['store_id'], skill: 'Recompra', recoveryStage: 'sql-business', solution: 'WITH c AS (SELECT store_id, customer_id, COUNT(*) AS n FROM sales GROUP BY 1, 2) SELECT store_id, 100.0 * COUNT(*) FILTER (WHERE n >= 2) / COUNT(*) AS v FROM c GROUP BY store_id', solutionColumn: 'v' },
  ],
  hints: [
    { title: 'Granularidade primeiro', cost: 10, body: 'Para cada item, defina a linha do resultado (loja, mês, cliente, produto) e a tabela intermediária que você precisa antes dela.' },
    { title: 'Janelas sobre agregados', cost: 20, body: 'Acumulados e rankings usam window functions sobre um resultado já agregado: agregue em uma CTE e aplique OVER (...) na consulta de fora.' },
    { title: 'O acumulado anterior', cost: 30, body: 'O acumulado ANTES de um produto é o acumulado até ele menos o próprio faturamento. Divida pelo total geral, SUM(...) OVER ().' },
    { title: 'Solução parcial', cost: 60, body: "WITH m AS (\n  SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS fat\n  FROM sales GROUP BY 1\n)\nSELECT mes, SUM(fat) OVER (ORDER BY mes) AS acumulado\nFROM m;\n\nPara a recompra: conte compras por (loja, cliente) em uma CTE e depois a fração com n >= 2." },
  ],
}
