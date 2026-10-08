import type { CampaignDef, ExamQuestionDef, StageDef } from './types.ts'
import { theGatekeeper, theMerchant, theOracle } from './bosses.ts'
import {
  theAlchemist, theArchivist, theCartographer, theChronos, theCounselor, theHydra, theOrderKnight, theSovereign, valdris,
} from './bosses-sql.ts'

const K = 'kingdom'

/**
 * Builds a stage exam. Options are rotated deterministically per question so
 * the right answer is not always in the same position.
 */
function exam(stage: string, items: Omit<ExamQuestionDef, 'id'>[]): ExamQuestionDef[] {
  return items.map((it, i) => {
    const id = `${stage}-q${i + 1}`
    const shift = [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % it.options.length
    const options = it.options.map((_, k) => it.options[(k + shift) % it.options.length])
    const correct = (it.correct - shift + it.options.length) % it.options.length
    return { ...it, id, options, correct }
  })
}

const select: StageDef = {
  id: 'sql-select',
  name: 'SELECT',
  subtitle: 'O Despertar dos Registros',
  description: 'Aprenda a ler as tabelas do reino: escolher colunas, criar colunas calculadas e dar nomes claros aos resultados.',
  narrative: 'Os registros do reino dormem há séculos. A primeira palavra do idioma antigo é SELECT: com ela, os arquivos voltam a falar.',
  artKey: 'gate',
  published: true,
  xpReward: 80,
  coinReward: 30,
  examPassScore: 4,
  boss: theArchivist,
  missions: [
    {
      id: 'sql-select-m1',
      title: 'O Inventário Perdido',
      briefing: 'O tesoureiro perdeu a lista de mercadorias. Recupere o nome e o preço unitário de todos os produtos do reino.',
      exercises: [{
        id: 'sql-select-m1-e1', dataset: K,
        prompt: 'Liste o nome e o preço unitário de todos os produtos.',
        expectedColumns: ['name', 'unit_price'],
        solution: 'SELECT name, unit_price FROM products',
      }, {
        id: 'sql-select-m1-e2', dataset: K,
        prompt: 'O mestre da guilda também quer a lista de vendedores. Mostre o nome e a data de contratação (hired_on) de todos eles.',
        expectedColumns: ['name', 'hired_on'],
        solution: 'SELECT name, hired_on FROM sellers',
      }],
    },
    {
      id: 'sql-select-m2',
      title: 'Censo das Lojas',
      briefing: 'O conselho quer saber onde estão as lojas do reino.',
      exercises: [{
        id: 'sql-select-m2-e1', dataset: K,
        prompt: 'Mostre o nome, a cidade e a região de cada loja.',
        expectedColumns: ['name', 'city', 'region'],
        solution: 'SELECT name, city, region FROM stores',
      }, {
        id: 'sql-select-m2-e2', dataset: K,
        prompt: 'Quais categorias de produto existem no reino? Mostre cada categoria uma única vez.',
        expectedColumns: ['category'],
        solution: 'SELECT DISTINCT category FROM products',
      }],
    },
    {
      id: 'sql-select-m3',
      title: 'A Taxa do Rei',
      briefing: 'O rei anunciou um imposto de 10% sobre o preço de todos os produtos. Os mercadores precisam saber como ficam os novos preços.',
      exercises: [{
        id: 'sql-select-m3-e1', dataset: K,
        prompt: 'Para cada produto, mostre product_id, name e o preço já com o imposto de 10% (preco_com_imposto).',
        expectedColumns: ['product_id', 'name', 'preco_com_imposto'],
        solution: 'SELECT product_id, name, unit_price * 1.10 AS preco_com_imposto FROM products',
      }, {
        id: 'sql-select-m3-e2', dataset: K, difficulty: 'medium',
        prompt: 'O auditor desconfia dos totais. Para cada venda, mostre sale_id, total e o valor recalculado como quantidade vezes preço unitário (valor_calculado).',
        expectedColumns: ['sale_id', 'total', 'valor_calculado'],
        solution: 'SELECT sale_id, total, quantity * unit_price AS valor_calculado FROM sales',
      }],
    },
  ],
  exam: exam('sql-select', [
    { prompt: 'Um analista precisa apenas do nome e do e-mail dos clientes. Qual é a melhor prática?', options: ['SELECT * FROM clientes', 'SELECT nome, email FROM clientes', 'SELECT clientes FROM nome, email', 'SELECT ALL nome + email'], correct: 1, skill: 'Selecionar colunas', explanation: 'Selecionar só as colunas necessárias deixa a consulta mais clara e mais leve.' },
    { prompt: 'O que faz "unit_price * quantity AS valor"?', options: ['Filtra linhas onde valor existe', 'Cria uma coluna calculada chamada valor', 'Altera a tabela permanentemente', 'Ordena pelo valor'], correct: 1, skill: 'Colunas calculadas e alias', explanation: 'Expressões no SELECT criam colunas no resultado; AS dá um nome a elas.' },
    { prompt: 'Você executou SELECT name FROM products. O que acontece com a tabela products?', options: ['Ela perde as outras colunas', 'Nada: SELECT só lê dados', 'Ela é ordenada por name', 'Ela é copiada'], correct: 1, skill: 'Natureza do SELECT', explanation: 'SELECT é uma operação de leitura e não altera a tabela.' },
    { prompt: 'O gerente pede "a lista de cidades onde temos lojas, sem repetir". Qual recurso resolve?', options: ['SELECT UNIQUE', 'SELECT DISTINCT city FROM stores', 'SELECT city FROM stores LIMIT 1', 'SELECT COUNT(city)'], correct: 1, skill: 'DISTINCT', explanation: 'DISTINCT remove linhas duplicadas do resultado.' },
    { prompt: 'Por que dar alias claros às colunas calculadas é importante em um relatório?', options: ['Deixa a consulta mais rápida', 'Quem lê o resultado entende o que cada número significa', 'É obrigatório no SQL', 'Evita erros de sintaxe em JOINs'], correct: 1, skill: 'Comunicação de resultados', explanation: 'Um bom nome transforma um número em informação de negócio.' },
  ]),
}

const filters: StageDef = {
  id: 'sql-filters',
  name: 'FILTERS',
  subtitle: 'A Peneira de Valdris',
  description: 'Use WHERE, AND, OR, IN, BETWEEN, LIKE e IS NULL para encontrar exatamente o que importa.',
  narrative: 'Os arquivos voltaram a falar, mas falam demais. Nas pontes de Valdris, os guardas ensinam a arte de deixar passar apenas o que interessa.',
  artKey: 'bridge',
  published: true,
  xpReward: 80,
  coinReward: 30,
  examPassScore: 4,
  boss: valdris,
  missions: [
    {
      id: 'sql-filters-m1',
      title: 'Poções ao Alcance',
      briefing: 'O alquimista quer montar um kit barato para aprendizes. Ele só aceita poções que custem menos de 50 moedas.',
      exercises: [{
        id: 'sql-filters-m1-e1', dataset: K,
        prompt: 'Liste name e unit_price dos produtos da categoria Poções com preço unitário abaixo de 50.',
        expectedColumns: ['name', 'unit_price'],
        solution: "SELECT name, unit_price FROM products WHERE category = 'Poções' AND unit_price < 50",
      }, {
        id: 'sql-filters-m1-e2', dataset: K,
        prompt: 'O ferreiro procura equipamento de guerra de preço intermediário. Liste name, category e unit_price dos produtos das categorias Armas ou Armaduras com preço entre 90 e 150 (inclusive).',
        expectedColumns: ['name', 'category', 'unit_price'],
        solution: "SELECT name, category, unit_price FROM products WHERE category IN ('Armas', 'Armaduras') AND unit_price BETWEEN 90 AND 150",
      }],
    },
    {
      id: 'sql-filters-m2',
      title: 'Auditoria de Março',
      briefing: 'O auditor real está investigando a Forja de Valdris (store_id 2) e precisa das vendas de março de 2026.',
      exercises: [{
        id: 'sql-filters-m2-e1', dataset: K,
        prompt: 'Mostre sale_id e total das vendas da loja 2 realizadas em março de 2026.',
        expectedColumns: ['sale_id', 'total'],
        solution: "SELECT sale_id, total FROM sales WHERE store_id = 2 AND sale_date BETWEEN '2026-03-01' AND '2026-03-31'",
      }, {
        id: 'sql-filters-m2-e2', dataset: K, difficulty: 'medium',
        prompt: 'O auditor ampliou a investigação: ele quer as vendas acima de 500 feitas pelos vendedores 1, 5 ou 9. Mostre sale_id, sale_date e total.',
        expectedColumns: ['sale_id', 'sale_date', 'total'],
        solution: 'SELECT sale_id, sale_date, total FROM sales WHERE total > 500 AND seller_id IN (1, 5, 9)',
      }],
    },
    {
      id: 'sql-filters-m3',
      title: 'Cadastros Incompletos',
      briefing: 'Alguns clientes chegaram ao reino sem registrar a cidade. O escriba precisa encontrá-los.',
      difficulty: 'medium',
      exercises: [{
        id: 'sql-filters-m3-e1', dataset: K,
        prompt: 'Liste customer_id e name dos clientes sem cidade registrada.',
        expectedColumns: ['customer_id', 'name'],
        solution: 'SELECT customer_id, name FROM customers WHERE city IS NULL',
      }, {
        id: 'sql-filters-m3-e2', dataset: K,
        prompt: "Uma família antiga do reino tem sobrenomes que começam com V. Liste customer_id e name dos clientes cujo sobrenome (a segunda palavra do nome) começa com 'V'.",
        expectedColumns: ['customer_id', 'name'],
        solution: "SELECT customer_id, name FROM customers WHERE name LIKE '% V%'",
      }],
    },
  ],
  exam: exam('sql-filters', [
    { prompt: 'Qual condição encontra clientes sem cidade cadastrada?', options: ["city = ''", 'city = NULL', 'city IS NULL', 'city <> NULL'], correct: 2, skill: 'NULL', explanation: 'NULL não é igual a nada, nem a si mesmo; use IS NULL.' },
    { prompt: "WHERE category = 'Armas' OR category = 'Armaduras' AND unit_price > 100. O que essa consulta retorna?", options: ['Armas e Armaduras acima de 100', 'Todas as Armas e só as Armaduras acima de 100', 'Só itens acima de 100', 'Nada, a sintaxe é inválida'], correct: 1, skill: 'Precedência de AND/OR', explanation: 'AND é avaliado antes de OR. Use parênteses para deixar a intenção explícita.' },
    { prompt: 'Você precisa das vendas das lojas 1, 3 e 5. Qual forma é mais legível?', options: ['store_id = 1 OR 3 OR 5', 'store_id IN (1, 3, 5)', 'store_id BETWEEN 1 AND 5', 'store_id LIKE (1,3,5)'], correct: 1, skill: 'IN', explanation: 'IN compara contra uma lista de valores de forma clara.' },
    { prompt: "O que sale_date BETWEEN '2026-03-01' AND '2026-03-31' inclui?", options: ['Março sem os dias 1 e 31', 'Março inteiro, incluindo os limites', 'Só o dia 1 e o dia 31', 'Fevereiro e março'], correct: 1, skill: 'BETWEEN', explanation: 'BETWEEN inclui os dois limites (para colunas do tipo date).' },
    { prompt: "O marketing quer clientes cujo nome começa com 'A'. Qual filtro?", options: ["name = 'A%'", "name LIKE 'A%'", "name LIKE '%A'", "name IN ('A')"], correct: 1, skill: 'LIKE', explanation: "% representa qualquer sequência de caracteres; 'A%' significa começa com A." },
  ]),
}

const orderBy: StageDef = {
  id: 'sql-order-by',
  name: 'ORDER BY',
  subtitle: 'A Torre das Prioridades',
  description: 'Ordene resultados, desempate e limite a quantidade de linhas para responder perguntas do tipo "top N".',
  narrative: 'No alto da Torre das Prioridades, o conselho só recebe listas em ordem. Quem entrega um relatório bagunçado é mandado de volta para a base da escada.',
  artKey: 'tower',
  published: true,
  xpReward: 80,
  coinReward: 30,
  examPassScore: 4,
  boss: theOrderKnight,
  missions: [
    {
      id: 'sql-order-by-m1',
      title: 'Vitrine Real',
      briefing: 'A vitrine do palácio exibe apenas os 5 itens mais valiosos do reino, do mais caro para o mais barato.',
      exercises: [{
        id: 'sql-order-by-m1-e1', dataset: K, ordered: true,
        prompt: 'Mostre name e unit_price dos 5 produtos mais caros, do mais caro para o mais barato.',
        expectedColumns: ['name', 'unit_price'],
        solution: 'SELECT name, unit_price FROM products ORDER BY unit_price DESC LIMIT 5',
      }, {
        id: 'sql-order-by-m1-e2', dataset: K, ordered: true,
        prompt: 'O alquimista quer as 3 poções mais baratas do catálogo. Mostre name e unit_price, da mais barata para a mais cara.',
        expectedColumns: ['name', 'unit_price'],
        solution: "SELECT name, unit_price FROM products WHERE category = 'Poções' ORDER BY unit_price LIMIT 3",
      }],
    },
    {
      id: 'sql-order-by-m2',
      title: 'Veteranos da Guilda',
      briefing: 'A guilda vai homenagear seus membros mais antigos. A lista deve começar por quem entrou primeiro.',
      exercises: [{
        id: 'sql-order-by-m2-e1', dataset: K, ordered: true,
        prompt: 'Liste name e hired_on de todos os vendedores, do contratado há mais tempo ao mais recente.',
        expectedColumns: ['name', 'hired_on'],
        solution: 'SELECT name, hired_on FROM sellers ORDER BY hired_on',
      }, {
        id: 'sql-order-by-m2-e2', dataset: K, ordered: true, difficulty: 'medium',
        prompt: 'Liste name, tier e joined_on de todos os clientes, ordenados pelo nível (tier, em ordem alfabética) e, dentro de cada nível, do cadastro mais recente para o mais antigo.',
        expectedColumns: ['name', 'tier', 'joined_on'],
        solution: 'SELECT name, tier, joined_on FROM customers ORDER BY tier, joined_on DESC',
      }],
    },
    {
      id: 'sql-order-by-m3',
      title: 'As Grandes Vendas de Abril',
      briefing: 'O tesoureiro quer premiar as 3 maiores vendas de abril de 2026.',
      difficulty: 'medium',
      exercises: [{
        id: 'sql-order-by-m3-e1', dataset: K, ordered: true,
        prompt: 'Mostre sale_id e total das 3 maiores vendas de abril de 2026, da maior para a menor.',
        expectedColumns: ['sale_id', 'total'],
        solution: "SELECT sale_id, total FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01' ORDER BY total DESC LIMIT 3",
      }, {
        id: 'sql-order-by-m3-e2', dataset: K, ordered: true,
        prompt: 'O cronista quer as 5 primeiras vendas do ano. Mostre sale_id, sale_date e total, em ordem de data e, na mesma data, pelo sale_id.',
        expectedColumns: ['sale_id', 'sale_date', 'total'],
        solution: 'SELECT sale_id, sale_date, total FROM sales ORDER BY sale_date, sale_id LIMIT 5',
      }],
    },
  ],
  exam: exam('sql-order-by', [
    { prompt: 'Qual é a ordem padrão do ORDER BY quando nada é informado?', options: ['Decrescente', 'Crescente', 'Aleatória', 'Ordem de inserção'], correct: 1, skill: 'ASC/DESC', explanation: 'Sem ASC ou DESC, a ordenação é crescente.' },
    { prompt: 'Sem ORDER BY, em que ordem o banco devolve as linhas?', options: ['Pela chave primária, sempre', 'Pela ordem de inserção, sempre', 'Sem garantia de ordem', 'Alfabética'], correct: 2, skill: 'Ordenação garantida', explanation: 'Sem ORDER BY, o banco não garante nenhuma ordem.' },
    { prompt: 'Dois produtos têm o mesmo preço e você quer um top 5 estável. O que fazer?', options: ['Nada', 'Adicionar uma segunda coluna de desempate no ORDER BY', 'Usar DISTINCT', 'Aumentar o LIMIT'], correct: 1, skill: 'Desempate', explanation: 'Uma coluna de desempate (como o id) torna o resultado determinístico.' },
    { prompt: 'O que ORDER BY region, total DESC faz?', options: ['Ordena tudo por total e ignora region', 'Ordena por region crescente e, dentro de cada região, por total decrescente', 'Ordena as duas colunas de forma decrescente', 'Dá erro'], correct: 1, skill: 'Ordenação composta', explanation: 'Cada coluna do ORDER BY tem sua própria direção.' },
    { prompt: 'Para pegar "as 3 maiores vendas", qual combinação é a correta?', options: ['ORDER BY total LIMIT 3', 'ORDER BY total DESC LIMIT 3', 'LIMIT 3 ORDER BY total DESC', 'WHERE total = MAX(total) LIMIT 3'], correct: 1, skill: 'Top N', explanation: 'Ordene de forma decrescente e limite o resultado.' },
  ]),
}

const groupBy: StageDef = {
  id: 'sql-group-by',
  name: 'GROUP BY',
  subtitle: 'O Mercado Ancestral',
  description: 'Resuma milhares de registros em totais, médias e contagens. Domine agregações e HAVING.',
  narrative: 'No coração do reino fica o Mercado Ancestral. Ali, ninguém fala em vendas individuais: fala-se em totais, médias e tendências. E alguém observa tudo de cima.',
  artKey: 'market',
  published: true,
  xpReward: 120,
  coinReward: 40,
  examPassScore: 4,
  boss: theMerchant,
  missions: [
    {
      id: 'sql-group-by-m1',
      title: 'Movimento das Lojas',
      briefing: 'O conselho quer saber quantas vendas cada loja realizou no semestre.',
      exercises: [{
        id: 'sql-group-by-m1-e1', dataset: K,
        prompt: 'Para cada store_id, mostre a quantidade de vendas (qtd_vendas).',
        expectedColumns: ['store_id', 'qtd_vendas'],
        solution: 'SELECT store_id, COUNT(*) AS qtd_vendas FROM sales GROUP BY store_id',
      }, {
        id: 'sql-group-by-m1-e2', dataset: K,
        prompt: 'O catálogo precisa de um resumo: para cada categoria, mostre quantos produtos existem (qtd_produtos) e o preço médio (preco_medio).',
        expectedColumns: ['category', 'qtd_produtos', 'preco_medio'],
        solution: 'SELECT category, COUNT(*) AS qtd_produtos, AVG(unit_price) AS preco_medio FROM products GROUP BY category',
      }],
    },
    {
      id: 'sql-group-by-m2',
      title: 'O Mural dos Vendedores',
      briefing: 'Cada vendedor quer ver no mural quantas vendas fez e qual foi a sua maior venda.',
      exercises: [{
        id: 'sql-group-by-m2-e1', dataset: K,
        prompt: 'Para cada seller_id, mostre a quantidade de vendas (qtd) e o valor da maior venda (maior_venda).',
        expectedColumns: ['seller_id', 'qtd', 'maior_venda'],
        solution: 'SELECT seller_id, COUNT(*) AS qtd, MAX(total) AS maior_venda FROM sales GROUP BY seller_id',
      }, {
        id: 'sql-group-by-m2-e2', dataset: K,
        prompt: 'Cada loja quer conhecer seus extremos. Para cada store_id, mostre a menor venda (menor) e a maior venda (maior) em valor total.',
        expectedColumns: ['store_id', 'menor', 'maior'],
        solution: 'SELECT store_id, MIN(total) AS menor, MAX(total) AS maior FROM sales GROUP BY store_id',
      }],
    },
    {
      id: 'sql-group-by-m3',
      title: 'Clientes Fiéis',
      briefing: 'A guilda quer premiar clientes que compraram pelo menos 8 vezes no semestre.',
      difficulty: 'medium',
      exercises: [{
        id: 'sql-group-by-m3-e1', dataset: K, difficulty: 'medium',
        prompt: 'Liste customer_id e a quantidade de compras (compras) apenas dos clientes com 8 compras ou mais.',
        expectedColumns: ['customer_id', 'compras'],
        solution: 'SELECT customer_id, COUNT(*) AS compras FROM sales GROUP BY customer_id HAVING COUNT(*) >= 8',
      }, {
        id: 'sql-group-by-m3-e2', dataset: K, difficulty: 'medium',
        prompt: 'A guilda vai dar bônus aos vendedores que faturaram mais de 3500 no semestre. Liste seller_id e o faturamento (faturamento) apenas desses vendedores.',
        expectedColumns: ['seller_id', 'faturamento'],
        solution: 'SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id HAVING SUM(total) > 3500',
      }],
    },
  ],
  exam: exam('sql-group-by', [
    { prompt: 'Qual é a diferença entre WHERE e HAVING?', options: ['Nenhuma', 'WHERE filtra linhas antes de agrupar; HAVING filtra grupos depois de agregar', 'HAVING é mais rápido', 'WHERE só funciona com números'], correct: 1, skill: 'WHERE vs HAVING', explanation: 'WHERE atua nas linhas; HAVING atua no resultado das agregações.' },
    { prompt: 'SELECT store_id, seller_id, SUM(total) FROM sales GROUP BY store_id. O que acontece no PostgreSQL?', options: ['Funciona e escolhe um seller_id qualquer', 'Erro: seller_id precisa estar no GROUP BY ou em uma agregação', 'Soma por vendedor', 'Ignora seller_id'], correct: 1, skill: 'Regras do GROUP BY', explanation: 'Toda coluna não agregada precisa estar no GROUP BY.' },
    { prompt: 'COUNT(*) e COUNT(customer_id) podem dar resultados diferentes quando:', options: ['A tabela está ordenada', 'customer_id tem valores NULL', 'Há duplicatas', 'Nunca'], correct: 1, skill: 'COUNT e NULL', explanation: 'COUNT(coluna) ignora NULL; COUNT(*) conta todas as linhas.' },
    { prompt: 'O gerente quer saber quantos clientes diferentes compraram em cada loja. Qual expressão?', options: ['COUNT(customer_id)', 'COUNT(DISTINCT customer_id)', 'SUM(customer_id)', 'MAX(customer_id)'], correct: 1, skill: 'COUNT DISTINCT', explanation: 'Clientes que compraram várias vezes só devem contar uma vez.' },
    { prompt: 'Ticket médio é melhor definido como:', options: ['MAX(total)', 'faturamento total / número de vendas', 'SUM(quantity)', 'faturamento / número de produtos'], correct: 1, skill: 'Métricas de negócio', explanation: 'Ticket médio é o valor médio por venda: AVG(total) ou SUM(total)/COUNT(*).' },
  ]),
}

const join: StageDef = {
  id: 'sql-join',
  name: 'JOIN',
  subtitle: 'A Ponte dos Arquivos',
  description: 'Conecte tabelas com INNER, LEFT e anti-joins para reconstruir relações entre entidades.',
  narrative: 'Os arquivos do reino foram partidos em salas diferentes. Só quem domina a arte de ligar registros consegue atravessar a Ponte dos Arquivos.',
  artKey: 'library',
  published: true,
  xpReward: 120,
  coinReward: 40,
  examPassScore: 4,
  boss: theGatekeeper,
  missions: [
    {
      id: 'sql-join-m1',
      title: 'Etiquetas Perdidas',
      briefing: 'As vendas só guardam o id do produto. O tesoureiro precisa ver o nome do que foi vendido.',
      exercises: [{
        id: 'sql-join-m1-e1', dataset: K,
        prompt: 'Para cada venda, mostre sale_id e o nome do produto vendido (product_name).',
        expectedColumns: ['sale_id', 'product_name'],
        solution: 'SELECT s.sale_id, p.name AS product_name FROM sales s JOIN products p ON p.product_id = s.product_id',
      }, {
        id: 'sql-join-m1-e2', dataset: K,
        prompt: 'O mural da guilda precisa mostrar onde cada um trabalha. Para cada vendedor, mostre o nome do vendedor (seller_name) e o nome da loja (store_name).',
        expectedColumns: ['seller_name', 'store_name'],
        solution: 'SELECT se.name AS seller_name, st.name AS store_name FROM sellers se JOIN stores st ON st.store_id = se.store_id',
      }],
    },
    {
      id: 'sql-join-m2',
      title: 'Faturamento por Categoria',
      briefing: 'O conselho vai decidir em qual categoria de mercadoria investir e quer o faturamento de cada uma.',
      exercises: [{
        id: 'sql-join-m2-e1', dataset: K,
        prompt: 'Mostre category e o faturamento total (faturamento) de cada categoria de produto.',
        expectedColumns: ['category', 'faturamento'],
        solution: 'SELECT p.category, SUM(s.total) AS faturamento FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category',
      }, {
        id: 'sql-join-m2-e2', dataset: K,
        prompt: 'O conselho também quer o faturamento por região do reino. Mostre region e o faturamento total (faturamento) das lojas de cada região.',
        expectedColumns: ['region', 'faturamento'],
        solution: 'SELECT st.region, SUM(s.total) AS faturamento FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region',
      }],
    },
    {
      id: 'sql-join-m3',
      title: 'Os Esquecidos',
      briefing: 'Alguns clientes se cadastraram e nunca compraram nada. O marketing quer reconquistá-los.',
      difficulty: 'medium',
      exercises: [{
        id: 'sql-join-m3-e1', dataset: K, difficulty: 'medium',
        prompt: 'Liste customer_id e name dos clientes que nunca fizeram uma compra.',
        expectedColumns: ['customer_id', 'name'],
        solution: 'SELECT c.customer_id, c.name FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id WHERE s.sale_id IS NULL',
      }, {
        id: 'sql-join-m3-e2', dataset: K, difficulty: 'medium',
        prompt: 'O setor de qualidade quer o detalhe das devoluções. Para cada devolução, mostre return_id, o nome do produto devolvido (product_name) e o nome do cliente (customer_name).',
        expectedColumns: ['return_id', 'product_name', 'customer_name'],
        solution: 'SELECT r.return_id, p.name AS product_name, c.name AS customer_name FROM returns r JOIN sales s ON s.sale_id = r.sale_id JOIN products p ON p.product_id = s.product_id JOIN customers c ON c.customer_id = s.customer_id',
      }],
    },
  ],
  exam: exam('sql-join', [
    { prompt: 'Você quer todos os clientes, inclusive quem nunca comprou. Qual JOIN usar a partir de customers?', options: ['INNER JOIN sales', 'LEFT JOIN sales', 'CROSS JOIN sales', 'RIGHT JOIN products'], correct: 1, skill: 'LEFT JOIN', explanation: 'LEFT JOIN preserva todas as linhas da tabela da esquerda.' },
    { prompt: 'Um LEFT JOIN seguido de WHERE s.total > 100 pode virar, na prática:', options: ['Um CROSS JOIN', 'Um INNER JOIN, pois descarta as linhas com NULL', 'Um FULL JOIN', 'Nada muda'], correct: 1, skill: 'Filtros após LEFT JOIN', explanation: 'Filtrar a tabela da direita no WHERE remove as linhas sem correspondência.' },
    { prompt: 'Ao juntar customers com sales e somar quantity de outra tabela também ligada ao cliente, os totais ficaram inflados. Causa provável?', options: ['Erro do banco', 'Multiplicação de linhas (fan-out) entre relações 1:N', 'Falta de ORDER BY', 'Tipo de dado errado'], correct: 1, skill: 'Fan-out', explanation: 'Duas relações 1:N juntas multiplicam linhas. Agregue antes de juntar.' },
    { prompt: 'Como encontrar pedidos cujo cliente não existe no cadastro?', options: ['INNER JOIN e WHERE id IS NOT NULL', 'LEFT JOIN customers e WHERE customer_id IS NULL', 'GROUP BY customer_id', 'ORDER BY customer_id'], correct: 1, skill: 'Anti-join', explanation: 'Um LEFT JOIN seguido de IS NULL encontra linhas sem correspondência (ou use NOT EXISTS).' },
    { prompt: 'Qual é o papel da cláusula ON em um JOIN?', options: ['Ordenar o resultado', 'Definir a condição que relaciona as linhas das duas tabelas', 'Filtrar grupos', 'Renomear tabelas'], correct: 1, skill: 'Condição de junção', explanation: 'ON descreve como uma linha de uma tabela se relaciona com a outra.' },
  ]),
}

const caseNull: StageDef = {
  id: 'sql-case',
  name: 'CASE & NULL',
  subtitle: 'O Laboratório do Alquimista',
  description: 'Crie categorias com CASE WHEN, trate lacunas com COALESCE e NULLIF e faça contagens condicionais.',
  narrative: 'No laboratório do alquimista, nenhum dado sai do jeito que entrou. Valores ganham rótulos, lacunas ganham significado, e quem não respeita o vazio vê suas fórmulas explodirem.',
  artKey: 'alchemy',
  published: true,
  xpReward: 110,
  coinReward: 40,
  examPassScore: 4,
  boss: theAlchemist,
  missions: [
    {
      id: 'sql-case-m1',
      title: 'Rótulos de Preço',
      briefing: 'O vendedor de pergaminhos quer etiquetas simples nas prateleiras: barato, médio ou caro.',
      exercises: [{
        id: 'sql-case-m1-e1', dataset: K,
        prompt: "Para cada produto, mostre name e a faixa de preço (faixa): 'barato' até 50 (inclusive), 'medio' acima de 50 até 150 (inclusive) e 'caro' acima de 150.",
        expectedColumns: ['name', 'faixa'],
        solution: "SELECT name, CASE WHEN unit_price <= 50 THEN 'barato' WHEN unit_price <= 150 THEN 'medio' ELSE 'caro' END AS faixa FROM products",
      }, {
        id: 'sql-case-m1-e2', dataset: K,
        prompt: "Para cada venda, mostre sale_id e o porte da venda (porte): 'grande' quando o total for de 500 ou mais e 'pequena' nos outros casos.",
        expectedColumns: ['sale_id', 'porte'],
        solution: "SELECT sale_id, CASE WHEN total >= 500 THEN 'grande' ELSE 'pequena' END AS porte FROM sales",
      }],
    },
    {
      id: 'sql-case-m2',
      title: 'Cidades Desconhecidas',
      briefing: 'O carteiro real não aceita cartas sem destino. Os cadastros sem cidade precisam aparecer de forma explícita.',
      exercises: [{
        id: 'sql-case-m2-e1', dataset: K,
        prompt: "Liste name e a cidade de cada cliente (cidade). Quando a cidade não estiver registrada, mostre 'Não informada'.",
        expectedColumns: ['name', 'cidade'],
        solution: "SELECT name, COALESCE(city, 'Não informada') AS cidade FROM customers",
      }, {
        id: 'sql-case-m2-e2', dataset: K,
        prompt: "Para cada devolução, mostre return_id e o motivo (motivo). Quando o motivo estiver vazio, mostre 'Sem motivo'.",
        expectedColumns: ['return_id', 'motivo'],
        solution: "SELECT return_id, COALESCE(reason, 'Sem motivo') AS motivo FROM returns",
      }],
    },
    {
      id: 'sql-case-m3',
      title: 'Contagens Condicionais',
      briefing: 'O conselho quer comparar grupos lado a lado, numa linha só por loja.',
      difficulty: 'medium',
      exercises: [{
        id: 'sql-case-m3-e1', dataset: K, difficulty: 'medium',
        prompt: 'Para cada store_id, mostre quantas vendas foram grandes, com total de 500 ou mais (vendas_grandes), e quantas foram menores que 500 (vendas_pequenas).',
        expectedColumns: ['store_id', 'vendas_grandes', 'vendas_pequenas'],
        solution: 'SELECT store_id, SUM(CASE WHEN total >= 500 THEN 1 ELSE 0 END) AS vendas_grandes, SUM(CASE WHEN total < 500 THEN 1 ELSE 0 END) AS vendas_pequenas FROM sales GROUP BY store_id',
      }, {
        id: 'sql-case-m3-e2', dataset: K, difficulty: 'medium',
        prompt: 'Para cada nível de cliente (tier), mostre o percentual de clientes sem cidade registrada (pct_sem_cidade, de 0 a 100).',
        expectedColumns: ['tier', 'pct_sem_cidade'],
        solution: 'SELECT tier, 100.0 * SUM(CASE WHEN city IS NULL THEN 1 ELSE 0 END) / COUNT(*) AS pct_sem_cidade FROM customers GROUP BY tier',
      }],
    },
  ],
  exam: exam('sql-case', [
    { prompt: 'Um CASE WHEN tem as condições "total > 100" e depois "total > 500". O que acontece com uma venda de 800?', options: ['Cai nas duas condições', "Recebe o rótulo da primeira condição verdadeira (total > 100)", 'Recebe o rótulo da segunda', 'Dá erro'], correct: 1, skill: 'Ordem do CASE', explanation: 'O CASE para na primeira condição verdadeira. Por isso, ordene da condição mais restrita para a mais ampla.' },
    { prompt: 'O que COALESCE(city, \'Não informada\') faz?', options: ['Apaga as cidades vazias', 'Retorna city quando ela existe; senão, o texto', 'Conta as cidades', 'Converte city em número'], correct: 1, skill: 'COALESCE', explanation: 'COALESCE retorna o primeiro valor não nulo da lista.' },
    { prompt: 'Uma divisão "vendas / dias" quebra quando dias = 0. Qual recurso evita o erro?', options: ['vendas / NULLIF(dias, 0)', 'vendas / COALESCE(dias, 0)', 'vendas / dias + 0', 'CASE dias'], correct: 0, skill: 'NULLIF', explanation: 'NULLIF(dias, 0) vira NULL quando dias é 0, e dividir por NULL resulta em NULL em vez de erro.' },
    { prompt: 'Qual é o resultado de AVG(desconto) quando parte das linhas tem desconto NULL?', options: ['NULL', 'A média só das linhas com desconto preenchido', 'A média tratando NULL como 0', 'Erro'], correct: 1, skill: 'Agregações e NULL', explanation: 'Funções de agregação ignoram NULL. Se o vazio significa zero, use COALESCE antes de agregar.' },
    { prompt: 'Para contar, numa só linha por loja, vendas grandes e pequenas, qual abordagem é a mais direta?', options: ['Duas consultas e copiar os números', 'SUM(CASE WHEN ... THEN 1 ELSE 0 END) para cada grupo', 'ORDER BY total', 'DISTINCT store_id'], correct: 1, skill: 'Agregação condicional', explanation: 'A agregação condicional cria várias métricas na mesma linha. No PostgreSQL, COUNT(*) FILTER (WHERE ...) faz o mesmo.' },
  ]),
}

const dates: StageDef = {
  id: 'sql-dates',
  name: 'DATAS',
  subtitle: 'O Relógio de Chronos',
  description: 'Extraia partes de datas, calcule intervalos e agrupe por mês, trimestre e dia da semana.',
  narrative: 'No alto da torre, o relógio de areia de Chronos marca o tempo de todos os registros. Quem não entende o tempo não entende o negócio.',
  artKey: 'hourglass',
  published: true,
  xpReward: 110,
  coinReward: 40,
  examPassScore: 4,
  boss: theChronos,
  missions: [
    {
      id: 'sql-dates-m1',
      title: 'O Calendário das Vendas',
      briefing: 'O cronista quer enxergar o ano em partes: meses e dias da semana.',
      exercises: [{
        id: 'sql-dates-m1-e1', dataset: K,
        prompt: 'Para cada venda, mostre sale_id e o número do mês em que ela aconteceu (mes, de 1 a 12).',
        expectedColumns: ['sale_id', 'mes'],
        solution: 'SELECT sale_id, EXTRACT(MONTH FROM sale_date) AS mes FROM sales',
      }, {
        id: 'sql-dates-m1-e2', dataset: K, difficulty: 'medium',
        prompt: 'Quantas vendas aconteceram em cada dia da semana? Mostre o dia da semana como número (dia_semana, 0 = domingo e 6 = sábado) e a quantidade (qtd).',
        expectedColumns: ['dia_semana', 'qtd'],
        solution: 'SELECT EXTRACT(DOW FROM sale_date) AS dia_semana, COUNT(*) AS qtd FROM sales GROUP BY 1',
      }],
    },
    {
      id: 'sql-dates-m2',
      title: 'Tempo de Casa',
      briefing: 'A guilda quer medir experiência e agilidade em dias.',
      exercises: [{
        id: 'sql-dates-m2-e1', dataset: K,
        prompt: 'Para cada vendedor, mostre name e quantos dias de casa ele tinha em 30/06/2026 (dias_de_casa).',
        expectedColumns: ['name', 'dias_de_casa'],
        solution: "SELECT name, DATE '2026-06-30' - hired_on AS dias_de_casa FROM sellers",
      }, {
        id: 'sql-dates-m2-e2', dataset: K, difficulty: 'medium',
        prompt: 'Para cada devolução, mostre return_id e quantos dias se passaram entre a venda e a devolução (dias).',
        expectedColumns: ['return_id', 'dias'],
        solution: 'SELECT r.return_id, r.returned_on - s.sale_date AS dias FROM returns r JOIN sales s ON s.sale_id = r.sale_id',
      }],
    },
    {
      id: 'sql-dates-m3',
      title: 'Fechamentos',
      briefing: 'O tesoureiro fecha as contas por trimestre e por mês.',
      difficulty: 'medium',
      exercises: [{
        id: 'sql-dates-m3-e1', dataset: K, difficulty: 'medium',
        prompt: 'Mostre o trimestre do ano (trimestre, 1 a 4) e o faturamento de cada trimestre (faturamento).',
        expectedColumns: ['trimestre', 'faturamento'],
        solution: 'SELECT EXTRACT(QUARTER FROM sale_date) AS trimestre, SUM(total) AS faturamento FROM sales GROUP BY 1',
      }, {
        id: 'sql-dates-m3-e2', dataset: K, difficulty: 'medium',
        prompt: 'Para cada mês, mostre o primeiro dia do mês como data (mes, por exemplo 2026-01-01) e quantos clientes diferentes compraram nele (clientes).',
        expectedColumns: ['mes', 'clientes'],
        solution: "SELECT date_trunc('month', sale_date)::date AS mes, COUNT(DISTINCT customer_id) AS clientes FROM sales GROUP BY 1",
      }],
    },
  ],
  exam: exam('sql-dates', [
    { prompt: "Qual expressão retorna o número do mês de sale_date?", options: ['MONTH = sale_date', 'EXTRACT(MONTH FROM sale_date)', "sale_date LIKE '%-MM-%'", 'COUNT(sale_date)'], correct: 1, skill: 'EXTRACT', explanation: 'EXTRACT(campo FROM data) devolve partes da data: YEAR, MONTH, DAY, DOW, QUARTER...' },
    { prompt: "No PostgreSQL, quanto vale DATE '2026-03-10' - DATE '2026-03-01'?", options: ['9 (dias)', "'9 days' em texto", '0', 'Erro'], correct: 0, skill: 'Diferença entre datas', explanation: 'Subtrair duas datas do tipo date retorna um inteiro de dias.' },
    { prompt: "Para agrupar vendas por mês mantendo o tipo data, qual é a melhor opção?", options: ["date_trunc('month', sale_date)", 'EXTRACT(DAY FROM sale_date)', 'sale_date + 30', 'ORDER BY sale_date'], correct: 0, skill: 'date_trunc', explanation: "date_trunc('month', ...) leva cada data ao primeiro dia do mês, ótimo para agrupar e ordenar." },
    { prompt: "Um filtro sale_date BETWEEN '2026-01-01' AND '2026-01-31' funciona bem em uma coluna date. E se a coluna fosse timestamp?", options: ['Funcionaria igual', "Perderia vendas do dia 31 depois da meia-noite: prefira >= '2026-01-01' AND < '2026-02-01'", 'Incluiria fevereiro', 'Daria erro'], correct: 1, skill: 'Intervalos de datas', explanation: 'Com timestamp, o limite superior BETWEEN é 31/01 00:00. Intervalos semiabertos (>= início e < fim) são mais seguros.' },
    { prompt: 'EXTRACT(DOW FROM data) retorna 0 para qual dia?', options: ['Segunda-feira', 'Domingo', 'Sábado', 'O primeiro dia do mês'], correct: 1, skill: 'Dia da semana', explanation: 'No PostgreSQL, DOW vai de 0 (domingo) a 6 (sábado).' },
  ]),
}

const subqueries: StageDef = {
  id: 'sql-subqueries',
  name: 'SUBQUERIES',
  subtitle: 'As Cavernas Aninhadas',
  description: 'Use consultas dentro de consultas: comparações com médias, filtros com IN/EXISTS e subqueries correlacionadas.',
  narrative: 'Sob o castelo existem cavernas dentro de cavernas. Cada resposta esconde outra pergunta, e só quem pensa em camadas encontra a saída.',
  artKey: 'cave',
  published: true,
  xpReward: 100,
  coinReward: 35,
  examPassScore: 4,
  boss: theHydra,
  missions: [
    {
      id: 'sql-subqueries-m1',
      title: 'Acima da Média',
      briefing: 'O conselho quer revisar os produtos mais caros que a média do catálogo.',
      exercises: [{
        id: 'sql-subqueries-m1-e1', dataset: K,
        prompt: 'Liste name e unit_price dos produtos com preço acima da média de preço de todos os produtos.',
        expectedColumns: ['name', 'unit_price'],
        solution: 'SELECT name, unit_price FROM products WHERE unit_price > (SELECT AVG(unit_price) FROM products)',
      }, {
        id: 'sql-subqueries-m1-e2', dataset: K,
        prompt: 'Qual foi a maior venda do semestre? Liste sale_id e total de todas as vendas cujo total é igual ao maior total registrado.',
        expectedColumns: ['sale_id', 'total'],
        solution: 'SELECT sale_id, total FROM sales WHERE total = (SELECT MAX(total) FROM sales)',
      }],
    },
    {
      id: 'sql-subqueries-m2',
      title: 'Destaques Locais',
      briefing: 'Cada loja tem sua realidade. O gerente quer as vendas que superaram a média da própria loja.',
      difficulty: 'hard',
      exercises: [{
        id: 'sql-subqueries-m2-e1', dataset: K, difficulty: 'hard',
        prompt: 'Liste o sale_id das vendas cujo total é maior que a média de total da própria loja.',
        expectedColumns: ['sale_id'],
        solution: 'SELECT s.sale_id FROM sales s WHERE s.total > (SELECT AVG(s2.total) FROM sales s2 WHERE s2.store_id = s.store_id)',
      }, {
        id: 'sql-subqueries-m2-e2', dataset: K, difficulty: 'medium',
        prompt: 'O tesoureiro quer saber quais produtos nunca foram comprados por clientes de nível ouro. Mostre o name desses produtos.',
        expectedColumns: ['name'],
        solution: "SELECT p.name FROM products p WHERE NOT EXISTS (SELECT 1 FROM sales s JOIN customers c ON c.customer_id = s.customer_id WHERE s.product_id = p.product_id AND c.tier = 'ouro')",
      }],
    },
    {
      id: 'sql-subqueries-m3',
      title: 'Colecionadores de Artefatos',
      briefing: 'Artefatos são raros. O antiquário quer conhecer quem já comprou pelo menos um.',
      exercises: [{
        id: 'sql-subqueries-m3-e1', dataset: K,
        prompt: "Liste customer_id e name dos clientes que compraram pelo menos um produto da categoria Artefatos (cada cliente uma vez).",
        expectedColumns: ['customer_id', 'name'],
        solution: "SELECT customer_id, name FROM customers WHERE customer_id IN (SELECT s.customer_id FROM sales s JOIN products p ON p.product_id = s.product_id WHERE p.category = 'Artefatos')",
      }, {
        id: 'sql-subqueries-m3-e2', dataset: K,
        prompt: 'E entre os vendedores, quem já vendeu algum Artefato? Liste seller_id e name desses vendedores, cada um uma vez.',
        expectedColumns: ['seller_id', 'name'],
        solution: "SELECT seller_id, name FROM sellers se WHERE EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.seller_id = se.seller_id AND p.category = 'Artefatos')",
      }],
    },
  ],
  exam: exam('sql-subqueries', [
    { prompt: 'Uma subquery escalar é aquela que retorna:', options: ['Uma tabela inteira', 'Exatamente um valor (uma linha, uma coluna)', 'Uma lista de colunas', 'Nenhuma linha'], correct: 1, skill: 'Subquery escalar', explanation: 'Ela pode ser usada onde se espera um único valor, como em WHERE preco > (...).' },
    { prompt: 'O que caracteriza uma subquery correlacionada?', options: ['Usa JOIN', 'Referencia colunas da consulta externa e é avaliada por linha', 'Tem GROUP BY', 'Está no FROM'], correct: 1, skill: 'Correlação', explanation: 'Ela depende da linha atual da consulta de fora.' },
    { prompt: 'Para saber se um cliente tem ao menos uma compra, qual forma é idiomática e eficiente?', options: ['WHERE (SELECT COUNT(*) ...) > 0', 'WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)', 'WHERE customer_id = ANY(*)', 'ORDER BY compras'], correct: 1, skill: 'EXISTS', explanation: 'EXISTS para na primeira linha encontrada.' },
    { prompt: 'Qual o risco de NOT IN (subquery) quando a subquery retorna NULL?', options: ['Nenhum', 'O resultado pode ficar vazio, porque comparações com NULL são desconhecidas', 'Fica mais lento', 'Dá erro de sintaxe'], correct: 1, skill: 'NOT IN e NULL', explanation: 'Prefira NOT EXISTS quando a coluna pode ter NULL.' },
    { prompt: 'Uma subquery no FROM (tabela derivada) é útil para:', options: ['Criar índices', 'Agregar ou preparar dados antes de juntar ou filtrar', 'Apagar linhas', 'Trocar o tipo das colunas'], correct: 1, skill: 'Tabelas derivadas', explanation: 'Ela permite tratar um resultado intermediário como se fosse uma tabela.' },
  ]),
}

const cte: StageDef = {
  id: 'sql-cte',
  name: 'CTE',
  subtitle: 'O Atlas das Etapas',
  description: 'Organize raciocínios complexos em etapas nomeadas com WITH. Legibilidade é poder.',
  narrative: 'Os cartógrafos do reino desenham problemas complexos como mapas de etapas. Cada etapa tem nome, e cada nome leva ao próximo destino.',
  artKey: 'atlas',
  published: true,
  xpReward: 100,
  coinReward: 35,
  examPassScore: 4,
  boss: theCartographer,
  missions: [
    {
      id: 'sql-cte-m1',
      title: 'Acima da Guilda',
      briefing: 'O mestre da guilda quer reconhecer vendedores que faturaram acima da média dos vendedores.',
      difficulty: 'medium',
      exercises: [{
        id: 'sql-cte-m1-e1', dataset: K, difficulty: 'medium',
        prompt: 'Liste seller_id e o faturamento total (faturamento) dos vendedores cujo faturamento está acima da média de faturamento entre os vendedores.',
        expectedColumns: ['seller_id', 'faturamento'],
        solution: 'WITH f AS (SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id) SELECT seller_id, faturamento FROM f WHERE faturamento > (SELECT AVG(faturamento) FROM f)',
      }, {
        id: 'sql-cte-m1-e2', dataset: K, difficulty: 'medium',
        prompt: 'Faça o mesmo para os clientes: liste customer_id e o gasto total (gasto) dos clientes que gastaram acima da média de gasto entre os clientes que compraram.',
        expectedColumns: ['customer_id', 'gasto'],
        solution: 'WITH g AS (SELECT customer_id, SUM(total) AS gasto FROM sales GROUP BY customer_id) SELECT customer_id, gasto FROM g WHERE gasto > (SELECT AVG(gasto) FROM g)',
      }],
    },
    {
      id: 'sql-cte-m2',
      title: 'O Calendário do Tesouro',
      briefing: 'O tesoureiro quer acompanhar o faturamento mês a mês.',
      exercises: [{
        id: 'sql-cte-m2-e1', dataset: K, ordered: true,
        prompt: "Mostre o mês no formato 'YYYY-MM' (mes) e o faturamento do mês (faturamento), em ordem cronológica.",
        expectedColumns: ['mes', 'faturamento'],
        solution: "SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1 ORDER BY 1",
      }, {
        id: 'sql-cte-m2-e2', dataset: K, difficulty: 'hard',
        prompt: "O marketing quer medir a chegada de novos clientes. Para cada mês no formato 'YYYY-MM' (mes), mostre quantos clientes fizeram a primeira compra naquele mês (novos_clientes).",
        expectedColumns: ['mes', 'novos_clientes'],
        solution: "WITH primeira AS (SELECT customer_id, MIN(sale_date) AS d FROM sales GROUP BY customer_id) SELECT to_char(d, 'YYYY-MM') AS mes, COUNT(*) AS novos_clientes FROM primeira GROUP BY 1",
      }],
    },
    {
      id: 'sql-cte-m3',
      title: 'O Peso das Regiões',
      briefing: 'O conselho quer saber qual fatia do faturamento do reino vem de cada região.',
      difficulty: 'hard',
      exercises: [{
        id: 'sql-cte-m3-e1', dataset: K, difficulty: 'hard',
        prompt: 'Para cada região das lojas (region), mostre o percentual do faturamento total do reino (percentual, de 0 a 100).',
        expectedColumns: ['region', 'percentual'],
        solution: 'WITH r AS (SELECT st.region, SUM(s.total) AS fat FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region) SELECT region, 100.0 * fat / (SELECT SUM(fat) FROM r) AS percentual FROM r',
      }, {
        id: 'sql-cte-m3-e2', dataset: K, difficulty: 'medium',
        prompt: 'Agora por categoria: para cada category, mostre o percentual que ela representa no faturamento total do reino (percentual, de 0 a 100).',
        expectedColumns: ['category', 'percentual'],
        solution: 'WITH c AS (SELECT p.category, SUM(s.total) AS fat FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category) SELECT category, 100.0 * fat / (SELECT SUM(fat) FROM c) AS percentual FROM c',
      }],
    },
  ],
  exam: exam('sql-cte', [
    { prompt: 'Qual é a principal vantagem de uma CTE (WITH) sobre subqueries aninhadas?', options: ['Sempre é mais rápida', 'Organiza o raciocínio em etapas nomeadas e legíveis', 'Cria tabelas permanentes', 'Dispensa o GROUP BY'], correct: 1, skill: 'Legibilidade', explanation: 'CTEs deixam a lógica de negócio explícita, etapa por etapa.' },
    { prompt: 'Uma CTE definida em WITH existe:', options: ['Para sempre no banco', 'Apenas durante a execução daquela consulta', 'Até o fim da sessão', 'Até o próximo COMMIT'], correct: 1, skill: 'Escopo da CTE', explanation: 'A CTE é parte da consulta e deixa de existir quando ela termina.' },
    { prompt: 'Posso definir várias CTEs e uma usar a outra?', options: ['Não', 'Sim: WITH a AS (...), b AS (SELECT ... FROM a) ...', 'Só com RECURSIVE', 'Só em views'], correct: 1, skill: 'CTEs encadeadas', explanation: 'CTEs separadas por vírgula podem referenciar as anteriores.' },
    { prompt: 'Para calcular o percentual de cada região no total, uma boa estratégia é:', options: ['Dividir pela contagem de linhas', 'Calcular os totais por região em uma CTE e dividir pelo total geral', 'Usar MAX', 'Ordenar por região'], correct: 1, skill: 'Participação no total', explanation: 'Primeiro agregue, depois compare cada parte com o todo.' },
    { prompt: 'Em PostgreSQL, 7 / 2 entre inteiros resulta em:', options: ['3.5', '3', '4', 'Erro'], correct: 1, skill: 'Divisão inteira', explanation: 'Divisão entre inteiros trunca. Use 100.0 ou CAST para obter decimais.' },
  ]),
}

const windowFunctions: StageDef = {
  id: 'sql-window-functions',
  name: 'WINDOW FUNCTIONS',
  subtitle: 'O Observatório do Tempo',
  description: 'Rankings, acumulados e comparações entre linhas sem perder o detalhe: OVER, PARTITION BY, ROW_NUMBER, RANK, LAG.',
  narrative: 'No Observatório do Tempo, cada registro é visto junto com seus vizinhos. Os sábios dizem que lá vive alguém que enxerga todas as linhas do tempo ao mesmo tempo.',
  artKey: 'observatory',
  published: true,
  xpReward: 150,
  coinReward: 50,
  examPassScore: 4,
  boss: theOracle,
  missions: [
    {
      id: 'sql-window-functions-m1',
      title: 'A Crônica de Cada Vendedor',
      briefing: 'O cronista quer numerar as vendas de cada vendedor na ordem em que aconteceram.',
      exercises: [{
        id: 'sql-window-functions-m1-e1', dataset: K,
        prompt: 'Para cada venda, mostre sale_id e o número sequencial da venda dentro do seu vendedor (numero), em ordem cronológica (1 = primeira venda do vendedor).',
        expectedColumns: ['sale_id', 'numero'],
        solution: 'SELECT sale_id, ROW_NUMBER() OVER (PARTITION BY seller_id ORDER BY sale_date) AS numero FROM sales',
      }, {
        id: 'sql-window-functions-m1-e2', dataset: K, difficulty: 'medium',
        prompt: 'Cada loja quer seu próprio ranking de vendas. Para cada venda, mostre sale_id e a posição dela na loja pelo total, da maior para a menor (posicao). Vendas empatadas ficam na mesma posição.',
        expectedColumns: ['sale_id', 'posicao'],
        solution: 'SELECT sale_id, RANK() OVER (PARTITION BY store_id ORDER BY total DESC) AS posicao FROM sales',
      }],
    },
    {
      id: 'sql-window-functions-m2',
      title: 'O Pódio das Categorias',
      briefing: 'Cada categoria quer seu próprio pódio de produtos por faturamento.',
      difficulty: 'medium',
      exercises: [{
        id: 'sql-window-functions-m2-e1', dataset: K, difficulty: 'medium',
        prompt: 'Para cada produto vendido, mostre product_id e sua posição (posicao) no ranking de faturamento dentro da própria categoria (1 = maior faturamento).',
        expectedColumns: ['product_id', 'posicao'],
        solution: 'WITH f AS (SELECT s.product_id, p.category, SUM(s.total) AS fat FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY s.product_id, p.category) SELECT product_id, RANK() OVER (PARTITION BY category ORDER BY fat DESC) AS posicao FROM f',
      }, {
        id: 'sql-window-functions-m2-e2', dataset: K,
        prompt: 'Para comparar cada produto com seus pares, mostre product_id, unit_price e o preço médio da categoria do produto (media_categoria), sem agrupar as linhas.',
        expectedColumns: ['product_id', 'unit_price', 'media_categoria'],
        solution: 'SELECT product_id, unit_price, AVG(unit_price) OVER (PARTITION BY category) AS media_categoria FROM products',
      }],
    },
    {
      id: 'sql-window-functions-m3',
      title: 'O Tesouro Acumulado',
      briefing: 'Cada loja quer ver seu cofre crescendo venda após venda.',
      difficulty: 'medium',
      exercises: [{
        id: 'sql-window-functions-m3-e1', dataset: K, difficulty: 'medium',
        prompt: 'Para cada venda, mostre sale_id e o faturamento acumulado da loja até aquela venda (acumulado), ordenando por sale_date e, em caso de empate, por sale_id.',
        expectedColumns: ['sale_id', 'acumulado'],
        solution: 'SELECT sale_id, SUM(total) OVER (PARTITION BY store_id ORDER BY sale_date, sale_id) AS acumulado FROM sales',
      }, {
        id: 'sql-window-functions-m3-e2', dataset: K, difficulty: 'medium',
        prompt: "Mostre o mês no formato 'YYYY-MM' (mes), o faturamento do mês (faturamento) e o faturamento acumulado do ano até aquele mês (acumulado).",
        expectedColumns: ['mes', 'faturamento', 'acumulado'],
        solution: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1) SELECT mes, faturamento, SUM(faturamento) OVER (ORDER BY mes) AS acumulado FROM m",
      }],
    },
    {
      id: 'sql-window-functions-m4',
      title: 'Ecos do Mês Passado',
      briefing: 'O tesoureiro quer comparar cada mês com o anterior para enxergar a tendência.',
      difficulty: 'hard',
      exercises: [{
        id: 'sql-window-functions-m4-e1', dataset: K, difficulty: 'hard',
        prompt: "Mostre o mês no formato 'YYYY-MM' (mes), o faturamento do mês (faturamento) e o faturamento do mês anterior (mes_anterior). No primeiro mês, mes_anterior deve ficar NULL.",
        expectedColumns: ['mes', 'faturamento', 'mes_anterior'],
        solution: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1) SELECT mes, faturamento, LAG(faturamento) OVER (ORDER BY mes) AS mes_anterior FROM m",
      }, {
        id: 'sql-window-functions-m4-e2', dataset: K, difficulty: 'hard',
        prompt: 'Para cada venda, mostre sale_id e quantos dias se passaram desde a venda anterior do mesmo vendedor (dias_desde_anterior). Na primeira venda de cada vendedor, deixe NULL.',
        expectedColumns: ['sale_id', 'dias_desde_anterior'],
        solution: 'SELECT sale_id, sale_date - LAG(sale_date) OVER (PARTITION BY seller_id ORDER BY sale_date) AS dias_desde_anterior FROM sales',
      }],
    },
  ],
  exam: exam('sql-window-functions', [
    { prompt: 'Qual é a diferença essencial entre GROUP BY e uma window function?', options: ['Nenhuma', 'GROUP BY reduz linhas; a window function calcula sobre um conjunto e mantém cada linha', 'Window functions só funcionam com datas', 'GROUP BY é mais moderno'], correct: 1, skill: 'Conceito de janela', explanation: 'A window function preserva o detalhe enquanto enxerga o grupo.' },
    { prompt: 'Três vendas empatadas no 1º lugar. Qual função dá 1, 1, 1 e depois 4?', options: ['ROW_NUMBER', 'RANK', 'DENSE_RANK', 'NTILE'], correct: 1, skill: 'RANK vs DENSE_RANK', explanation: 'RANK pula posições após empates; DENSE_RANK não pula.' },
    { prompt: 'O que PARTITION BY seller_id faz dentro de OVER()?', options: ['Agrupa e reduz as linhas por vendedor', 'Reinicia o cálculo da janela para cada vendedor', 'Ordena por vendedor', 'Filtra vendedores'], correct: 1, skill: 'PARTITION BY', explanation: 'Cada partição é uma janela independente.' },
    { prompt: 'Para comparar a venda atual com a anterior do mesmo vendedor, a função ideal é:', options: ['LEAD', 'LAG', 'FIRST_VALUE', 'MAX'], correct: 1, skill: 'LAG', explanation: 'LAG acessa a linha anterior dentro da janela ordenada.' },
    { prompt: 'Onde NÃO é possível usar uma window function diretamente?', options: ['No SELECT', 'No ORDER BY', 'No WHERE', 'Dentro de uma CTE'], correct: 2, skill: 'Ordem de execução', explanation: 'WHERE é avaliado antes das janelas. Calcule em uma CTE e filtre depois.' },
  ]),
}

const businessSql: StageDef = {
  id: 'sql-business',
  name: 'BUSINESS SQL',
  subtitle: 'O Conselho do Reino',
  description: 'Perguntas reais de negócio, sem dica de técnica. Combine tudo o que você aprendeu.',
  narrative: 'O Conselho do Reino não pergunta "como". Ele pergunta "o quê" e "por quê". Aqui, o conhecimento vira decisão.',
  artKey: 'council',
  published: true,
  xpReward: 200,
  coinReward: 80,
  examPassScore: 4,
  boss: theCounselor,
  missions: [
    {
      id: 'sql-business-m1',
      title: 'Os Campeões das Lojas',
      briefing: 'Cada loja vai eleger seu vendedor campeão do semestre pelo faturamento.',
      difficulty: 'hard',
      exercises: [{
        id: 'sql-business-m1-e1', dataset: K, difficulty: 'hard',
        prompt: 'Para cada loja (store_id), mostre o seller_id do vendedor com maior faturamento.',
        expectedColumns: ['store_id', 'seller_id'],
        solution: 'WITH f AS (SELECT store_id, seller_id, SUM(total) AS fat FROM sales GROUP BY store_id, seller_id), r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY fat DESC) AS rn FROM f) SELECT store_id, seller_id FROM r WHERE rn = 1',
      }, {
        id: 'sql-business-m1-e2', dataset: K, difficulty: 'hard',
        prompt: 'O conselho quer o produto estrela de cada categoria. Para cada category, mostre o product_id do produto de maior faturamento.',
        expectedColumns: ['category', 'product_id'],
        solution: 'WITH f AS (SELECT p.category, s.product_id, SUM(s.total) AS fat FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY 1, 2), r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY fat DESC) AS rn FROM f) SELECT category, product_id FROM r WHERE rn = 1',
      }],
    },
    {
      id: 'sql-business-m2',
      title: 'O Valor de Cada Nível',
      briefing: 'O programa de fidelidade tem níveis bronze, prata e ouro. O conselho quer saber se clientes ouro realmente gastam mais por compra.',
      difficulty: 'medium',
      exercises: [{
        id: 'sql-business-m2-e1', dataset: K, difficulty: 'medium',
        prompt: 'Para cada nível de cliente (tier), mostre o ticket médio das compras (ticket_medio).',
        expectedColumns: ['tier', 'ticket_medio'],
        solution: 'SELECT c.tier, AVG(s.total) AS ticket_medio FROM sales s JOIN customers c ON c.customer_id = s.customer_id GROUP BY c.tier',
      }, {
        id: 'sql-business-m2-e2', dataset: K, difficulty: 'medium',
        prompt: 'O programa de fidelidade quer saber o engajamento de cada nível. Para cada tier, mostre quantos clientes compraram (compraram) e quantos nunca compraram (nunca_compraram).',
        expectedColumns: ['tier', 'compraram', 'nunca_compraram'],
        solution: 'SELECT c.tier, COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)) AS compraram, COUNT(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)) AS nunca_compraram FROM customers c GROUP BY c.tier',
      }],
    },
    {
      id: 'sql-business-m3',
      title: 'O Mês de Glória',
      briefing: 'Para planejar estoques, cada loja quer saber qual foi o seu melhor mês.',
      difficulty: 'hard',
      exercises: [{
        id: 'sql-business-m3-e1', dataset: K, difficulty: 'hard',
        prompt: "Para cada loja (store_id), mostre o mês de maior faturamento no formato 'YYYY-MM' (mes).",
        expectedColumns: ['store_id', 'mes'],
        solution: "WITH m AS (SELECT store_id, to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS fat FROM sales GROUP BY 1, 2), r AS (SELECT *, RANK() OVER (PARTITION BY store_id ORDER BY fat DESC) AS rk FROM m) SELECT store_id, mes FROM r WHERE rk = 1",
      }, {
        id: 'sql-business-m3-e2', dataset: K, difficulty: 'hard',
        prompt: 'A qualidade quer a taxa de devolução de cada loja. Para cada store_id, mostre o percentual de vendas que foram devolvidas (pct_devolvidas, de 0 a 100).',
        expectedColumns: ['store_id', 'pct_devolvidas'],
        solution: 'SELECT s.store_id, 100.0 * COUNT(r.return_id) / COUNT(*) AS pct_devolvidas FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id',
      }],
    },
  ],
  exam: exam('sql-business', [
    { prompt: '"Quais lojas cresceram de março para abril?" Qual é o primeiro passo?', options: ['Escrever o JOIN', 'Definir a métrica de crescimento e a granularidade (loja x mês)', 'Criar um índice', 'Ordenar por data'], correct: 1, skill: 'Traduzir a pergunta', explanation: 'Antes do SQL vem a definição: o que é crescer e em qual nível.' },
    { prompt: 'O faturamento por cliente ficou maior que o faturamento total do reino. O que você verifica primeiro?', options: ['Se o banco está lento', 'Se algum JOIN multiplicou linhas', 'Se faltou ORDER BY', 'Se os nomes estão certos'], correct: 1, skill: 'Validação de resultados', explanation: 'Totais inflados quase sempre indicam fan-out em JOINs.' },
    { prompt: 'O gerente pede "o melhor vendedor de cada loja". Qual estrutura resolve de forma robusta?', options: ['MAX(seller_id)', 'Agregar por loja e vendedor, ranquear por loja e filtrar a posição 1', 'ORDER BY total LIMIT 1', 'DISTINCT store_id'], correct: 1, skill: 'Top N por grupo', explanation: 'Top N por grupo = agregação + window function + filtro.' },
    { prompt: 'Ticket médio subiu e faturamento caiu. Qual leitura faz sentido?', options: ['É impossível', 'Menos vendas, porém de maior valor', 'Mais vendas de menor valor', 'Erro de cálculo com certeza'], correct: 1, skill: 'Leitura de métricas', explanation: 'Faturamento = ticket médio x número de vendas.' },
    { prompt: 'Por que entregar a consulta com nomes de colunas claros e uma linha por entidade?', options: ['Por estética', 'Porque o resultado será consumido por pessoas e ferramentas que dependem dessa granularidade', 'Porque o SQL exige', 'Para usar menos memória'], correct: 1, skill: 'Entrega profissional', explanation: 'Granularidade clara evita interpretações erradas em dashboards e decisões.' },
  ]),
}

const sqlFinal: StageDef = {
  id: 'sql-final-boss',
  name: 'SQL FINAL BOSS',
  subtitle: 'O Trono dos Registros',
  description: 'O confronto final do reino: relatórios completos, coortes e curva ABC, sem dica de técnica.',
  narrative: 'No topo do castelo, o Soberano dos Registros aguarda quem dominou todas as artes da consulta. Aqui nenhuma pergunta diz qual ferramenta usar.',
  artKey: 'throne',
  published: true,
  xpReward: 300,
  coinReward: 120,
  examPassScore: 4,
  boss: theSovereign,
  missions: [
    {
      id: 'sql-final-m1',
      title: 'O Relatório do Rei',
      briefing: 'O rei quer um relatório de uma linha por loja para a assembleia anual.',
      difficulty: 'hard',
      exercises: [{
        id: 'sql-final-m1-e1', dataset: K, difficulty: 'hard',
        prompt: 'Para cada loja, mostre store_id, name (nome da loja), faturamento, numero_vendas e ticket_medio.',
        expectedColumns: ['store_id', 'name', 'faturamento', 'numero_vendas', 'ticket_medio'],
        solution: 'SELECT st.store_id, st.name, SUM(s.total) AS faturamento, COUNT(*) AS numero_vendas, AVG(s.total) AS ticket_medio FROM stores st JOIN sales s ON s.store_id = st.store_id GROUP BY st.store_id, st.name',
      }, {
        id: 'sql-final-m1-e2', dataset: K, difficulty: 'hard', ordered: true,
        prompt: 'Ranqueie as regiões pelo faturamento: mostre region, faturamento e posicao (1 para a maior), da maior para a menor.',
        expectedColumns: ['region', 'faturamento', 'posicao'],
        solution: 'WITH r AS (SELECT st.region, SUM(s.total) AS faturamento FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region) SELECT region, faturamento, RANK() OVER (ORDER BY faturamento DESC) AS posicao FROM r ORDER BY faturamento DESC',
      }],
    },
    {
      id: 'sql-final-m2',
      title: 'As Coortes do Reino',
      briefing: 'O conselho quer entender se os clientes voltam depois da primeira compra.',
      difficulty: 'hard',
      exercises: [{
        id: 'sql-final-m2-e1', dataset: K, difficulty: 'hard',
        prompt: "Para cada cliente que comprou, mostre customer_id, o mês da primeira compra (coorte, 'YYYY-MM') e o total de compras do cliente (compras).",
        expectedColumns: ['customer_id', 'coorte', 'compras'],
        solution: "SELECT customer_id, to_char(MIN(sale_date), 'YYYY-MM') AS coorte, COUNT(*) AS compras FROM sales GROUP BY customer_id",
      }, {
        id: 'sql-final-m2-e2', dataset: K, difficulty: 'hard',
        prompt: "Para cada coorte (mês da primeira compra, 'YYYY-MM'), mostre coorte, clientes (quantos clientes nela) e voltaram (quantos compraram de novo em algum mês posterior ao da primeira compra).",
        expectedColumns: ['coorte', 'clientes', 'voltaram'],
        solution: "WITH p AS (SELECT customer_id, date_trunc('month', MIN(sale_date)) AS m FROM sales GROUP BY 1), v AS (SELECT p.customer_id, p.m, EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = p.customer_id AND date_trunc('month', s.sale_date) > p.m) AS volta FROM p) SELECT to_char(m, 'YYYY-MM') AS coorte, COUNT(*) AS clientes, COUNT(*) FILTER (WHERE volta) AS voltaram FROM v GROUP BY m",
      }],
    },
    {
      id: 'sql-final-m3',
      title: 'A Lei de Pareto',
      briefing: 'Poucos produtos sustentam o reino? O tesoureiro quer a prova.',
      difficulty: 'hard',
      exercises: [{
        id: 'sql-final-m3-e1', dataset: K, difficulty: 'hard', ordered: true,
        prompt: 'Para cada produto, mostre product_id, faturamento e pct_acumulado (percentual acumulado do faturamento total, de 0 a 100), do maior para o menor faturamento.',
        expectedColumns: ['product_id', 'faturamento', 'pct_acumulado'],
        solution: 'WITH f AS (SELECT product_id, SUM(total) AS faturamento FROM sales GROUP BY 1) SELECT product_id, faturamento, 100.0 * SUM(faturamento) OVER (ORDER BY faturamento DESC) / SUM(faturamento) OVER () AS pct_acumulado FROM f ORDER BY faturamento DESC',
      }, {
        id: 'sql-final-m3-e2', dataset: K, difficulty: 'hard',
        prompt: 'Qual percentual do faturamento total vem dos 3 produtos que mais faturaram? Mostre uma coluna, pct_top3.',
        expectedColumns: ['pct_top3'],
        solution: 'WITH f AS (SELECT product_id, SUM(total) AS fat FROM sales GROUP BY 1) SELECT 100.0 * (SELECT SUM(fat) FROM (SELECT fat FROM f ORDER BY fat DESC LIMIT 3) t) / SUM(fat) AS pct_top3 FROM f',
      }],
    },
  ],
  exam: exam('sql-final-boss', [
    { prompt: 'Um relatório de faturamento por loja junta sales com returns e o total sobe 8%. O que provavelmente aconteceu?', options: ['O banco arredondou os valores', 'O JOIN duplicou vendas com mais de uma linha relacionada', 'Faltou ORDER BY', 'Vendas sem devolução foram removidas'], correct: 1, skill: 'Fan-out em JOINs', explanation: 'Quando um lado do JOIN tem várias linhas por chave, as linhas do outro lado se repetem e as somas inflam.' },
    { prompt: 'Você precisa do top 2 vendedores por loja, sem perder empates. Qual função usar?', options: ['ROW_NUMBER()', 'RANK() ou DENSE_RANK()', 'LIMIT 2', 'MAX()'], correct: 1, skill: 'Ranking por grupo', explanation: 'ROW_NUMBER desempata arbitrariamente; RANK e DENSE_RANK dão a mesma posição a valores iguais.' },
    { prompt: 'Qual é a forma mais clara de calcular "% do total" por categoria em uma única consulta?', options: ['SUM(x) / SUM(x) OVER ()', 'SUM(x) / COUNT(*)', 'AVG(x) * 100', 'MAX(x) / MIN(x)'], correct: 0, skill: 'Percentual do total', explanation: 'SUM(...) OVER () traz o total geral para cada linha agregada, sem subquery.' },
    { prompt: 'O que define a "coorte" de um cliente em uma análise de retenção típica?', options: ['O nível de fidelidade', 'O período da primeira compra (ou do cadastro)', 'A loja mais próxima', 'O maior ticket'], correct: 1, skill: 'Coortes', explanation: 'Coortes agrupam clientes pelo momento em que começaram, para comparar como cada grupo se comporta depois.' },
    { prompt: 'Uma consulta para o dashboard demora 40 segundos e é executada a cada abertura da página. Qual é a melhor primeira atitude?', options: ['Trocar de banco de dados', 'Olhar o plano (EXPLAIN), reduzir colunas e linhas cedo e avaliar índices ou uma tabela agregada', 'Adicionar mais JOINs', 'Remover os filtros'], correct: 1, skill: 'Performance', explanation: 'Diagnostique com EXPLAIN, filtre cedo e, para dashboards, considere pré-agregar.' },
  ]),
}

export const sqlKingdom: CampaignDef = {
  id: 'sql-kingdom',
  subjectId: 'sql',
  name: 'SQL Kingdom',
  tagline: 'O reino perdeu acesso aos seus registros.',
  narrative:
    'O reino perdeu acesso aos seus registros. Para recuperar o conhecimento perdido, você precisará dominar as antigas linguagens de consulta, derrotar os guardiões que se alimentam do caos e devolver a memória ao castelo.',
  stages: [select, filters, orderBy, groupBy, join, caseNull, dates, subqueries, cte, windowFunctions, businessSql, sqlFinal],
}
